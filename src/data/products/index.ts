import { getProject, projectImage } from '@/data/projects';
import type { Category, Localized, Product, DemoProduct } from '@/types';

export const categoryNames: Record<Category, Localized> = {
  kitchen: { en: 'Kitchen', mn: 'Гал тогоо' },
  wardrobe: { en: 'Wardrobes', mn: 'Хувцасны шүүгээ' },
  'living-room': { en: 'Living room', mn: 'Зочны өрөө' },
  bedroom: { en: 'Bedroom', mn: 'Унтлагын өрөө' },
  bathroom: { en: 'Bathroom', mn: 'Угаалгын өрөө' },
  entrance: { en: 'Entrance', mn: 'Үүдний хэсэг' },
  'tv-units': { en: 'TV units & wall systems', mn: 'Зурагтын тавилга, ханын шийдэл' },
  office: { en: 'Office furniture', mn: 'Оффисын тавилга' },
  commercial: { en: 'Commercial furniture', mn: 'Үйлчилгээний тавилга' },
  institutional: { en: 'Institutional furniture', mn: 'Байгууллагын тавилга' },
  'ready-made': { en: 'Ready-made furniture', mn: 'Бэлэн тавилга' },
  custom: { en: 'Custom furniture', mn: 'Захиалгат тавилга' },
};

export const categories = Object.keys(categoryNames) as Category[];

const demonstrationProducts: DemoProduct[] = [
  {
    id: 'demo-kitchen',
    slug: 'quiet-kitchen',
    category: 'kitchen',
    name: { en: 'The quiet kitchen', mn: 'Тайван хэмнэлтэй гал тогоо' },
    description: {
      en: 'A sample composition of clean fronts, warm surfaces, and room for everyday rituals. Explore a freestanding demonstration cabinet in 3D.',
      mn: 'Цэвэрхэн нүүр, дулаан гадаргуу, өдөр тутмын тухыг төсөөлсөн жишиг шийдэл. Тусдаа шүүгээний туршилтын загварыг 3D орчинд үзээрэй.',
    },
    image: '/images/products/kitchen.webp',
    gallery: ['/images/products/kitchen.webp', '/images/hero/interior.webp'],
    isDemo: true,
  },
  {
    id: 'demo-wardrobe',
    slug: 'everyday-wardrobe',
    category: 'wardrobe',
    name: { en: 'An everyday wardrobe', mn: 'Өдөр тутмын хувцасны шүүгээ' },
    description: {
      en: 'An understated storage concept with generous fronts and a calm silhouette. Personalize the doors, body, and handles in the sample model.',
      mn: 'Том нүүр, тайван дүрстэй хадгалалтын жишиг санаа. Туршилтын загварын хаалга, их бие, бариулын өнгийг өөрчлөөрэй.',
    },
    image: '/images/products/wardrobe.webp',
    gallery: ['/images/products/wardrobe.webp'],
    isDemo: true,
  },
  {
    id: 'demo-living-room',
    slug: 'living-in-balance',
    category: 'living-room',
    name: { en: 'Living in balance', mn: 'Тэнцвэртэй зочны өрөө' },
    description: {
      en: 'A low storage concept that leaves room for the things you love. Compare surface combinations on the demonstration sideboard.',
      mn: 'Дуртай зүйлсдээ орон зай гаргах намхан хадгалалтын санаа. Туршилтын шүүгээн дээр гадаргууны хослолуудыг харьцуулаарай.',
    },
    image: '/images/hero/interior.webp',
    gallery: ['/images/hero/interior.webp', '/images/products/living.webp'],
    isDemo: true,
  },
  {
    id: 'demo-bedroom',
    slug: 'a-quieter-bedroom',
    category: 'bedroom',
    name: { en: 'A quieter bedroom', mn: 'Амар амгалан унтлагын өрөө' },
    description: {
      en: 'A bedside storage concept for a gentler end to the day. Try warm woods, soft colors, and contrasting accents in the sample viewer.',
      mn: 'Үдшийг тайван өнгөрүүлэх орны хажуугийн шүүгээний санаа. Дулаан модон хээ, зөөлөн өнгө, тодотгох деталиудыг туршаарай.',
    },
    image: '/images/products/bedroom.webp',
    gallery: ['/images/products/bedroom.webp'],
    isDemo: true,
  },
  {
    id: 'demo-bathroom',
    slug: 'a-daily-retreat',
    category: 'bathroom',
    name: { en: 'A daily retreat', mn: 'Өдөр бүрийн амралт' },
    description: {
      en: 'A vanity storage concept with a simple profile. Explore visual finish combinations; suitability for wet areas must be confirmed separately.',
      mn: 'Энгийн дүрстэй угаалгын шүүгээний санаа. Гадаргууны өнгийг туршаарай. Чийгтэй орчинд тохирох эсэхийг тусад нь баталгаажуулна.',
    },
    image: '/images/products/bathroom.webp',
    gallery: ['/images/products/bathroom.webp'],
    isDemo: true,
  },
  {
    id: 'demo-entrance',
    slug: 'a-warm-welcome',
    category: 'entrance',
    name: { en: 'A warm welcome', mn: 'Дулаахан угталт' },
    description: {
      en: 'An entrance console concept that makes room for a daily pause. Explore a combination of shelves, doors, and a contrasting top.',
      mn: 'Өдөр тутмын түр амсхийлтэд зориулсан үүдний шүүгээний санаа. Тавиур, хаалга, ялгарах тавцангийн хослолыг туршаарай.',
    },
    image: '/images/products/living.webp',
    gallery: ['/images/products/living.webp'],
    isDemo: true,
  },
  {
    id: 'demo-custom',
    slug: 'a-personal-composition',
    category: 'custom',
    name: { en: 'A personal composition', mn: 'Таны өөрийн зохиомж' },
    description: {
      en: 'A modular shelving concept and a starting point for your own brief. Use the demonstration to collect ideas for a furniture inquiry.',
      mn: 'Модуль тавиурын жишиг санаа. Туршилтын загвараас санаа авч, өөрийн тавилгын хүсэлтийг бэлтгээрэй.',
    },
    image: '/images/products/custom.webp',
    gallery: ['/images/products/custom.webp'],
    isDemo: true,
  },
];

export const demoProducts: DemoProduct[] = demonstrationProducts.map((product) => ({
  ...product,
  configurationId: product.id,
  image: `/images/demos/${product.id}.webp`,
  gallery: [`/images/demos/${product.id}.webp`],
}));

function execution(
  id: string,
  projectId: string,
  category: Category,
  indices: number[],
  label: Localized,
): Product {
  const project = getProject(projectId)!;
  return {
    id,
    slug: id,
    category,
    name: { en: `${project.name.en} · ${label.en}`, mn: `${project.name.mn} · ${label.mn}` },
    description: {
      en: `${label.en} from ENTIMO’s completed ${project.name.en} project. Materials, dimensions, and options are confirmed in a project-specific proposal.`,
      mn: `ENTIMO-ийн гүйцэтгэсэн ${project.name.mn} төслийн ${label.mn.toLowerCase()}. Материал, хэмжээ, боломжит сонголтыг төслийн саналаар баталгаажуулна.`,
    },
    image: projectImage(projectId, indices[0]).src,
    gallery: indices.map((index) => projectImage(projectId, index).src),
    isDemo: false,
    isProjectExecution: true,
    projectIds: [projectId],
  };
}

export const projectProducts: Product[] = [
  execution('garden-city-kitchen', 'garden-city', 'kitchen', [0, 1], {
    en: 'Kitchen furniture',
    mn: 'Гал тогооны тавилга',
  }),
  execution('garden-city-living', 'garden-city', 'living-room', [3], {
    en: 'Living room furniture',
    mn: 'Зочны өрөөний тавилга',
  }),
  execution('garden-city-wardrobe', 'garden-city', 'wardrobe', [4, 10], {
    en: 'Wardrobes',
    mn: 'Хувцасны шүүгээ',
  }),
  execution('casa-da-vinci-127-kitchen', 'casa-da-vinci-127', 'kitchen', [0], {
    en: 'Kitchen furniture',
    mn: 'Гал тогооны тавилга',
  }),
  execution('casa-da-vinci-127-tv-wall', 'casa-da-vinci-127', 'tv-units', [2], {
    en: 'TV wall system',
    mn: 'Зурагтын ханын тавилга',
  }),
  execution('casa-da-vinci-260-bedroom', 'casa-da-vinci-260', 'bedroom', [9, 11], {
    en: 'Bedroom furniture',
    mn: 'Унтлагын өрөөний тавилга',
  }),
  execution('mandala-garden-kitchen', 'mandala-garden', 'kitchen', [1, 2, 3, 4], {
    en: 'Kitchen furniture',
    mn: 'Гал тогооны тавилга',
  }),
  execution('mandala-garden-study', 'mandala-garden', 'office', [7], {
    en: 'Home study furniture',
    mn: 'Гэрийн ажлын тавилга',
  }),
  execution('mandala-garden-vanity', 'mandala-garden', 'bathroom', [8], {
    en: 'Bathroom vanity',
    mn: 'Угаалтуурын шүүгээ',
  }),
  execution('river-plaza-reception', 'river-plaza', 'commercial', [0], {
    en: 'Reception desk',
    mn: 'Ресепшний ширээ',
  }),
  execution('vega-city-entrance', 'vega-city', 'entrance', [7, 8, 9, 12], {
    en: 'Entrance furniture',
    mn: 'Үүдний тавилга',
  }),
  execution('mandala-garden-storage', 'mandala-garden', 'custom', [5, 6, 10, 11], {
    en: 'Custom storage furniture',
    mn: 'Захиалгат хадгалалтын тавилга',
  }),
];
export const products: Product[] = [...projectProducts, ...demoProducts];
export const getProduct = (id: string) =>
  products.find((product) => product.id === id || product.slug === id);

export const categoryShowcase: { id: Category; image?: string; confirmed: boolean }[] = [
  { id: 'kitchen', image: projectImage('garden-city', 1).src, confirmed: true },
  { id: 'living-room', image: projectImage('garden-city', 3).src, confirmed: true },
  { id: 'tv-units', image: projectImage('casa-da-vinci-127', 2).src, confirmed: true },
  { id: 'wardrobe', image: projectImage('garden-city', 10).src, confirmed: true },
  { id: 'bedroom', image: projectImage('casa-da-vinci-260', 9).src, confirmed: true },
  { id: 'entrance', image: projectImage('vega-city', 7).src, confirmed: true },
  { id: 'office', image: projectImage('mandala-garden', 7).src, confirmed: true },
  { id: 'commercial', image: projectImage('river-plaza', 0).src, confirmed: true },
  { id: 'custom', image: projectImage('mandala-garden', 11).src, confirmed: true },
  { id: 'bathroom', image: projectImage('mandala-garden', 8).src, confirmed: true },
  { id: 'institutional', confirmed: false },
  { id: 'ready-made', confirmed: false },
];
