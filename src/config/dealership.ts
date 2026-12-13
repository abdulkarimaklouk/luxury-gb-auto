export interface DealershipBranch {
  id: 'ismailia' | 'nasr-city';
  nameAr: string;
  nameEn: string;
  regionAr: string;
  addressNoteAr: string;
  mapUrl: string;
}

export const DEALERSHIP_CONFIG = {
  brandName: 'Luxury GB Auto',
  brandNameAr: 'لاكشري جي بي أوتو',
  taglineEn: 'Premium Used - Brand New Cars',
  taglineAr: 'سيارات فاخرة مستعملة وزيرو',
  instagramHandle: '@luxurygb1',
  instagramUrl: 'https://www.instagram.com/luxurygb1/',
  tiktokHandle: '@luxury.gb.auto',
  tiktokUrl: 'https://www.tiktok.com/@luxury.gb.auto?_r=1&_t=ZS-95g0VElNp4C',
  googleMapsUrl: 'https://maps.app.goo.gl/vPHxSG5nCPaD6TvJA?g_st=ic',
  branches: [
    {
      id: 'ismailia',
      nameAr: 'فرع الإسماعيلية',
      nameEn: 'Ismailia',
      regionAr: 'محافظة الإسماعيلية، مصر',
      addressNoteAr: 'متاح عبر موقع خرائط جوجل الرسمي أو بالتواصل الهاتفي لتحديد المسار الدقيق.',
      mapUrl: 'https://maps.app.goo.gl/vPHxSG5nCPaD6TvJA?g_st=ic',
    },
    {
      id: 'nasr-city',
      nameAr: 'فرع مدينة نصر',
      nameEn: 'Nasr City',
      regionAr: 'مدينة نصر، القاهرة، مصر',
      addressNoteAr: 'يُرجى التواصل الهاتفي لتأكيد العنوان التفصيلي وموعد الاستقبال بفرع مدينة نصر.',
      mapUrl: 'https://maps.app.goo.gl/vPHxSG5nCPaD6TvJA?g_st=ic',
    },
  ] as DealershipBranch[],
  phones: ['01273872335', '01000377523', '01273873488', '01222745648'] as const,
  whatsapp: {
    number: '201273872335',
    displayNumber: '01273872335',
    requiresConfirmation: true,
    noteAr:
      'رقم الواتساب مضبوط مبدئياً على الرقم الأساسي المنشور في حساب المعرض الرسمي ويُرجى تأكيده قبل الإطلاق النهائي.',
  },
  openingHoursNoteAr: 'يُرجى التواصل هاتفياً لتأكيد مواعيد العمل اليومية قبل الزيارة.',
  externalBookingUrl: '',
} as const;
