import type { BodyType } from '../types/vehicle';

export interface BodyTypeMeta {
  type: BodyType;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  imageSrc: string;
}

export const BODY_TYPES_META: BodyTypeMeta[] = [
  {
    type: 'SUV',
    labelAr: 'دفع رباعي',
    labelEn: 'SUV',
    descriptionAr: 'ثبات فائق ومساحات واسعة للعائلات والطرق السريعة',
    imageSrc: '/images/body-types/suv.jpg',
  },
  {
    type: 'Sedan',
    labelAr: 'سيدان',
    labelEn: 'Sedan',
    descriptionAr: 'أناقة تنفيذية وراحة قيادة يومية متوازنة',
    imageSrc: '/images/body-types/sedan.jpg',
  },
  {
    type: 'Hatchback',
    labelAr: 'هاتشباك',
    labelEn: 'Hatchback',
    descriptionAr: 'مرونة رياضية وعملية عالية داخل المدينة',
    imageSrc: '/images/body-types/hatchback.jpg',
  },
  {
    type: 'Coupe',
    labelAr: 'كوبيه',
    labelEn: 'Coupe',
    descriptionAr: 'خطوط ديناميكية جريئة وحضور رياضي فاخر',
    imageSrc: '/images/body-types/coupe.jpg',
  },
  {
    type: 'MPV',
    labelAr: 'متعددة الاستخدامات',
    labelEn: 'MPV',
    descriptionAr: 'مرونة المقاعد والرحابة الكاملة للرحلات العائلية',
    imageSrc: '/images/body-types/mpv.jpg',
  },
  {
    type: 'Mini Van',
    labelAr: 'ميني فان',
    labelEn: 'Mini Van',
    descriptionAr: 'فخامة التنقل التنفيذي والاستيعاب الكبير',
    imageSrc: '/images/body-types/minivan.jpg',
  },
];
