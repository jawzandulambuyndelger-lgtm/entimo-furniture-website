import assets from './assets.json';
import type { Localized, Project, ProjectImage } from '@/types';

const labels: Record<string, Localized[]> = {
  'garden-city': [
    { en: 'Kitchen cabinetry and stone surfaces', mn: 'Гал тогооны шүүгээ, чулуун гадаргуу' },
    { en: 'Kitchen, island, and dining area', mn: 'Гал тогоо, арал болон хооллох хэсэг' },
    { en: 'Dining furniture and wall cabinetry', mn: 'Хооллох хэсгийн тавилга, ханын шүүгээ' },
    { en: 'Living room and TV wall system', mn: 'Зочны өрөө, зурагтын ханын тавилга' },
    { en: 'Wardrobe with open display shelving', mn: 'Задгай тавиуртай хувцасны шүүгээ' },
    { en: 'Bedroom storage and study desk', mn: 'Унтлагын өрөөний хадгалалт, бичгийн ширээ' },
    { en: 'Study and storage details', mn: 'Бичгийн ширээ, хадгалалтын нарийн хийц' },
    { en: 'Master bedroom furniture', mn: 'Үндсэн унтлагын өрөөний тавилга' },
    { en: 'Dressing table and illuminated shelving', mn: 'Гоёлын ширээ, гэрэлтүүлэгтэй тавиур' },
    { en: 'Laundry storage cabinetry', mn: 'Угаалгын хэсгийн хадгалах шүүгээ' },
    {
      en: 'Glazed wardrobe and interior lighting',
      mn: 'Шилэн хаалгатай хувцасны шүүгээ, дотор гэрэлтүүлэг',
    },
  ],
  'casa-da-vinci-127': [
    {
      en: 'Kitchen furniture and marble-look details',
      mn: 'Гал тогооны тавилга, гантиг төрхтэй нарийн хийц',
    },
    {
      en: 'Wardrobe and illuminated display cabinet',
      mn: 'Хувцасны шүүгээ, гэрэлтүүлэгтэй үзүүлэнгийн шүүгээ',
    },
    { en: 'TV wall and low storage unit', mn: 'Зурагтын ханын шийдэл, намхан шүүгээ' },
    {
      en: 'Mirrored storage and dressing area',
      mn: 'Толин гадаргуутай хадгалалт, хувцаслах хэсэг',
    },
    { en: 'Drawer organization detail', mn: 'Шургуулгын зохион байгуулалтын нарийн хийц' },
    {
      en: 'Glazed wardrobe and decorative surface',
      mn: 'Шилэн хаалгатай шүүгээ, чимэглэлийн гадаргуу',
    },
  ],
  'casa-da-vinci-260': [
    { en: 'Kitchen and living space in the duplex', mn: 'Дуплексийн гал тогоо, зочны орон зай' },
    { en: 'Living and dining furniture', mn: 'Зочны болон хооллох хэсгийн тавилга' },
    { en: 'Wardrobe and dressing table', mn: 'Хувцасны шүүгээ, гоёлын ширээ' },
    { en: 'Illuminated glazed wardrobe', mn: 'Гэрэлтүүлэгтэй шилэн хаалгат хувцасны шүүгээ' },
    { en: 'Study desk and shelving', mn: 'Ажлын ширээ, номын тавиур' },
    {
      en: 'Dining and decorative wall details',
      mn: 'Хооллох хэсэг, ханын чимэглэлийн нарийн хийц',
    },
    { en: 'Kitchen island and glazed cabinetry', mn: 'Гал тогооны арал, шилэн хаалгат шүүгээ' },
    { en: 'Dining area and wall storage', mn: 'Хооллох хэсэг, ханын хадгалалтын тавилга' },
    {
      en: 'Double-height living space and furniture',
      mn: 'Хоёр давхар өндөр зочны орон зай, тавилга',
    },
    {
      en: 'Bedroom storage and headboard composition',
      mn: 'Унтлагын өрөөний хадгалалт, орны толгойн зохиомж',
    },
    { en: 'Bedroom wardrobe details', mn: 'Унтлагын өрөөний хувцасны шүүгээний нарийн хийц' },
    { en: 'Bedroom dressing area', mn: 'Унтлагын өрөөний гоёлын хэсэг' },
  ],
  'mandala-garden': [
    { en: 'Kitchen furniture and worktop', mn: 'Гал тогооны тавилга, тавцан' },
    {
      en: 'Kitchen cabinetry and illuminated shelving',
      mn: 'Гал тогооны шүүгээ, гэрэлтүүлэгтэй тавиур',
    },
    {
      en: 'Kitchen surface and storage details',
      mn: 'Гал тогооны гадаргуу, хадгалалтын нарийн хийц',
    },
    { en: 'Kitchen layout and cabinetry', mn: 'Гал тогооны байрлал, шүүгээ' },
    {
      en: 'Pantry hardware and interior organization',
      mn: 'Хүнсний шүүгээний тоноглол, дотор зохион байгуулалт',
    },
    { en: 'Entrance wardrobe and storage', mn: 'Үүдний хувцасны шүүгээ, хадгалалт' },
    { en: 'Full-height wall cabinetry', mn: 'Ханын өндөр шүүгээ' },
    { en: 'Home study desk and storage', mn: 'Гэрийн ажлын ширээ, хадгалах шүүгээ' },
    { en: 'Vanity and bathroom furniture', mn: 'Угаалтуурын шүүгээ, угаалгын өрөөний тавилга' },
    { en: 'Laundry cabinetry', mn: 'Угаалгын хэсгийн шүүгээ' },
    { en: 'Bedroom wardrobe', mn: 'Унтлагын өрөөний хувцасны шүүгээ' },
    { en: 'Glazed wardrobe in the bedroom', mn: 'Унтлагын өрөөний шилэн хаалгат шүүгээ' },
  ],
  'river-plaza': [
    {
      en: 'Reception desk at the commercial and service center',
      mn: 'Худалдаа, үйлчилгээний төвийн ресепшний ширээ',
    },
  ],
  'vega-city': [
    { en: 'Open kitchen display shelving', mn: 'Гал тогооны задгай үзүүлэнгийн тавиур' },
    { en: 'Kitchen cabinetry and peninsula', mn: 'Гал тогооны шүүгээ, хойг хэлбэрийн тавцан' },
    { en: 'Kitchen worktop and layout', mn: 'Гал тогооны тавцан, байрлал' },
    { en: 'Kitchen storage and surfaces', mn: 'Гал тогооны хадгалалт, гадаргуу' },
    { en: 'Decorative display unit', mn: 'Чимэглэлийн үзүүлэнгийн шүүгээ' },
    { en: 'Sink and worktop detail', mn: 'Угаалтуур, тавцангийн нарийн хийц' },
    { en: 'Illuminated kitchen shelving', mn: 'Гал тогооны гэрэлтүүлэгтэй тавиур' },
    { en: 'Entrance storage composition', mn: 'Үүдний хадгалалтын зохиомж' },
    { en: 'Wardrobe and open shelves', mn: 'Хувцасны шүүгээ, задгай тавиур' },
    { en: 'Full-height entrance wardrobe', mn: 'Үүдний өндөр хувцасны шүүгээ' },
    { en: 'Open shelf and drawer details', mn: 'Задгай тавиур, шургуулгын нарийн хийц' },
    { en: 'Drawer fronts and decorative panels', mn: 'Шургуулгын нүүр, чимэглэлийн хавтан' },
    { en: 'Entrance hooks, bench, and storage', mn: 'Үүдний өлгүүр, суудал, хадгалалт' },
  ],
};

const imagesFor = (id: string): ProjectImage[] =>
  assets.photos
    .filter((image) => image.project === id)
    .map((image, index) => ({
      id: image.id,
      src: image.src,
      width: image.width,
      height: image.height,
      alt: labels[id][index],
    }));
type ProjectDefinition = Omit<Project, 'images' | 'cover'> & { coverIndex?: number };
const definitions: ProjectDefinition[] = [
  {
    id: 'garden-city',
    name: { en: 'GARDEN CITY', mn: 'GARDEN CITY' },
    property: { en: '158 m² Town House', mn: '158 м² таун хаус' },
    description: {
      en: 'ENTIMO completed the full furniture furnishing of the new 158 m² Town House at NCD Group’s Garden City development and successfully handed over the completed work.',
      mn: 'ENTIMO нь NCD Group-ийн Garden City төслийн шинэ 158 м² таун хаусыг иж бүрэн тавилгажуулж, гүйцэтгэлийг амжилттай хүлээлгэн өгсөн.',
    },
    scope: {
      en: 'Full furniture furnishing of the Town House.',
      mn: 'Таун хаусын иж бүрэн тавилгажуулалт.',
    },
    developer: 'NCD Group',
    areaM2: 158,
    type: 'showroom',
    categories: ['kitchen', 'living-room', 'tv-units', 'wardrobe', 'bedroom', 'office', 'custom'],
    coverIndex: 1,
  },
  {
    id: 'casa-da-vinci-127',
    name: { en: 'CASA DA VINCI · 127 m²', mn: 'CASA DA VINCI · 127 м²' },
    property: { en: '127 m², four-room apartment', mn: '127 м², дөрвөн өрөө орон сууц' },
    description: {
      en: 'ENTIMO completed the furniture furnishing of the living room, kitchen, master bedroom, bedroom, and entrance area of this 127 m², four-room apartment at Casa Da Vinci.',
      mn: 'ENTIMO нь Casa Da Vinci төслийн 127 м², дөрвөн өрөө орон сууцны зочны өрөө, гал тогоо, үндсэн унтлагын өрөө, унтлагын өрөө болон үүдний хэсгийн тавилгыг гүйцэтгэсэн.',
    },
    scope: {
      en: 'Living room, kitchen, master bedroom, bedroom, and entrance furniture.',
      mn: 'Зочны өрөө, гал тогоо, үндсэн унтлагын өрөө, унтлагын өрөө, үүдний хэсгийн тавилга.',
    },
    grouping: 'CONDO VILLA',
    areaM2: 127,
    type: 'residential',
    categories: ['kitchen', 'living-room', 'tv-units', 'wardrobe', 'bedroom', 'entrance', 'custom'],
  },
  {
    id: 'casa-da-vinci-260',
    name: { en: 'CASA DA VINCI · 260 m²', mn: 'CASA DA VINCI · 260 м²' },
    property: {
      en: 'Duplex apartment',
      mn: 'Дуплекс орон сууц',
    },
    description: {
      en: 'ENTIMO completed full modern furniture furnishing for the living room, kitchen, and bedrooms of this duplex apartment in NCD Group’s Condo Villa development.',
      mn: 'ENTIMO нь NCD Group-ийн Condo Villa төслийн дуплекс орон сууцны тавилгыг гүйцэтгэсэн. Зочны өрөө, гал тогоо болон унтлагын өрөөнүүдийн иж бүрэн тавилгыг орчин үеийн шийдлээр гүйцэтгэсэн.',
    },
    scope: {
      en: 'Furniture furnishing of the duplex apartment.',
      mn: 'Дуплекс орон сууцны тавилгажуулалт.',
    },
    grouping: 'CONDO VILLA',
    developer: 'NCD Group',
    areaM2: 260,
    areaProvisional: true,
    type: 'residential',
    categories: ['kitchen', 'living-room', 'wardrobe', 'bedroom', 'office', 'custom'],
  },
  {
    id: 'mandala-garden',
    name: { en: 'MANDALA GARDEN', mn: 'MANDALA GARDEN' },
    property: { en: '125 m² apartment', mn: '125 м² орон сууц' },
    description: {
      en: 'ENTIMO completed custom furniture design and furnishing for a 125 m² apartment at Mandala Garden in Artsat Valley, Khan-Uul District, Ulaanbaatar.',
      mn: 'ENTIMO нь Улаанбаатар хот, Хан-Уул дүүрэг, Арцатын ам дахь Mandala Garden төслийн 125 м² орон сууцны захиалгат тавилгын зураг төсөл, тавилгажуулалтыг гүйцэтгэсэн.',
    },
    scope: {
      en: 'Custom furniture design and furnishing.',
      mn: 'Захиалгат тавилгын зураг төсөл, тавилгажуулалт.',
    },
    location: {
      en: 'Artsat Valley, Khan-Uul District, Ulaanbaatar',
      mn: 'Улаанбаатар хот, Хан-Уул дүүрэг, Арцатын ам',
    },
    areaM2: 125,
    type: 'residential',
    categories: ['kitchen', 'wardrobe', 'office', 'entrance', 'bathroom', 'custom'],
    coverIndex: 3,
  },
  {
    id: 'river-plaza',
    name: { en: 'NCD RIVER PLAZA', mn: 'NCD RIVER PLAZA' },
    property: { en: 'Commercial and service center', mn: 'Худалдаа, үйлчилгээний төв' },
    description: {
      en: 'ENTIMO completed a reception desk for the commercial and service center at NCD River Plaza.',
      mn: 'ENTIMO нь NCD River Plaza худалдаа, үйлчилгээний төвийн ресепшний ширээг гүйцэтгэсэн.',
    },
    scope: { en: 'Reception desk.', mn: 'Ресепшний ширээ.' },
    type: 'commercial',
    categories: ['commercial', 'custom'],
  },
  {
    id: 'vega-city',
    name: { en: 'VEGA CITY', mn: 'VEGA CITY' },
    property: { en: 'Residential apartments', mn: 'Орон сууцнууд' },
    description: {
      en: 'ENTIMO completed full kitchen, wardrobe, and entrance furniture for residential apartments at Vega City.',
      mn: 'ENTIMO нь Vega City төслийн орон сууцнуудын гал тогоо, хувцасны шүүгээ болон үүдний хэсгийн тавилгыг иж бүрэн гүйцэтгэсэн.',
    },
    scope: {
      en: 'Furniture execution for residential apartments.',
      mn: 'Орон сууцнуудын тавилгын гүйцэтгэл.',
    },
    type: 'residential',
    categories: ['kitchen', 'wardrobe', 'entrance', 'custom'],
    coverIndex: 1,
  },
];

export const projects: Project[] = definitions.map(({ coverIndex = 0, ...project }) => {
  const images = imagesFor(project.id);
  return { ...project, images, cover: images[coverIndex] };
});
export const getProject = (id: string) => projects.find((project) => project.id === id);
export const projectImage = (projectId: string, index: number) =>
  getProject(projectId)!.images[index];
