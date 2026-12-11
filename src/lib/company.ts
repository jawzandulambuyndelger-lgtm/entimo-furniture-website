function safeUrl(value: string | undefined, hosts?: string[]) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      (!hosts || hosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`)))
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

export const company = {
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || '+976 7722-4444',
  secondaryPhone: process.env.NEXT_PUBLIC_CONTACT_SECONDARY_PHONE?.trim() || '+976 8030-2444',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'info@entimoline.mn',
  address: {
    mn:
      process.env.NEXT_PUBLIC_SHOWROOM_ADDRESS_MN?.trim() ||
      'Монгол Улс, Улаанбаатар хот, Хан-Уул дүүрэг, 18-р хороо, И-Мартын урд, Гэрлүг Виста цогцолбор, 58-р байр, К-7 блок.',
    en:
      process.env.NEXT_PUBLIC_SHOWROOM_ADDRESS_EN?.trim() ||
      'Ulaanbaatar, Khan-Uul District, 18th khoroo, in front of E-Mart, Gerlug Vista complex, Building 58, Block K-7, Mongolia.',
  },
  facebook: safeUrl(
    process.env.NEXT_PUBLIC_FACEBOOK_URL || 'https://www.facebook.com/entimofurniture/',
    ['facebook.com', 'fb.com'],
  ),
  instagram: safeUrl(
    process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/entimo.furniture/',
    ['instagram.com'],
  ),
  map:
    safeUrl(process.env.NEXT_PUBLIC_MAP_URL) ||
    'https://www.google.com/maps/search/?api=1&query=ENTIMO+Furniture+Gerlug+Vista+Ulaanbaatar',
  mapEmbed:
    'https://maps.google.com/maps?q=' +
    encodeURIComponent(
      'ENTIMO Showroom, Gerlug Vista, Building 58, Khan-Uul District, Ulaanbaatar, Mongolia',
    ) +
    '&z=17&output=embed',
  hours: {
    opens: process.env.NEXT_PUBLIC_OPENING_TIME?.trim() || '10:30',
    closes: process.env.NEXT_PUBLIC_CLOSING_TIME?.trim() || '18:30',
  },
  domain: 'entimo.furniture',
};
