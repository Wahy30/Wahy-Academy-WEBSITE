export interface PageSeoMeta {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  noBrandSuffix?: boolean;
  noIndex?: boolean;
}

export const SEO_PAGES = {
  home: {
    titleAr: 'وحي أكاديمي | أكاديمية تحفيظ القرآن الكريم أونلاين',
    titleEn: 'Wahy Academy | Online Quran Memorization Academy',
    descriptionAr:
      'أكاديمية وحي لتحفيظ القرآن الكريم وتعليم التجويد أونلاين للأطفال والكبار مع معلمين ومعلمات متخصصين.',
    descriptionEn:
      'Wahy Quran Academy (wahy.online): online Quran memorization and Tajweed classes for kids and adults with certified Quran teachers.',
    noBrandSuffix: true,
  },
  about: {
    titleAr: 'عن أكاديمية وحي | تحفيظ القرآن وتعليم التجويد',
    titleEn: 'About Wahy Quran Academy',
    descriptionAr:
      'تعرف على أكاديمية وحي لتحفيظ القرآن الكريم أونلاين ومنهجيتنا في تعليم القرآن والتجويد للأطفال والكبار.',
    descriptionEn:
      'Learn about Wahy Academy, our mission, and our methodology for online Quran memorization and Tajweed classes.',
    noBrandSuffix: true,
  },
  programs: {
    titleAr: 'برامج تحفيظ القرآن والتجويد أونلاين | وحي أكاديمي',
    titleEn: 'Quran Memorization & Tajweed Programs Online | Wahy Academy',
    descriptionAr:
      'استكشف دورات تحفيظ القرآن الكريم وتعليم التجويد أونلاين للأطفال والكبار في أكاديمية وحي بإشراف معلمين ومعلمات.',
    descriptionEn:
      'Explore online Quran memorization, Tajweed classes, and Islamic studies programs for kids and adults at Wahy Academy.',
    noBrandSuffix: true,
  },
  teachers: {
    titleAr: 'معلمو ومعلمات القرآن الكريم | أكاديمية وحي',
    titleEn: 'Quran Teachers Online | Wahy Academy',
    descriptionAr:
      'تعرف على نخبة معلمي ومعلمات تحفيظ القرآن الكريم والتجويد أونلاين في أكاديمية وحي.',
    descriptionEn:
      'Meet our qualified online Quran and Tajweed teachers for kids and adults at Wahy Academy.',
    noBrandSuffix: true,
  },
  contact: {
    titleAr: 'تواصل مع أكاديمية وحي لتحفيظ القرآن',
    titleEn: 'Contact Wahy Academy | Online Quran Academy',
    descriptionAr:
      'تواصل مع أكاديمية وحي (وحى أكاديمي) للاستفسار عن برامج تحفيظ القرآن الكريم والتجويد أونلاين والتسجيل.',
    descriptionEn:
      'Contact Wahy Academy for inquiries about online Quran memorization, Tajweed classes, and enrollment.',
    noBrandSuffix: true,
  },
  privacy: {
    titleAr: 'سياسة الخصوصية | وحي أكاديمي',
    titleEn: 'Privacy Policy | Wahy Academy',
    descriptionAr:
      'سياسة الخصوصية وحماية بيانات الطلاب وأولياء الأمور في أكاديمية وحي لتحفيظ القرآن الكريم.',
    descriptionEn:
      'Privacy policy and data protection practices at Wahy Academy.',
    noBrandSuffix: true,
  },
  terms: {
    titleAr: 'الشروط والأحكام | وحي أكاديمي',
    titleEn: 'Terms & Conditions | Wahy Academy',
    descriptionAr:
      'الشروط والأحكام المنظمة للتسجيل والدراسة في برامج تحفيظ القرآن الكريم أونلاين في وحي أكاديمي.',
    descriptionEn:
      'Terms and conditions for enrollment and online Quran classes at Wahy Academy.',
    noBrandSuffix: true,
  },
  checkout: {
    titleAr: 'التسجيل في الدورات والبرامج | وحي أكاديمي',
    titleEn: 'Course Enrollment | Wahy Academy',
    descriptionAr:
      'أكمل نموذج التسجيل في دورات تحفيظ القرآن الكريم والتجويد أونلاين في وحي أكاديمي.',
    descriptionEn:
      'Complete your enrollment in Wahy Academy online Quran memorization and Tajweed courses.',
    noBrandSuffix: true,
    noIndex: true,
  },
} as const satisfies Record<string, PageSeoMeta>;
