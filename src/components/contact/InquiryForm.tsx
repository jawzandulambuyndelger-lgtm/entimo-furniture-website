'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Script from 'next/script';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowUpRight, Check, Download, Info, Upload, X } from 'lucide-react';
import { inquirySchema, IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/lib/validation/inquiry';
import { downloadJson, selectionQuery } from '@/lib/configuration';
import { categories, categoryNames, getProduct } from '@/data/products';
import { getMaterial } from '@/data/materials';
import {
  componentKeys,
  componentLabels,
  getProductConfiguration,
} from '@/data/product-configurations';
import type { Category, ConfigurationSelection, Locale } from '@/types';

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: { sitekey: string; action: string; theme: string },
      ) => string;
      remove: (id: string) => void;
      reset: (id?: string) => void;
    };
  }
}
const subscribe = () => () => {};
const getPreview = () => {
  try {
    return sessionStorage.getItem('entimo-preview');
  } catch {
    return null;
  }
};
function fileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function InquiryForm({
  mode,
  initialConfiguration,
  initialProductId,
  initialCategory,
}: {
  mode: 'demo' | 'live';
  initialConfiguration: ConfigurationSelection | null;
  initialProductId?: string;
  initialCategory?: Category;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const started = useRef(0);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [attached, setAttached] = useState(true);
  const [includePreview, setIncludePreview] = useState(true);
  const storedPreview = useSyncExternalStore(subscribe, getPreview, () => null);
  const configuration = attached ? initialConfiguration : null;
  const referenceProduct = initialProductId ? getProduct(initialProductId) : undefined;
  let preview: string | null = null;
  try {
    const data = storedPreview ? JSON.parse(storedPreview) : null;
    if (
      configuration &&
      data?.query === selectionQuery(configuration) &&
      typeof data.screenshot === 'string' &&
      data.screenshot.startsWith('data:image/png;base64,') &&
      data.screenshot.length < 1_300_000
    )
      preview = data.screenshot;
  } catch {
    /* Invalid or unavailable optional preview. */
  }
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  useEffect(() => {
    started.current = Date.now();
    return () => {
      if (widgetId.current) {
        window.turnstile?.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, []);
  function renderChallenge() {
    if (turnstileRef.current && sitekey && window.turnstile && !widgetId.current)
      widgetId.current = window.turnstile.render(turnstileRef.current, {
        sitekey,
        action: 'inquiry',
        theme: 'light',
      });
  }
  function chooseFile(event: React.ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0] || null;
    if (next && (!IMAGE_TYPES.includes(next.type) || next.size > MAX_IMAGE_SIZE)) {
      setErrors((value) => ({ ...value, reference: t('uploadError') }));
      event.target.value = '';
      setFile(null);
      return;
    }
    setErrors((value) => {
      const updated = { ...value };
      delete updated.reference;
      return updated;
    });
    setFile(next);
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('');
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    const parsed = inquirySchema.safeParse({ ...Object.fromEntries(data), locale, configuration });
    if (!parsed.success) {
      const nextErrors = Object.fromEntries(
        parsed.error.issues.map((issue) => [
          String(issue.path[0]),
          t.has(issue.message) ? t(issue.message) : t('formError'),
        ]),
      );
      setErrors(nextErrors);
      const first = parsed.error.issues[0]?.path[0];
      if (first) formRef.current.querySelector<HTMLElement>(`[name="${String(first)}"]`)?.focus();
      return;
    }
    if (errors.reference) return;
    setErrors({});
    setBusy(true);
    try {
      if (mode === 'demo') {
        downloadJson(
          {
            ...parsed.data,
            delivery: { sent: false, mode: 'demo' },
            referenceImage: file
              ? { filename: file.name, dataUrl: await fileAsDataUrl(file) }
              : null,
            configurationPreview: includePreview ? preview : null,
          },
          `ENTIMO-inquiry-${locale}.json`,
        );
        setStatus(t('inquiryDownloaded'));
        return;
      }
      data.set('locale', locale);
      data.set('startedAt', String(started.current));
      data.set('configuration', configuration ? JSON.stringify(configuration) : '');
      if (file) data.set('reference', file);
      if (preview && includePreview)
        data.set('preview', await (await fetch(preview)).blob(), 'configuration-preview.png');
      const result = await fetch('/api/inquiry', { method: 'POST', body: data });
      const body = await result.json();
      if (result.ok && body.code === 'SENT') {
        setSuccess(true);
        try {
          sessionStorage.removeItem('entimo-preview');
        } catch {}
        return;
      }
      const message =
        body.code === 'DEMO'
          ? 'demoError'
          : body.code === 'RATE'
            ? 'rateError'
            : body.code === 'IMAGE' || body.code === 'SIZE'
              ? 'uploadError'
              : body.code === 'CHALLENGE'
                ? 'humanError'
                : 'networkError';
      setStatus(t(message));
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
    } catch {
      setStatus(t('networkError'));
    } finally {
      setBusy(false);
    }
  }
  const fields = [
    ['name', 'fullName', 'text', 'name'],
    ['phone', 'phoneField', 'tel', 'tel'],
    ['email', 'emailField', 'email', 'email'],
  ] as const;
  if (success)
    return (
      <div className="form-success" role="status">
        <Check size={38} strokeWidth={1} className="mx-auto" />
        <h2>{t('successTitle')}</h2>
        <p>{t('successBody')}</p>
        <button
          className="button"
          onClick={() => {
            setSuccess(false);
            setStatus('');
            started.current = Date.now();
            widgetId.current = null;
          }}
        >
          {t('newInquiry')}
        </button>
      </div>
    );
  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="inquiry-form"
      noValidate
      encType="multipart/form-data"
    >
      <h2>{t('inquiryTitle')}</h2>
      {referenceProduct && <input type="hidden" name="productId" value={referenceProduct.id} />}
      <div className="notice form-mode">
        <Info size={15} />
        <div>
          <strong>{t(mode === 'demo' ? 'demoMode' : 'liveMode')}</strong>
          {mode === 'demo' && <p>{t('demoModeBody')}</p>}
        </div>
      </div>
      {referenceProduct && !initialConfiguration && (
        <div className="config-summary product-reference">
          <h3>{t('inquiryProduct')}</h3>
          <p>{referenceProduct.name[locale]}</p>
          <p>{t('projectProductNote')}</p>
        </div>
      )}
      {configuration && (
        <div className="config-summary">
          <h3>{t('savedConfiguration')}</h3>
          <p>
            {getProductConfiguration(configuration.productId)?.displayName[locale]} ·{' '}
            {configuration.isDemo && t('sampleDesign')}
          </p>
          <dl>
            {componentKeys
              .filter((key) => getProductConfiguration(configuration.productId)?.meshMapping[key])
              .map((key) => (
                <div key={key} className="contents">
                  <dt>{t(componentLabels[key])}</dt>
                  <dd>{getMaterial(configuration.materials[key])?.name[locale]}</dd>
                </div>
              ))}
          </dl>
          <p className="mt-3">{t('savedDescription')}</p>
          {preview && (
            <label className="checkbox-line">
              <input
                type="checkbox"
                checked={includePreview}
                onChange={(event) => setIncludePreview(event.target.checked)}
              />
              {t('includePreview')}
            </label>
          )}
          <button type="button" onClick={() => setAttached(false)}>
            {t('clearConfiguration')}
          </button>
        </div>
      )}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form-grid">
        {fields.map(([name, label, type, autoComplete]) => (
          <div key={name} className={`form-field ${name === 'name' ? 'full' : ''}`}>
            <label htmlFor={name}>{t(label)} *</label>
            <input
              id={name}
              name={name}
              type={type}
              autoComplete={autoComplete}
              required
              maxLength={name === 'email' ? 254 : name === 'name' ? 100 : 26}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
            />
            {errors[name] && (
              <span id={`${name}-error`} className="field-error">
                {errors[name]}
              </span>
            )}
          </div>
        ))}
        <div className="form-field full">
          <label htmlFor="category">{t('categoryField')} *</label>
          <select
            id="category"
            name="category"
            required
            defaultValue={
              referenceProduct?.category ||
              (initialConfiguration
                ? getProductConfiguration(initialConfiguration.productId)?.category
                : initialCategory || '')
            }
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? 'category-error' : undefined}
          >
            <option value="" disabled>
              {t('selectCategory')}
            </option>
            {categories.map((category) => (
              <option value={category} key={category}>
                {categoryNames[category][locale]}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="field-error" id="category-error">
              {errors.category}
            </span>
          )}
        </div>
        <div className="form-field full">
          <label htmlFor="description">{t('descriptionField')} *</label>
          <textarea
            id="description"
            name="description"
            rows={5}
            required
            minLength={20}
            maxLength={5000}
            placeholder={t('descriptionPlaceholder')}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'description-error' : undefined}
          />
          {errors.description && (
            <span className="field-error" id="description-error">
              {errors.description}
            </span>
          )}
        </div>
        {(['preferredMaterial', 'preferredColor'] as const).map((field) => (
          <div className="form-field" key={field}>
            <label htmlFor={field}>
              {t(field)}
              <span>({t('optional')})</span>
            </label>
            <input id={field} name={field} maxLength={100} />
          </div>
        ))}
        <div className="form-field full">
          <label htmlFor="reference">
            {t('referenceImage')}
            <span>({t('optional')})</span>
          </label>
          <label className="upload-zone" htmlFor="reference">
            <Upload size={23} strokeWidth={1} />
            <span>
              <strong>{file ? file.name : t('chooseFile')}</strong>
              <small>{t('uploadHint')}</small>
            </span>
            <input
              ref={fileRef}
              id="reference"
              name="reference"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="file-input"
              onChange={chooseFile}
              aria-invalid={Boolean(errors.reference)}
            />
          </label>
          {file && (
            <button
              className="text-link text-[10px]!"
              type="button"
              onClick={() => {
                setFile(null);
                if (fileRef.current) fileRef.current.value = '';
              }}
            >
              {t('removeFile')}
              <X size={12} />
            </button>
          )}
          {errors.reference && <span className="field-error">{errors.reference}</span>}
        </div>
      </div>
      {mode === 'live' && sitekey && (
        <>
          <div ref={turnstileRef} className="mt-5" />
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
            strategy="afterInteractive"
            onReady={renderChallenge}
          />
        </>
      )}
      <div className="form-actions">
        <button className="button" type="submit" disabled={busy}>
          {t(busy ? 'sending' : mode === 'demo' ? 'downloadInquiry' : 'submit')}
          {mode === 'demo' ? <Download size={15} /> : <ArrowUpRight size={15} />}
        </button>
        <span className="text-[9px] text-taupe">* {t('required')}</span>
      </div>
      <p className="form-privacy">{t('privacy')}</p>
      {status && (
        <p
          className={`form-status ${status !== t('inquiryDownloaded') ? 'error' : ''}`}
          role="status"
        >
          {status}
        </p>
      )}
    </form>
  );
}
