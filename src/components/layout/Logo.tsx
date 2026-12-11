import Image from 'next/image';
import type { Locale } from '@/types';

export function Logo({
  locale,
  className = '',
  priority = false,
  variant = 'dark',
}: {
  locale: Locale;
  className?: string;
  priority?: boolean;
  variant?: 'light' | 'dark';
}) {
  return (
    <Image
      className={`entimo-logo ${className}`}
      src={variant === 'light' ? '/brand/entimo-logo.png' : '/brand/entimo-logo-dark.png'}
      alt={locale === 'mn' ? 'Энтимо тавилгын үйлдвэр' : 'ENTIMO Furniture Industry'}
      width={177}
      height={83}
      unoptimized
      priority={priority}
    />
  );
}
