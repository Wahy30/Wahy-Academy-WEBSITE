import React, { useEffect, useState } from 'react';
import { Save, Globe, DollarSign, RefreshCw } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { getGeneralSettings, updateGeneralSettings } from '@/features/settings/services';
import { useQueryClient } from '@tanstack/react-query';

const mockUser = { id: 'admin1', name: 'Admin User' };

const CURRENCY_OPTIONS_AR = [
  { value: 'ر.س', label: 'ر.س — ريال سعودي' },
  { value: 'ج.م', label: 'ج.م — جنيه مصري' },
  { value: 'د.إ', label: 'د.إ — درهم إماراتي' },
  { value: 'د.ك', label: 'د.ك — دينار كويتي' },
  { value: 'ر.ع', label: 'ر.ع — ريال عُماني' },
  { value: 'د.ب', label: 'د.ب — دينار بحريني' },
  { value: 'ر.ق', label: 'ر.ق — ريال قطري' },
  { value: 'د.أ', label: 'د.أ — دينار أردني' },
  { value: '$', label: '$ — دولار أمريكي' },
  { value: '€', label: '€ — يورو' },
  { value: '£', label: '£ — جنيه إسترليني' },
];

const CURRENCY_OPTIONS_EN = [
  { value: 'SAR', label: 'SAR — Saudi Riyal' },
  { value: 'EGP', label: 'EGP — Egyptian Pound' },
  { value: 'AED', label: 'AED — UAE Dirham' },
  { value: 'KWD', label: 'KWD — Kuwaiti Dinar' },
  { value: 'OMR', label: 'OMR — Omani Rial' },
  { value: 'BHD', label: 'BHD — Bahraini Dinar' },
  { value: 'QAR', label: 'QAR — Qatari Riyal' },
  { value: 'JOD', label: 'JOD — Jordanian Dinar' },
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'EUR', label: 'EUR — Euro' },
  { value: 'GBP', label: 'GBP — British Pound' },
];

export const LanguageForm: React.FC = () => {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const queryClient = useQueryClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [originalData, setOriginalData] = useState<any>(null);

  const [defaultLanguage, setDefaultLanguage] = useState<'ar' | 'en'>('ar');
  const [currencyAr, setCurrencyAr] = useState('ر.س');
  const [currencyEn, setCurrencyEn] = useState('SAR');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await getGeneralSettings();
      if (data) {
        setOriginalData(data);
        setDefaultLanguage(data.defaultLanguage || 'ar');
        setCurrencyAr(data.currencyAr || 'ر.س');
        setCurrencyEn(data.currencyEn || 'SAR');
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    const payload = { defaultLanguage, currencyAr, currencyEn };
    await updateGeneralSettings(payload, mockUser, originalData);
    setOriginalData({ ...originalData, ...payload });
    // Invalidate React Query cache so all components re-fetch fresh data
    queryClient.invalidateQueries({ queryKey: ['settings', 'general'] });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 text-gray-400 py-12 justify-center">
        <RefreshCw size={20} className="animate-spin" />
        <span className="text-sm">{isAr ? 'جاري التحميل...' : 'Loading...'}</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0F3D36]">
            {isAr ? 'إعدادات اللغة والعملة' : 'Language & Currency Settings'}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {isAr
              ? 'تحكّم في اللغة الافتراضية والعملة التي تظهر في جميع أنحاء الموقع'
              : 'Control the default language and currency displayed across the entire site'}
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
            saved
              ? 'bg-green-500 text-white'
              : 'bg-[#0F3D36] hover:bg-[#185047] text-white disabled:opacity-60'
          }`}
        >
          <Save size={16} />
          {saving
            ? (isAr ? 'جاري الحفظ...' : 'Saving...')
            : saved
              ? (isAr ? 'تم الحفظ ✓' : 'Saved ✓')
              : (isAr ? 'حفظ التغييرات' : 'Save Changes')}
        </button>
      </div>

      {/* Default Language */}
      <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Globe size={20} className="text-[#0F3D36]" />
          <h3 className="font-bold text-[#0F3D36] text-base">
            {isAr ? 'اللغة الافتراضية' : 'Default Language'}
          </h3>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          {isAr
            ? 'اللغة التي يرى بها الزوار الموقع عند أول زيارة. يمكنهم التبديل بعد ذلك من خلال زر تغيير اللغة في القائمة العلوية.'
            : 'The language visitors see on their first visit. They can switch afterwards using the language button in the navbar.'}
        </p>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setDefaultLanguage('ar')}
            className={`p-4 rounded-xl border-2 text-center transition-all ${
              defaultLanguage === 'ar'
                ? 'border-[#0F3D36] bg-[#0F3D36]/5 text-[#0F3D36]'
                : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <div className="text-2xl mb-2">🇸🇦</div>
            <div className="font-bold text-sm">العربية</div>
            <div className="text-xs text-gray-400 mt-0.5">Arabic</div>
            {defaultLanguage === 'ar' && (
              <div className="mt-2 text-xs font-bold text-[#0F3D36] bg-[#0F3D36]/10 rounded-full px-2 py-0.5 inline-block">
                {isAr ? 'الافتراضية ✓' : 'Default ✓'}
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setDefaultLanguage('en')}
            className={`p-4 rounded-xl border-2 text-center transition-all ${
              defaultLanguage === 'en'
                ? 'border-[#0F3D36] bg-[#0F3D36]/5 text-[#0F3D36]'
                : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <div className="text-2xl mb-2">🇬🇧</div>
            <div className="font-bold text-sm">English</div>
            <div className="text-xs text-gray-400 mt-0.5">الإنجليزية</div>
            {defaultLanguage === 'en' && (
              <div className="mt-2 text-xs font-bold text-[#0F3D36] bg-[#0F3D36]/10 rounded-full px-2 py-0.5 inline-block">
                {isAr ? 'الافتراضية ✓' : 'Default ✓'}
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Currency Settings */}
      <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <DollarSign size={20} className="text-[#C8A97E]" />
          <h3 className="font-bold text-[#0F3D36] text-base">
            {isAr ? 'إعدادات العملة' : 'Currency Settings'}
          </h3>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          {isAr
            ? 'تحديد العملة التي تظهر في كروت الدورات، صفحة التفاصيل، وصفحة الحجز — بشكل منفصل لكل لغة.'
            : 'Set the currency shown on course cards, detail pages, and the enrollment page — separately for each language.'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Arabic Currency */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {isAr ? 'العملة (للواجهة العربية)' : 'Currency (Arabic UI)'}
            </label>
            <select
              value={currencyAr}
              onChange={(e) => setCurrencyAr(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition"
            >
              {CURRENCY_OPTIONS_AR.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-gray-400">{isAr ? 'معاينة:' : 'Preview:'}</span>
              <span className="text-sm font-bold text-[#C8A97E] bg-[#C8A97E]/10 px-2 py-0.5 rounded-lg">
                199 {currencyAr}
              </span>
            </div>
          </div>

          {/* English Currency */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {isAr ? 'العملة (للواجهة الإنجليزية)' : 'Currency (English UI)'}
            </label>
            <select
              value={currencyEn}
              onChange={(e) => setCurrencyEn(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition"
            >
              {CURRENCY_OPTIONS_EN.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-gray-400">{isAr ? 'معاينة:' : 'Preview:'}</span>
              <span className="text-sm font-bold text-[#C8A97E] bg-[#C8A97E]/10 px-2 py-0.5 rounded-lg">
                199 {currencyEn}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Info Note */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs text-blue-700">
        <Globe size={16} className="shrink-0 mt-0.5 text-blue-500" />
        <span>
          {isAr
            ? 'سيتم تطبيق هذه الإعدادات على جميع صفحات الموقع العامة (كروت الدورات، صفحة التفاصيل، صفحة الحجز). إذا كانت الدورة لها عملة مخصصة في إعداداتها، ستُعطى الأولوية على الإعداد العالمي.'
            : 'These settings apply across all public pages (course cards, detail page, enrollment page). If a course has its own custom currency set in its configuration, it takes priority over the global setting.'}
        </span>
      </div>
    </div>
  );
};
