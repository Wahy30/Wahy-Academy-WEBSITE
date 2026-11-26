export interface NavbarContent {
  id: string;
  academyName: string;
  academyNameAr: string;
  academyNameEn: string;
  logo: string;
  menuItems: {
    labelAr: string;
    labelEn: string;
    path: string;
  }[];
  showLanguageSwitcher: boolean;
  showRegisterButton: boolean;
  registerButtonLink: string;
}

export interface HeroContent {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  logo: string;
  heroImage: string;
  heroImageMobile?: string;
  primaryButtonTextAr: string;
  primaryButtonTextEn: string;
  primaryButtonLink: string;
  secondaryButtonTextAr: string;
  secondaryButtonTextEn: string;
  secondaryButtonLink: string;
  isActive: boolean;
}

export interface FeatureContent {
  id: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  order: number;
}

export interface AboutContent {
  id: string;
  subtitleAr?: string;
  subtitleEn?: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  image: string;
  visionAr: string;
  visionEn: string;
  missionAr: string;
  missionEn: string;
  buttonTextAr: string;
  buttonTextEn: string;
  buttonLink: string;
}

export interface HomeSectionHeaders {
  // Programs Section
  programsSubtitleAr?: string;
  programsSubtitleEn?: string;
  programsTitleAr?: string;
  programsTitleEn?: string;
  programsDescriptionAr?: string;
  programsDescriptionEn?: string;

  // Teachers Section
  teachersSubtitleAr?: string;
  teachersSubtitleEn?: string;
  teachersTitleAr?: string;
  teachersTitleEn?: string;
  teachersDescriptionAr?: string;
  teachersDescriptionEn?: string;
}

export interface StatisticContent {
  id: string;
  titleAr?: string;
  titleEn?: string;
  labelAr: string;
  labelEn: string;
  value: string;
  valueAr?: string;
  valueEn?: string;
  icon: string;
  order: number;
  isActive: boolean;
}

export interface StatisticsHeaderContent {
  titleAr?: string;
  titleEn?: string;
}

export interface CTAContent {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  buttonTextAr: string;
  buttonTextEn: string;
  buttonLink: string;
  image: string;
  isActive: boolean;
}

export interface FooterContent {
  id: string;
  logo?: string;
  academyNameAr?: string;
  academyNameEn?: string;
  descriptionAr: string;
  descriptionEn: string;
  copyrightAr: string;
  copyrightEn: string;
  quickLinks: { labelAr: string; labelEn: string; path: string }[];
  legalLinks: { labelAr: string; labelEn: string; path: string }[];
  socialLinks: { labelAr: string; labelEn: string; path: string; icon?: string }[];
}

export interface ContactInfoContent {
  id: string;
  email: string;
  phone: string;
  whatsapp: string;
  addressAr: string;
  addressEn: string;
  facebook: string;
  instagram: string;
  youtube: string;
  telegram: string;
  linkedin: string;
  tiktok: string;
}


