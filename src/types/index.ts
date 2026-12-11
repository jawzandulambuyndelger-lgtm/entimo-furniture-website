export type Locale = 'mn' | 'en';
export type Localized = Record<Locale, string>;
export type ModelCategory =
  'kitchen' | 'wardrobe' | 'living-room' | 'bedroom' | 'bathroom' | 'entrance' | 'custom';
export type Category =
  ModelCategory | 'tv-units' | 'office' | 'commercial' | 'institutional' | 'ready-made';
export type ComponentId =
  | 'cabinet_body'
  | 'cabinet_door'
  | 'drawer_front'
  | 'countertop'
  | 'handle'
  | 'shelf'
  | 'decorative_panel';
export type MaterialKind = 'solid' | 'wood' | 'stone' | 'matte' | 'glossy' | 'hardware';

export interface SampleMaterial {
  id: string;
  name: Localized;
  description: Localized;
  finish: Localized;
  colorName: Localized;
  kind: MaterialKind;
  color: string;
  roughness: number;
  metalness: number;
  texture?: string;
  pbr?: {
    color?: string;
    normal: string;
    arm: string;
    mobileColor?: string;
    mobileNormal?: string;
    mobileArm?: string;
    normalStrength: number;
    repeat?: [number, number];
    clearcoat?: number;
    clearcoatRoughness?: number;
  };
  thumbnail: string;
  isDemo: boolean;
}

export interface Product {
  id: string;
  slug: string;
  category: Category;
  name: Localized;
  description: Localized;
  image: string;
  gallery: string[];
  isDemo: boolean;
  modelPath?: string;
  dimensions?: Localized;
  configurationId?: string;
  projectIds?: string[];
  isProjectExecution?: boolean;
}

export interface DemoProduct extends Product {
  category: ModelCategory;
}

export interface ProjectImage {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: Localized;
}
export interface Project {
  id: string;
  name: Localized;
  property: Localized;
  description: Localized;
  scope: Localized;
  grouping?: string;
  developer?: string;
  location?: Localized;
  areaM2?: number;
  areaProvisional?: boolean;
  type: 'residential' | 'commercial' | 'showroom';
  categories: Category[];
  cover: ProjectImage;
  images: ProjectImage[];
}

export interface ProductConfiguration {
  id: string;
  category: Category;
  displayName: Localized;
  modelPath: string;
  isDemo: boolean;
  meshMapping: Partial<Record<ComponentId, string[]>>;
  availableMaterials: Partial<Record<ComponentId, string[]>>;
  defaultConfiguration: Record<ComponentId, string>;
  camera: {
    position: [number, number, number];
    target: [number, number, number];
    minDistance: number;
    maxDistance: number;
  };
  bounds?: [number, number, number];
}

export interface ConfigurationSelection {
  productId: string;
  modelName: string;
  materials: Record<ComponentId, string>;
  isDemo: boolean;
}
