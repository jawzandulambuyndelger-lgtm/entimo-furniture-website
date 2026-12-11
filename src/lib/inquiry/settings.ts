import 'server-only';

export function getInquiryMode(): 'live' | 'demo' {
  const required = [
    'RESEND_API_KEY',
    'INQUIRY_FROM_EMAIL',
    'INQUIRY_TO_EMAIL',
    'UPSTASH_REDIS_REST_URL',
    'UPSTASH_REDIS_REST_TOKEN',
  ];
  const complete = required.every((key) => Boolean(process.env[key]?.trim()));
  const turnstileComplete =
    Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) ===
    Boolean(process.env.TURNSTILE_SECRET_KEY);
  return complete && turnstileComplete ? 'live' : 'demo';
}
