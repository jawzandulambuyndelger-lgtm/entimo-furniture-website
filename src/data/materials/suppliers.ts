import type { Localized } from '@/types';

export interface MaterialSupplier {
  id: string;
  name: string;
  type: Localized;
  description: Localized;
  preview: string;
  availability: 'confirm-per-project';
}
export const suppliers: MaterialSupplier[] = [
  {
    id: 'hansol',
    name: 'Hansol',
    type: { en: 'Korean eco boards', mn: 'Солонгос эко хавтан' },
    description: {
      en: 'Korean E0-grade eco boards featuring natural wood textures, high density, and a wide range of finishes.',
      mn: 'Солонгосын E0 зэрэглэлийн эко хавтан. Байгалийн модны өнгө төрх, өндөр нягтрал бүхий өргөн сонголттой.',
    },
    preview: '/textures/wood/oak.webp',
    availability: 'confirm-per-project',
  },
  {
    id: 'semstone',
    name: 'Semstone',
    type: { en: 'Artificial stone', mn: 'Хиймэл чулуу' },
    description: {
      en: 'Scratch- and heat-resistant, easy-to-clean artificial stone countertops for kitchens and bathrooms.',
      mn: 'Зурагдалт болон халуунд тэсвэртэй, цэвэрлэхэд хялбар, гал тогоо болон угаалгын өрөөний хиймэл чулуун тавцан.',
    },
    preview: '/textures/stone/marble.webp',
    availability: 'confirm-per-project',
  },
  {
    id: 'top-ceramic',
    name: 'Top Ceramic',
    type: { en: 'Surface materials', mn: 'Гадаргууны материал' },
    description: {
      en: 'Wear-resistant ceramic surfaces with refined natural stone veining tailored for contemporary interiors.',
      mn: 'Байгалийн чулууны тансаг хээтэй, элэгдэлд тэсвэртэй, орчин үеийн интерьерт төгс зохицох керамик хавтан.',
    },
    preview: '/textures/stone/limestone.webp',
    availability: 'confirm-per-project',
  },
  {
    id: 'abc',
    name: 'ABC',
    type: { en: 'Furniture hardware', mn: 'Тавилгын тоноглол' },
    description: {
      en: 'Durable soft-close hinges, drawer runners, and fittings built to extend the lifespan of your furniture.',
      mn: 'Тавилгын эдэлгээг уртасгах, зөөлөн хаагддаг, бат бөх нугас болон шургуулгын зам, тоноглолууд.',
    },
    preview: '/brand/supplier-abc.jpg',
    availability: 'confirm-per-project',
  },
  {
    id: 'kav',
    name: 'KAV',
    type: { en: 'Furniture hardware', mn: 'Тавилгын тоноглол' },
    description: {
      en: 'Modern kitchen and wardrobe hardware engineered for smart, efficient use of space.',
      mn: 'Орон зайг ухаалгаар ашиглах зориулалттай гал тогоо болон хувцасны шүүгээний орчин үеийн тоноглолууд.',
    },
    preview: '/brand/supplier-kav.jpg',
    availability: 'confirm-per-project',
  },
  {
    id: 'scap',
    name: 'SCAP',
    type: { en: 'Decorative panels', mn: 'Чимэглэлийн хавтан' },
    description: {
      en: 'Fluted decorative panels that bring distinctive rhythm and warmth to walls and furniture fronts.',
      mn: 'Хана болон тавилгын нүүрэн хэсэгт өвөрмөц хэмнэл, дулаан уур амьсгал нэмэх рельеф чимэглэлийн хавтан.',
    },
    preview: '/brand/supplier-scap.jpg',
    availability: 'confirm-per-project',
  },
];
