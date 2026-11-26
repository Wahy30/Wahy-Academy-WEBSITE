import { db } from '@/firebase/firestore';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { logActivity } from '@/shared/services/activity-logs/activityLogs.service';
import type { GeneralSettings, SeoSettings, ThemeSettings, SystemSettings } from './types';

const COLLECTIONS = {
  SETTINGS: 'settings',
};

const DOCS = {
  GENERAL: 'general',
  SEO: 'seo',
  THEME: 'theme',
  SYSTEM: 'system',
};

// Generic get function
async function getSettingDoc<T>(docName: string): Promise<T | null> {
  const docRef = doc(db, COLLECTIONS.SETTINGS, docName);
  const snap = await getDoc(docRef);
  if (snap.exists()) {
    return snap.data() as T;
  }
  return null;
}

// Generic update function
async function updateSettingDoc<T extends object>(
  docName: string, 
  data: Partial<T>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> {
  const docRef = doc(db, COLLECTIONS.SETTINGS, docName);
  const snap = await getDoc(docRef);
  
  if (snap.exists()) {
    await updateDoc(docRef, data as any);
  } else {
    await setDoc(docRef, data as any);
  }

  await logActivity({
    action: 'update',
    entity: `settings/${docName}`,
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
}

// Exported functions
export const getGeneralSettings = () => getSettingDoc<GeneralSettings>(DOCS.GENERAL);
export const getSeoSettings = () => getSettingDoc<SeoSettings>(DOCS.SEO);
export const getThemeSettings = () => getSettingDoc<ThemeSettings>(DOCS.THEME);
export const getSystemSettings = () => getSettingDoc<SystemSettings>(DOCS.SYSTEM);

export const updateGeneralSettings = (data: Partial<GeneralSettings>, user: { id: string; name: string }, prev?: any) => 
  updateSettingDoc<GeneralSettings>(DOCS.GENERAL, data, user, prev);

export const updateSeoSettings = (data: Partial<SeoSettings>, user: { id: string; name: string }, prev?: any) => 
  updateSettingDoc<SeoSettings>(DOCS.SEO, data, user, prev);

export const updateThemeSettings = (data: Partial<ThemeSettings>, user: { id: string; name: string }, prev?: any) => 
  updateSettingDoc<ThemeSettings>(DOCS.THEME, data, user, prev);

export const updateSystemSettings = (data: Partial<SystemSettings>, user: { id: string; name: string }, prev?: any) => 
  updateSettingDoc<SystemSettings>(DOCS.SYSTEM, data, user, prev);
