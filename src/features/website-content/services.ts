import { db } from '@/firebase/firestore';
import {
  collection,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
} from 'firebase/firestore';
import { logActivity } from '@/shared/services/activity-logs/activityLogs.service';
import type {
  NavbarContent,
  HeroContent,
  FeatureContent,
  AboutContent,
  StatisticContent,
  StatisticsHeaderContent,
  HomeSectionHeaders,
  CTAContent,
  FooterContent,
  ContactInfoContent,
} from './types';

const COLLECTIONS = {
  NAVBAR: 'navbar',
  HERO: 'hero',
  FEATURES: 'features',
  ABOUT: 'about',
  STATISTICS: 'statistics',
  CTA: 'cta',
  FOOTER: 'footer',
  CONTACT_INFO: 'contactInfo',
} as const;

// --- Navbar ---
export const getNavbar = async (): Promise<NavbarContent | null> => {
  const snap = await getDocs(collection(db, COLLECTIONS.NAVBAR));
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as NavbarContent;
};

// Upsert: creates if not exists, updates if exists (uses fixed 'main' doc)
export const upsertNavbar = async (
  data: Partial<NavbarContent>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.NAVBAR, 'main');
  await setDoc(docRef, data, { merge: true });
  await logActivity({
    action: previousData ? 'update' : 'create',
    entity: 'navbar',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

export const updateNavbar = upsertNavbar;

// --- Hero ---
export const getHero = async (): Promise<HeroContent | null> => {
  const q = query(collection(db, COLLECTIONS.HERO), where('isActive', '==', true));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as HeroContent;
};

export const upsertHero = async (
  data: Partial<HeroContent>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.HERO, 'main');
  await setDoc(docRef, { ...data, isActive: true }, { merge: true });
  await logActivity({
    action: previousData ? 'update' : 'create',
    entity: 'hero',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

export const updateHero = upsertHero;

// --- About ---
export const getAbout = async (): Promise<AboutContent | null> => {
  const snap = await getDocs(collection(db, COLLECTIONS.ABOUT));
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as AboutContent;
};

export const upsertAbout = async (
  data: Partial<AboutContent>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.ABOUT, 'main');
  await setDoc(docRef, data, { merge: true });
  await logActivity({
    action: previousData ? 'update' : 'create',
    entity: 'about',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

export const updateAbout = upsertAbout;

// --- Statistics ---
export const getStatistics = async (): Promise<StatisticContent[]> => {
  const q = query(
    collection(db, COLLECTIONS.STATISTICS),
    orderBy('order', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as StatisticContent);
};

export const addStatistic = async (
  data: Omit<StatisticContent, 'id'>,
  user: { id: string; name: string }
): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.STATISTICS), data);
  await logActivity({
    action: 'create',
    entity: 'statistics',
    userId: user.id,
    userName: user.name,
    newData: data,
  });
  return docRef.id;
};

export const updateStatistic = async (
  id: string,
  data: Partial<StatisticContent>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.STATISTICS, id);
  await updateDoc(docRef, data);
  await logActivity({
    action: 'update',
    entity: 'statistics',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

export const deleteStatistic = async (
  id: string,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.STATISTICS, id);
  await deleteDoc(docRef);
  await logActivity({
    action: 'delete',
    entity: 'statistics',
    userId: user.id,
    userName: user.name,
    previousData,
  });
};

export const getStatisticsHeader = async (): Promise<StatisticsHeaderContent | null> => {
  try {
    const docRef = doc(db, 'settings', 'statistics_header');
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return snap.data() as StatisticsHeaderContent;
  } catch (err) {
    console.error('Error fetching statistics header:', err);
    return null;
  }
};

export const updateStatisticsHeader = async (
  data: StatisticsHeaderContent,
  user: { id: string; name: string }
): Promise<void> => {
  const docRef = doc(db, 'settings', 'statistics_header');
  await setDoc(docRef, data, { merge: true });
  await logActivity({
    action: 'update',
    entity: 'statistics_header',
    userId: user.id,
    userName: user.name,
    newData: data,
  });
};

// --- Home Section Headers (Programs, Teachers, etc.) ---
export const getHomeSectionHeaders = async (): Promise<HomeSectionHeaders | null> => {
  try {
    const docRef = doc(db, 'settings', 'home_sections');
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return snap.data() as HomeSectionHeaders;
  } catch (err) {
    console.error('Error fetching home section headers:', err);
    return null;
  }
};

export const updateHomeSectionHeaders = async (
  data: Partial<HomeSectionHeaders>,
  user: { id: string; name: string }
): Promise<void> => {
  const docRef = doc(db, 'settings', 'home_sections');
  await setDoc(docRef, data, { merge: true });
  await logActivity({
    action: 'update',
    entity: 'home_sections',
    userId: user.id,
    userName: user.name,
    newData: data,
  });
};

// --- Features ---
export const getFeatures = async (): Promise<FeatureContent[]> => {
  const q = query(collection(db, COLLECTIONS.FEATURES), orderBy('order', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FeatureContent);
};

export const addFeature = async (
  data: Omit<FeatureContent, 'id'>,
  user: { id: string; name: string }
): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.FEATURES), data);
  await logActivity({
    action: 'create',
    entity: 'features',
    userId: user.id,
    userName: user.name,
    newData: data,
  });
  return docRef.id;
};

export const updateFeature = async (
  id: string,
  data: Partial<FeatureContent>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FEATURES, id);
  await updateDoc(docRef, data);
  await logActivity({
    action: 'update',
    entity: 'features',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

export const deleteFeature = async (
  id: string,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FEATURES, id);
  await deleteDoc(docRef);
  await logActivity({
    action: 'delete',
    entity: 'features',
    userId: user.id,
    userName: user.name,
    previousData,
  });
};

// --- CTA ---
export const getCTA = async (): Promise<CTAContent | null> => {
  const q = query(collection(db, COLLECTIONS.CTA), where('isActive', '==', true));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as CTAContent;
};

export const upsertCTA = async (
  data: Partial<CTAContent>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.CTA, 'main');
  await setDoc(docRef, { ...data, isActive: true }, { merge: true });
  await logActivity({
    action: previousData ? 'update' : 'create',
    entity: 'cta',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

export const updateCTA = upsertCTA;

// --- Footer ---
export const getFooter = async (): Promise<FooterContent | null> => {
  const snap = await getDocs(collection(db, COLLECTIONS.FOOTER));
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as FooterContent;
};

export const upsertFooter = async (
  data: Partial<FooterContent>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FOOTER, 'main');
  await setDoc(docRef, data, { merge: true });
  await logActivity({
    action: previousData ? 'update' : 'create',
    entity: 'footer',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

export const updateFooter = upsertFooter;

// --- Contact Info ---
export const getContactInfo = async (): Promise<ContactInfoContent | null> => {
  const snap = await getDocs(collection(db, COLLECTIONS.CONTACT_INFO));
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as ContactInfoContent;
};

export const upsertContactInfo = async (
  data: Partial<ContactInfoContent>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.CONTACT_INFO, 'main');
  await setDoc(docRef, data, { merge: true });
  await logActivity({
    action: previousData ? 'update' : 'create',
    entity: 'contactInfo',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

export const updateContactInfo = upsertContactInfo;


