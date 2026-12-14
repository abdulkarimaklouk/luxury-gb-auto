export type VehicleCondition = 'new' | 'used';

export type BodyType =
  | 'SUV'
  | 'Sedan'
  | 'Hatchback'
  | 'Coupe'
  | 'MPV'
  | 'Mini Van';

export interface VehicleImage {
  src: string;
  alt: string;
  isDemoAsset?: boolean;
}

export interface VehicleSpecItem {
  labelAr: string;
  valueAr: string;
}

export interface VehicleVariant {
  id: string;
  nameAr: string;
  nameEn: string;
  officialPriceEGP?: number | null;
  marketPriceEGP?: number | null;
  marketPriceRangeEGP?: [number, number] | null;
  downPaymentEGP?: number | null;
  lowestInstallmentEGP?: number | null;
  transmission?: string;
  engine?: string;
  highlightsAr?: string[];
}

export interface VehiclePriceChangeRecord {
  id: string;
  variantNameAr: string;
  previousPriceEGP: number;
  newPriceEGP: number;
  /** Positive for price increase (+15,000), negative for price reduction (-50,000) */
  changeAmountEGP: number;
  dateIso: string;
}

export interface VehicleRecord {
  id: string;
  slug: string;
  condition: VehicleCondition;
  brand: string;
  brandAr: string;
  model: string;
  modelAr: string;
  year: number;
  trim?: string;
  priceEGP?: number | null;
  officialPriceRangeEGP?: [number, number] | null;
  marketPriceEGP?: number | null;
  marketPriceRangeEGP?: [number, number] | null;
  bodyType: BodyType;
  mileageKm?: number | null;
  engineCapacity?: string;
  transmission?: string;
  fuelType?: string;
  exteriorColor?: string;
  exteriorColorHex?: string;
  interiorColor?: string;
  warranty?: string;
  conditionSummaryAr?: string;
  serviceHistoryAr?: string;
  availability: 'available' | 'reserved' | 'inquiry';
  featured: boolean;
  bestSellerDemo: boolean;
  isRealDealershipShowcase: boolean;
  dataDisclaimerAr?: string;
  showroomOfferNoteAr?: string;
  images: VehicleImage[];
  specs: VehicleSpecItem[];
  variants?: VehicleVariant[];
  priceHistory?: VehiclePriceChangeRecord[];
}
