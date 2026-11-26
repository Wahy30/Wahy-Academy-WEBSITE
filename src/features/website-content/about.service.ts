import { db } from '@/firebase/firestore';
import {
  collection,
  getDocs,
  query,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
} from 'firebase/firestore';
import { logActivity } from '@/shared/services/activity-logs/activityLogs.service';
import type {
  AboutPageDocument,
  AboutValueItem,
  AboutFeatureItem,
  AboutMethodologyItem,
  AboutTimelineItem,
  AboutStatisticItem,
} from './about.types';

const COLLECTIONS = {
  ABOUT_PAGE: 'website_content_about_page',
  ABOUT_VALUES: 'website_content_about_values',
  ABOUT_FEATURES: 'website_content_about_features',
  ABOUT_METHODOLOGY: 'website_content_about_methodology',
  ABOUT_TIMELINE: 'website_content_about_timeline',
  ABOUT_STATISTICS: 'website_content_about_statistics',
} as const;

// --- Main About Page Settings ---
export const getAboutPageSettings = async (): Promise<AboutPageDocument | null> => {
  const snap = await getDocs(collection(db, COLLECTIONS.ABOUT_PAGE));
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as AboutPageDocument;
};

export const upsertAboutPageSettings = async (
  data: Partial<AboutPageDocument>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.ABOUT_PAGE, 'main');
  await setDoc(docRef, data, { merge: true });
  await logActivity({
    action: previousData ? 'update' : 'create',
    entity: 'about_page',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

// --- Generic CRUD Factory ---
function createCRUDFunctions<T extends { id: string; order: number }>(collectionName: string, entityName: string) {
  const getAll = async (): Promise<T[]> => {
    const q = query(collection(db, collectionName), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as unknown as T);
  };

  const add = async (data: Omit<T, 'id'>, user: { id: string; name: string }): Promise<string> => {
    const docRef = await addDoc(collection(db, collectionName), data);
    await logActivity({
      action: 'create',
      entity: entityName,
      userId: user.id,
      userName: user.name,
      newData: data,
    });
    return docRef.id;
  };

  const update = async (
    id: string,
    data: Partial<T>,
    user: { id: string; name: string },
    previousData?: any
  ): Promise<void> => {
    const docRef = doc(db, collectionName, id);
    await updateDoc(docRef, data as any);
    await logActivity({
      action: 'update',
      entity: entityName,
      userId: user.id,
      userName: user.name,
      previousData,
      newData: data,
    });
  };

  const remove = async (id: string, user: { id: string; name: string }, previousData?: any): Promise<void> => {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
    await logActivity({
      action: 'delete',
      entity: entityName,
      userId: user.id,
      userName: user.name,
      previousData,
    });
  };

  return { getAll, add, update, remove };
}

// Instantiate CRUD for each collection
export const aboutValuesService = createCRUDFunctions<AboutValueItem>(COLLECTIONS.ABOUT_VALUES, 'about_values');
export const aboutFeaturesService = createCRUDFunctions<AboutFeatureItem>(COLLECTIONS.ABOUT_FEATURES, 'about_features');
export const aboutMethodologyService = createCRUDFunctions<AboutMethodologyItem>(COLLECTIONS.ABOUT_METHODOLOGY, 'about_methodology');
export const aboutTimelineService = createCRUDFunctions<AboutTimelineItem>(COLLECTIONS.ABOUT_TIMELINE, 'about_timeline');
export const aboutStatisticsService = createCRUDFunctions<AboutStatisticItem>(COLLECTIONS.ABOUT_STATISTICS, 'about_statistics');
