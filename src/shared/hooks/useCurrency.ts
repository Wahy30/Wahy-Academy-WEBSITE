/**
 * useCurrency — shared hook to get the correct currency symbol
 * based on the current language and global admin settings.
 *
 * Priority:
 * 1. Per-course currency override (if it's different from the global setting)
 * 2. Global settings currency (from admin dashboard)
 * 3. Hardcoded fallback ('ر.س' for Arabic, 'SAR' for English)
 */

import { useGeneralSettings } from '@/features/settings/hooks';
import { useLanguageStore } from '@/shared/store/language.store';

export function useCurrency() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const { data: generalSettings } = useGeneralSettings();

  /** Returns the global currency based on the current UI language */
  const globalCurrency = isAr
    ? (generalSettings?.currencyAr || 'ر.س')
    : (generalSettings?.currencyEn || 'SAR');

  /**
   * Format a price with the correct currency symbol.
   * If courseCurrency is provided and it differs from the global
   * currency, it acts as a per-course override.
   * Pass undefined or '' to always use the global currency.
   */
  const formatPrice = (price?: number | null, courseCurrency?: string): string => {
    if (price === undefined || price === null) return '';
    const currency = courseCurrency || globalCurrency;
    return `${price} ${currency}`;
  };

  return { globalCurrency, formatPrice, isAr };
}
