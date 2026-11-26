import { db } from '@/firebase/firestore';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface LegalSection {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  order: number;
}

export interface LegalPageContent {
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  sections: LegalSection[];
  updatedAt?: string;
}

const PRIVACY_DOC = 'website_content_privacy';
const TERMS_DOC = 'website_content_terms';

export const defaultPrivacyData: LegalPageContent = {
  titleAr: 'سياسة الخصوصية',
  titleEn: 'Privacy Policy',
  subtitleAr: 'نحن نلتزم بحماية خصوصيتك وبياناتك الشخصية بأعلى معايير الأمان',
  subtitleEn: 'We are committed to protecting your privacy and personal data',
  sections: [
    {
      id: 'sec-1',
      titleAr: 'جمع المعلومات والبيانات الشخصية',
      titleEn: 'Information Collection',
      descriptionAr: 'نقوم بجمع المعلومات والبيانات التي تزودنا بها عند التسجيل في الدورات أو التواصل معنا، مثل الاسم الكامل، رقم الهاتف، والبريد الإلكتروني.',
      descriptionEn: 'We collect information you provide when enrolling in courses or contacting us, such as full name, phone number, and email address.',
      order: 1,
    },
    {
      id: 'sec-2',
      titleAr: 'كيفية استخدام البيانات',
      titleEn: 'How We Use Data',
      descriptionAr: 'تُستخدم بياناتك فقط لغرض تنظيم الحصص الدراسية، متابعة الحفظ، والتواصل المباشر مع المعلمين المشرفين.',
      descriptionEn: 'Your data is used solely to organize classes, track progress, and communicate with instructors.',
      order: 2,
    },
  ],
};

export const defaultTermsData: LegalPageContent = {
  titleAr: 'الشروط والأحكام',
  titleEn: 'Terms and Conditions',
  subtitleAr: 'الشروط والقواعد المنظمة للاستخدام والالتحاق بدورات وحي أكاديمي',
  subtitleEn: 'Rules and regulations governing the use of Wahy Academy',
  sections: [
    {
      id: 'sec-1',
      titleAr: 'الالتزام بالحضور والمواعيد',
      titleEn: 'Attendance and Schedule',
      descriptionAr: 'يتعهد الطالب بالالتزام بالمواعيد المحددة مع المحفظ، وفي حال الاعتذار يجب إبلاغ الأكاديمية قبل الحصة بـ 24 ساعة على الأقل.',
      descriptionEn: 'Students commit to agreed schedules and must notify us at least 24 hours in advance if unable to attend.',
      order: 1,
    },
    {
      id: 'sec-2',
      titleAr: 'سياسة الاسترداد وإلغاء الاشتراك',
      titleEn: 'Refund & Cancellation Policy',
      descriptionAr: 'يمكن طلب استرداد رسوم الدورة خلال الأسبوع الأول من بدء الدراسة في حال عدم الرغبة في الاستمرار.',
      descriptionEn: 'Refund requests are accepted within the first week of starting classes.',
      order: 2,
    },
  ],
};

export const getPrivacyContent = async (): Promise<LegalPageContent> => {
  const snap = await getDoc(doc(db, 'settings', PRIVACY_DOC));
  if (snap.exists()) return snap.data() as LegalPageContent;
  return defaultPrivacyData;
};

export const savePrivacyContent = async (data: LegalPageContent): Promise<void> => {
  await setDoc(doc(db, 'settings', PRIVACY_DOC), {
    ...data,
    updatedAt: new Date().toISOString(),
  });
};

export const getTermsContent = async (): Promise<LegalPageContent> => {
  const snap = await getDoc(doc(db, 'settings', TERMS_DOC));
  if (snap.exists()) return snap.data() as LegalPageContent;
  return defaultTermsData;
};

export const saveTermsContent = async (data: LegalPageContent): Promise<void> => {
  await setDoc(doc(db, 'settings', TERMS_DOC), {
    ...data,
    updatedAt: new Date().toISOString(),
  });
};
