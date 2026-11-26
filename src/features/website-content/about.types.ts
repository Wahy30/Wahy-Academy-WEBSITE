export interface AboutHeroContent {
  heroTitleAr: string;
  heroTitleEn: string;
  heroSubtitleAr: string;
  heroSubtitleEn: string;
  heroBreadcrumbAr: string;
  heroBreadcrumbEn: string;
  heroBgImage: string;
}

export interface AboutStoryContent {
  storyLabelAr: string;
  storyLabelEn: string;
  storyTitleAr: string;
  storyTitleEn: string;
  storyDescAr: string;
  storyDescEn: string;
  storyImage: string;
  storyBadgeTitleAr: string;
  storyBadgeTitleEn: string;
  storyBadgeDescAr: string;
  storyBadgeDescEn: string;
}

export interface AboutManagementContent {
  mgmtTitleAr: string;
  mgmtTitleEn: string;
  mgmtQuoteAr: string;
  mgmtQuoteEn: string;
  mgmtSignatureAr: string;
  mgmtSignatureEn: string;
  mgmtImage: string;
}

export interface AboutCTAContent {
  ctaTitleAr: string;
  ctaTitleEn: string;
  ctaDescAr: string;
  ctaDescEn: string;
  ctaBtnTextAr: string;
  ctaBtnTextEn: string;
  ctaBtnUrl: string;
  ctaBgImage: string;
}

export interface AboutPageDocument extends AboutHeroContent, AboutStoryContent, AboutManagementContent, AboutCTAContent {
  id?: string;
  featuresTitleAr?: string;
  featuresTitleEn?: string;
  timelineTitleAr?: string;
  timelineTitleEn?: string;
  statisticsTitleAr?: string;
  statisticsTitleEn?: string;
  methodologyTitleAr?: string;
  methodologyTitleEn?: string;
}

export interface BaseAboutItem {
  id: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  order: number;
  isActive: boolean;
}

export interface AboutValueItem extends BaseAboutItem {}
export interface AboutFeatureItem extends BaseAboutItem {}
export interface AboutMethodologyItem extends BaseAboutItem {}

export interface AboutTimelineItem {
  id: string;
  year: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  order: number;
  isActive: boolean;
}

export interface AboutStatisticItem {
  id: string;
  icon: string;
  number: string;
  suffix: string;
  labelAr: string;
  labelEn: string;
  order: number;
  isActive: boolean;
}
