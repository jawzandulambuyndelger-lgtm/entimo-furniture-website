import { z } from 'zod';
import { componentKeys, getProductConfiguration } from '@/data/product-configurations';
import { categories, getProduct } from '@/data/products';

const componentEnum = z.enum(componentKeys);
const currentConfigurationSchema = z
  .object({
    productId: z.string().max(80),
    modelName: z.string().max(160),
    materials: z.record(componentEnum, z.string().max(60)),
    isDemo: z.boolean(),
  })
  .superRefine((value, context) => {
    const config = getProductConfiguration(value.productId);
    if (!config) {
      context.addIssue({ code: 'custom', message: 'Unknown product' });
      return;
    }
    for (const component of componentKeys)
      if (!config.availableMaterials[component]?.includes(value.materials[component]))
        context.addIssue({
          code: 'custom',
          path: ['materials', component],
          message: 'Unsupported material',
        });
  })
  .transform((value) => {
    const config = getProductConfiguration(value.productId)!;
    return { ...value, modelName: config.modelPath, isDemo: config.isDemo };
  });

export const configurationSchema = z.preprocess((value) => {
  if (
    value &&
    typeof value === 'object' &&
    'materials' in value &&
    value.materials &&
    typeof value.materials === 'object' &&
    !('drawer_front' in value.materials) &&
    'cabinet_door' in value.materials
  )
    return {
      ...value,
      materials: { ...value.materials, drawer_front: value.materials.cabinet_door },
    };
  return value;
}, currentConfigurationSchema);

export const inquirySchema = z
  .object({
    locale: z.enum(['mn', 'en']),
    name: z.string().trim().min(2, 'nameError').max(100, 'nameError'),
    phone: z
      .string()
      .trim()
      .min(7, 'phoneError')
      .max(26, 'phoneError')
      .regex(/^[+\d][\d\s().-]+$/, 'phoneError')
      .refine((value) => {
        const digits = value.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15;
      }, 'phoneError'),
    email: z.string().trim().max(254, 'emailError').pipe(z.email('emailError')),
    category: z.enum(
      categories as [(typeof categories)[number], ...(typeof categories)[number][]],
      {
        error: 'categoryError',
      },
    ),
    description: z.string().trim().min(20, 'descriptionError').max(5000, 'descriptionError'),
    preferredMaterial: z.string().trim().max(100).default(''),
    preferredColor: z.string().trim().max(100).default(''),
    productId: z.preprocess(
      (value) => (value === '' || value === null ? undefined : value),
      z
        .string()
        .max(80)
        .refine((value) => Boolean(getProduct(value)), 'categoryError')
        .optional(),
    ),
    configuration: configurationSchema.nullable().optional(),
  })
  .superRefine((value, context) => {
    if (value.productId && value.configuration && value.productId !== value.configuration.productId)
      context.addIssue({ code: 'custom', path: ['productId'], message: 'categoryError' });
  })
  .transform((value) => ({
    ...value,
    productName: value.productId ? getProduct(value.productId)!.name[value.locale] : undefined,
  }));

export const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
export const MAX_BODY_SIZE = 4 * 1024 * 1024;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function detectImageType(bytes: Uint8Array): string | null {
  if (bytes.length > 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
    return 'image/jpeg';
  if (
    bytes.length > 8 &&
    [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)
  )
    return 'image/png';
  if (
    bytes.length > 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  )
    return 'image/webp';
  return null;
}

export type Inquiry = z.infer<typeof inquirySchema>;
