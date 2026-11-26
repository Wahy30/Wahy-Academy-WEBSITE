export interface GeneralSettings {
  siteNameAr: string;
  siteNameEn: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  currencyAr?: string;
  currencyEn?: string;
  defaultLanguage?: 'ar' | 'en';
}

export interface SeoSettings {
  metaTitleAr: string;
  metaTitleEn: string;
  metaDescriptionAr: string;
  metaDescriptionEn: string;
  keywords: string;
  googleAnalyticsId: string;
}

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  enableDarkMode: boolean;
}

export interface SystemSettings {
  maintenanceMode: boolean;
  allowRegistration: boolean;
  maxUploadSizeMB: number;
}
