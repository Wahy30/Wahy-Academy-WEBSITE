export interface Teacher {
  id: string;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  shortBioAr: string;
  shortBioEn: string;
  fullBioAr?: string;
  fullBioEn?: string;
  image: string;
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  whatsapp?: string;
  isFeatured: boolean;
  order: number;
}
