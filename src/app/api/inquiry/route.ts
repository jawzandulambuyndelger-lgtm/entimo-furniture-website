import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import {
  inquirySchema,
  detectImageType,
  MAX_BODY_SIZE,
  MAX_IMAGE_SIZE,
} from '@/lib/validation/inquiry';
import { getInquiryMode } from '@/lib/inquiry/settings';
import { checkRateLimit } from '@/lib/inquiry/rate-limit';
import {
  getProductConfiguration,
  componentKeys,
  componentLabels,
} from '@/data/product-configurations';
import { categoryNames } from '@/data/products';
import { getMaterial } from '@/data/materials';
import { getCopy } from '@/data/copy';
import { siteUrl } from '@/lib/seo/metadata';

export const runtime = 'nodejs';
const response = (status: number, code: string, extra = {}) =>
  NextResponse.json({ code, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
export async function GET() {
  return NextResponse.json(
    { mode: getInquiryMode() },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

async function imageAttachment(file: File, max: number, filename: string) {
  if (file.size > max) throw new Error('IMAGE');
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!detectImageType(buffer)) throw new Error('IMAGE');
  const clean = await sharp(buffer, { limitInputPixels: 40_000_000, animated: false })
    .rotate()
    .resize(1800, 1800, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  return { filename, content: clean.toString('base64'), contentType: 'image/webp' };
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  const hostOrigin = `${request.nextUrl.protocol}//${request.headers.get('host')}`;
  const allowedOrigins = [request.nextUrl.origin, new URL(siteUrl).origin, hostOrigin];
  if (!origin || !allowedOrigins.includes(origin)) return response(403, 'ORIGIN');
  if (!request.headers.get('content-type')?.startsWith('multipart/form-data'))
    return response(415, 'TYPE');
  const length = Number(request.headers.get('content-length'));
  if (length > MAX_BODY_SIZE) return response(413, 'SIZE');
  try {
    if (!(await checkRateLimit(request.headers))) return response(429, 'RATE', { retryAfter: 900 });
  } catch {
    return response(503, 'UNAVAILABLE');
  }
  try {
    // Bound the bytes before parsing multipart data, including chunked requests.
    const reader = request.body?.getReader();
    if (!reader) return response(400, 'INVALID');
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_SIZE) {
        await reader.cancel();
        return response(413, 'SIZE');
      }
      chunks.push(value);
    }
    const body = Buffer.concat(chunks);
    const bounded = new Request(request.url, {
      method: 'POST',
      headers: { 'Content-Type': request.headers.get('content-type')! },
      body,
    });
    const form = await bounded.formData();
    if (form.get('website')) return response(400, 'INVALID');
    const started = Number(form.get('startedAt'));
    if (
      !Number.isFinite(started) ||
      Date.now() - started < 1500 ||
      Date.now() - started > 172_800_000
    )
      return response(400, 'INVALID');
    let configuration: unknown = null;
    try {
      const raw = form.get('configuration');
      if (typeof raw === 'string' && raw) configuration = JSON.parse(raw);
    } catch {
      return response(400, 'INVALID');
    }
    const parsed = inquirySchema.safeParse({ ...Object.fromEntries(form), configuration });
    if (!parsed.success)
      return response(422, 'VALIDATION', { fields: parsed.error.flatten().fieldErrors });
    const inquiry = parsed.data;
    const attachments = [];
    try {
      const reference = form.get('reference');
      if (reference instanceof File && reference.size)
        attachments.push(await imageAttachment(reference, MAX_IMAGE_SIZE, 'reference.webp'));
      const preview = form.get('preview');
      if (preview instanceof File && preview.size && inquiry.configuration)
        attachments.push(await imageAttachment(preview, 1024 * 1024, 'configuration-preview.webp'));
    } catch {
      return response(422, 'IMAGE');
    }
    if (getInquiryMode() !== 'live') return response(503, 'DEMO');
    if (process.env.TURNSTILE_SECRET_KEY) {
      const token = form.get('cf-turnstile-response');
      if (typeof token !== 'string' || token.length > 2048) return response(400, 'CHALLENGE');
      const verification = await fetch(
        'https://challenges.cloudflare.com/turnstile/v0/siteverify',
        {
          method: 'POST',
          body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token }),
          signal: AbortSignal.timeout(8000),
        },
      );
      const result = await verification.json();
      if (
        !result.success ||
        result.action !== 'inquiry' ||
        result.hostname !== new URL(origin).hostname
      )
        return response(400, 'CHALLENGE');
    }
    const t = getCopy(inquiry.locale);
    const configurationLines = inquiry.configuration
      ? [
          inquiry.configuration.isDemo ? t.demonstration : t.view3d,
          `Product ID: ${inquiry.configuration.productId}`,
          `Model: ${getProductConfiguration(inquiry.configuration.productId)!.displayName[inquiry.locale]}`,
          `Model file: ${inquiry.configuration.modelName}`,
          ...componentKeys
            .filter(
              (key) => getProductConfiguration(inquiry.configuration!.productId)!.meshMapping[key],
            )
            .map((key) => {
              const material = getMaterial(inquiry.configuration!.materials[key])!;
              return `${t[componentLabels[key]]}: ${material.name[inquiry.locale]} / ${material.colorName[inquiry.locale]} (${material.color}) / ${material.finish[inquiry.locale]}`;
            }),
          inquiry.configuration.isDemo ? t.demoExplanation : '',
        ]
      : [];
    const text = [
      ...(inquiry.productId
        ? [`${t.inquiryProduct}: ${inquiry.productName}`, `Product ID: ${inquiry.productId}`]
        : []),
      `${t.fullName}: ${inquiry.name}`,
      `${t.phoneField}: ${inquiry.phone}`,
      `${t.emailField}: ${inquiry.email}`,
      `${t.categoryField}: ${categoryNames[inquiry.category][inquiry.locale]}`,
      `${t.preferredMaterial}: ${inquiry.preferredMaterial || '—'}`,
      `${t.preferredColor}: ${inquiry.preferredColor || '—'}`,
      '',
      `${t.descriptionField}:`,
      inquiry.description,
      '',
      ...configurationLines,
    ].join('\n');
    const id = randomUUID();
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.INQUIRY_FROM_EMAIL!,
      to: [process.env.INQUIRY_TO_EMAIL!],
      replyTo: inquiry.email,
      subject: `ENTIMO — ${t.quote} [${id.slice(0, 8)}]`,
      text,
      attachments,
    });
    if (error) return response(502, 'DELIVERY');
    return response(200, 'SENT', { id });
  } catch {
    return response(500, 'UNAVAILABLE');
  }
}
