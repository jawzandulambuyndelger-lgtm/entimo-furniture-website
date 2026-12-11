import type { Locale } from '@/types';

export const bookCopy: Record<
  Locale,
  {
    label: string;
    previous: string;
    next: string;
    page: string;
    photo: string;
    instructions: string;
    end: string;
    unavailable: string;
    openOriginal: string;
  }
> = {
  mn: {
    label: 'Төслийн гэрэл зургийн цомог',
    previous: 'Өмнөх хуудас',
    next: 'Дараагийн хуудас',
    page: 'Хуудас',
    photo: 'Зураг',
    instructions:
      '← → сум эсвэл хулганаар чирж хуудас эргүүлнэ үү. Зураг дээр дарж томруулах боломжтой.',
    end: 'Цомгийн төгсгөл',
    unavailable: 'Зураг ачаалж чадсангүй.',
    openOriginal: 'Эх зургийг нээх',
  },
  en: {
    label: 'Project photo book',
    previous: 'Previous page',
    next: 'Next page',
    page: 'Pages',
    photo: 'Photographs',
    instructions: 'Use ← → or swipe to turn the pages. Select a photograph to see it full size.',
    end: 'End of the photo book',
    unavailable: 'The photograph could not be loaded.',
    openOriginal: 'Open original photograph',
  },
};

export const bookCraftNotes: Record<string, Record<Locale, string>> = {
  'garden-city': {
    mn: 'Дулаан өнгийн байгалийн модны хээ, цайвар чулуун тавцан болон нууц бариултай шийдлээр орон зайд тайван, цэгцтэй уур амьсгал бүрдүүлсэн.',
    en: 'Warm natural wood grain, pale stone countertops, and concealed hardware create a calm, cohesive atmosphere across every room.',
  },
  'casa-da-vinci-127': {
    mn: 'Тайван завсрын өнгө, матт гадаргуу болон шилэн хаалгат гэрэлтүүлэгтэй шүүгээг хослуулан орчин үеийн ур хийцийг тодотгосон.',
    en: 'Muted neutral tones, matte finishes, and illuminated glazed cabinetry highlight contemporary precision and refined craftsmanship.',
  },
  'casa-da-vinci-260': {
    mn: 'Дуплекс орон зайн өндөр тааз, өргөн төлөвлөлтөд нийцүүлэн гүн модны хээ, чулуун гадаргуу болон нарийн тоноглолыг тэнцвэртэй хослуулсан.',
    en: 'Deep wood textures, stone surfaces, and fine hardware are balanced to complement the high ceilings and expansive duplex layout.',
  },
  'mandala-garden': {
    mn: 'Өрөө бүрийн ашиглалтыг дээд зэргээр хангах ухаалаг хадгалалт, цайвар дулаан өнгөний зохицол ба бат бөх тоноглолоор гүйцэтгэсэн.',
    en: 'Thoughtful storage, warm light color harmony, and durable fittings maximize everyday functionality throughout the apartment.',
  },
  'river-plaza': {
    mn: 'Үйлчилгээний орчны ачааллыг даах бат бөх гадаргуу, цэвэрхэн шугам болон брэндийн өнгө төрхөд нийцсэн хийцээр урласан.',
    en: 'Crafted with resilient commercial-grade surfaces, clean architectural lines, and refined proportions suited for a high-traffic reception.',
  },
  'vega-city': {
    mn: 'Гал тогоо, хувцасны шүүгээ болон үүдний хэсэгт нэгдсэн өнгөний шийдэл, гэрэлтүүлэгтэй тавиур болон нарийн угсралтыг шингээсэн.',
    en: 'Unified color palettes, integrated shelf lighting, and crisp joinery connect the kitchen, wardrobe, and entrance areas seamlessly.',
  },
};
