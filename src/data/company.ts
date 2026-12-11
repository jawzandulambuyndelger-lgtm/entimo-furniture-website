import type { Localized } from '@/types';

export const companyFacts = {
  established: '2021-05-04',
  registration: '6697488',
  factoryM2: 1500,
  annualCapacityM2: 20000,
  employeesApprox: 35,
  qualitySystem: 'ISO 9001',
  membership: 'MNCCI',
};
export const serviceSteps: { title: Localized; description: Localized }[] = [
  {
    title: { en: 'Customer consultation', mn: 'Хэрэглэгчийн зөвлөгөө' },
    description: {
      en: 'Discuss your space, intended use, preferences, and furniture requirements.',
      mn: 'Орон зай, хэрэглээ, сонирхол болон тавилгын хэрэгцээгээ ярилцана.',
    },
  },
  {
    title: { en: 'On-site measurement', mn: 'Газар дээрх хэмжилт' },
    description: {
      en: 'Measure the space to establish the project’s actual requirements.',
      mn: 'Төслийн бодит хэрэгцээг тодорхойлохын тулд орон зайд хэмжилт хийнэ.',
    },
  },
  {
    title: { en: 'Furniture planning & 3D design', mn: 'Тавилгын төлөвлөлт ба 3D загвар' },
    description: {
      en: 'Develop the furniture layout and visualize the proposed design in 3D.',
      mn: 'Тавилгын байрлал, төлөвлөлт болон санал болгож буй шийдлийн 3D загварыг боловсруулна.',
    },
  },
  {
    title: { en: 'Material selection', mn: 'Материалын сонголт' },
    description: {
      en: 'Agree the materials, colors, and finishes for the proposal.',
      mn: 'Төсөлд тохирох материал, өнгө, гадаргууг сонгон баталгаажуулна.',
    },
  },
  {
    title: { en: 'Manufacturing', mn: 'Үйлдвэрлэл' },
    description: {
      en: 'Manufacture the agreed furniture using the production facility and automated equipment.',
      mn: 'Баталгаажсан зургийн дагуу бүрэн автомат тоног төхөөрөмжөөр үйлдвэрлэнэ.',
    },
  },
  {
    title: { en: 'Quality inspection', mn: 'Чанарын шалгалт' },
    description: {
      en: 'Inspect the furniture as part of the company’s quality management process.',
      mn: 'Компанийн чанарын удирдлагын үйл явцын хүрээнд тавилгыг шалгана.',
    },
  },
  {
    title: { en: 'Delivery', mn: 'Хүргэлт' },
    description: {
      en: 'Arrange delivery of the completed furniture to the project.',
      mn: 'Бэлэн болсон тавилгыг төслийн байршилд хүргэнэ.',
    },
  },
  {
    title: { en: 'Professional installation', mn: 'Мэргэжлийн суурилуулалт' },
    description: {
      en: 'Complete the project with professional furniture installation.',
      mn: 'Мэргэжлийн баг тавилгыг чанарын өндөр түвшинд угсарч хүлээлгэн өгнө.',
    },
  },
];
