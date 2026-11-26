import { useEffect, useRef } from 'react';
import { useGeneralSettings } from '@/features/settings/hooks';
import { useLanguageStore } from '@/shared/store/language.store';
import i18n from '@/i18n';

/**
 * AppLanguageInitializer
 *
 * Runs once on app startup. If the user has NO previously saved language preference
 * in localStorage (i.e., they are a first-time visitor), we apply the default language
 * configured by the admin in the dashboard (Global Settings → Language & Currency).
 *
 * If the user has already chosen a language (persisted by Zustand), we respect that
 * and do nothing.
 */
export default function AppLanguageInitializer() {
  const { data: generalSettings, isSuccess } = useGeneralSettings();
  const { setLanguage } = useLanguageStore();
  const applied = useRef(false);

  useEffect(() => {
    if (!isSuccess || applied.current) return;
    applied.current = true;

    // Check if the user has a saved preference in localStorage
    const stored = localStorage.getItem('wahy-language');
    if (stored) {
      // Respect the user's saved choice — parse Zustand persisted value
      try {
        const parsed = JSON.parse(stored);
        const savedLang = parsed?.state?.language;
        if (savedLang === 'ar' || savedLang === 'en') {
          // Already set by Zustand persist, just ensure DOM attributes are correct
          document.documentElement.lang = savedLang;
          document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr';
          i18n.changeLanguage(savedLang);
          return;
        }
      } catch {
        // ignore parse errors
      }
    }

    // No saved preference — apply admin-configured default language
    const adminDefault = generalSettings?.defaultLanguage || 'ar';
    setLanguage(adminDefault);
    i18n.changeLanguage(adminDefault);
  }, [isSuccess, generalSettings, setLanguage]);

  return null;
}
