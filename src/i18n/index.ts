import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  ar: {
    translation: {
      nav: {
        home: 'الرئيسية',
        about: 'من نحن',
        teachers: 'المعلمون',
        programs: 'البرامج والدورات',
        contact: 'تواصل معنا',
      },
      common: {
        readMore: 'اقرأ المزيد',
        learnMore: 'تعرف على المزيد',
        enroll: 'سجّل الآن',
        viewAll: 'عرض الكل',
        loading: 'جاري التحميل...',
        error: 'حدث خطأ',
        empty: 'لا توجد بيانات',
      },
      home: {
        featuredPrograms: 'برامجنا التعليمية',
        featuredProgramsDesc: 'برامج متكاملة لإتقان كتاب الله والمستويات',
        featuredTeachers: 'كادرنا التعليمي',
        featuredTeachersDesc: 'نخبة من المعلمين المتخصصين في تعليم القرآن الكريم',
        statistics: 'أرقام تعكس رسالتنا',
        statisticsDesc: '',
      },
      dashboard: {
        content: {
          title: 'إدارة محتوى الموقع',
          description: 'إدارة النصوص والصور في صفحات الموقع',
          tabs: {
            hero: 'الواجهة الرئيسية',
            features: 'المميزات',
            about: 'من نحن',
            cta: 'القسم التحفيزي',
            statistics: 'الإحصائيات',
            footer: 'التذييل',
            contactInfo: 'التواصل',
            navbar: 'القائمة العلوية'
          }
        }
      }
    },
  },
  en: {
    translation: {
      nav: {
        home: 'Home',
        about: 'About Us',
        teachers: 'Teachers',
        programs: 'Programs & Courses',
        contact: 'Contact Us',
      },
      common: {
        readMore: 'Read More',
        learnMore: 'Learn More',
        enroll: 'Enroll Now',
        viewAll: 'View All',
        loading: 'Loading...',
        error: 'An error occurred',
        empty: 'No data available',
      },
      home: {
        featuredPrograms: 'Our Educational Programs',
        featuredProgramsDesc: 'Integrated programs for mastering the Holy Quran',
        featuredTeachers: 'Our Teaching Staff',
        featuredTeachersDesc: 'Expert teachers specialized in Quran education',
        statistics: 'Numbers That Reflect Our Mission',
        statisticsDesc: '',
      },
      dashboard: {
        content: {
          title: 'Website Content',
          description: 'Manage texts and images of website pages',
          tabs: {
            hero: 'Hero Section',
            features: 'Features',
            about: 'About Us',
            cta: 'Call To Action',
            statistics: 'Statistics',
            footer: 'Footer',
            contactInfo: 'Contact Info',
            navbar: 'Navbar'
          }
        }
      }
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
