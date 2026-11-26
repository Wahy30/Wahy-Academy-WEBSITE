import React, { useState, useEffect } from 'react';
import { 
  getGeneralSettings, getSeoSettings, getThemeSettings, getSystemSettings,
  updateGeneralSettings, updateSeoSettings, updateThemeSettings, updateSystemSettings 
} from '../services';

const mockUser = { id: 'admin1', name: 'Admin User' };

export const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'seo' | 'theme' | 'system'>('general');
  const [loading, setLoading] = useState(true);
  
  const [general, setGeneral] = useState<any>({});
  const [seo, setSeo] = useState<any>({});
  const [theme, setTheme] = useState<any>({});
  const [system, setSystem] = useState<any>({});

  const [origGeneral, setOrigGeneral] = useState<any>({});
  const [origSeo, setOrigSeo] = useState<any>({});
  const [origTheme, setOrigTheme] = useState<any>({});
  const [origSystem, setOrigSystem] = useState<any>({});

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      const g = await getGeneralSettings();
      const s = await getSeoSettings();
      const t = await getThemeSettings();
      const sys = await getSystemSettings();
      
      if (g) { setGeneral(g); setOrigGeneral(g); }
      if (s) { setSeo(s); setOrigSeo(s); }
      if (t) { setTheme(t); setOrigTheme(t); }
      if (sys) { setSystem(sys); setOrigSystem(sys); }
      
      setLoading(false);
    };
    loadSettings();
  }, []);

  const handleSaveGeneral = async () => {
    await updateGeneralSettings(general, mockUser, origGeneral);
    setOrigGeneral(general);
    alert('General settings saved!');
  };

  const handleSaveSeo = async () => {
    await updateSeoSettings(seo, mockUser, origSeo);
    setOrigSeo(seo);
    alert('SEO settings saved!');
  };

  const handleSaveTheme = async () => {
    await updateThemeSettings(theme, mockUser, origTheme);
    setOrigTheme(theme);
    alert('Theme settings saved!');
  };

  const handleSaveSystem = async () => {
    await updateSystemSettings(system, mockUser, origSystem);
    setOrigSystem(system);
    alert('System settings saved!');
  };

  if (loading) return <div className="p-6">Loading settings...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      
      <div className="flex border-b mb-6">
        {['general', 'seo', 'theme', 'system'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 capitalize font-medium text-sm ${activeTab === tab ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* GENERAL TAB */}
      {activeTab === 'general' && (
        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-[#0F3D36]">General Settings</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Site Name (AR)</label>
              <input type="text" value={general.siteNameAr || ''} onChange={(e) => setGeneral({...general, siteNameAr: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50" placeholder="وحي أكاديمي" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Site Name (EN)</label>
              <input type="text" value={general.siteNameEn || ''} onChange={(e) => setGeneral({...general, siteNameEn: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50" placeholder="Wahy Academy" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Support Email</label>
              <input type="email" value={general.supportEmail || ''} onChange={(e) => setGeneral({...general, supportEmail: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50" placeholder="support@example.com" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Support Phone</label>
              <input type="text" value={general.supportPhone || ''} onChange={(e) => setGeneral({...general, supportPhone: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50" placeholder="+20 100 000 0000" />
            </div>
          </div>

          {/* Currency Settings */}
          <div className="pt-6 border-t border-gray-100">
            <h3 className="text-base font-bold text-[#0F3D36] mb-4 flex items-center gap-2">
              <span className="text-[#C8A97E] text-lg">💰</span>
              Currency Settings
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Set the currency symbol shown across the entire site (course cards, course detail, checkout). Arabic currency is shown when the site language is Arabic, and English currency when the language is English.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  العملة (بالعربية) <span className="text-xs text-gray-400 font-normal">— تظهر في الواجهة العربية</span>
                </label>
                <select
                  value={general.currencyAr || 'ر.س'}
                  onChange={(e) => setGeneral({...general, currencyAr: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                >
                  <option value="ر.س">ر.س — ريال سعودي</option>
                  <option value="ج.م">ج.م — جنيه مصري</option>
                  <option value="د.إ">د.إ — درهم إماراتي</option>
                  <option value="د.ك">د.ك — دينار كويتي</option>
                  <option value="ر.ع">ر.ع — ريال عُماني</option>
                  <option value="د.ب">د.ب — دينار بحريني</option>
                  <option value="ر.ق">ر.ق — ريال قطري</option>
                  <option value="د.أ">د.أ — دينار أردني</option>
                  <option value="$">$ — دولار أمريكي</option>
                  <option value="€">€ — يورو</option>
                  <option value="£">£ — جنيه إسترليني</option>
                </select>
                <p className="mt-1.5 text-xs text-[#C8A97E] font-semibold">معاينة: 199 {general.currencyAr || 'ر.س'}</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Currency (English) <span className="text-xs text-gray-400 font-normal">— shown in English UI</span>
                </label>
                <select
                  value={general.currencyEn || 'SAR'}
                  onChange={(e) => setGeneral({...general, currencyEn: e.target.value})}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-gray-50/50"
                >
                  <option value="SAR">SAR — Saudi Riyal</option>
                  <option value="EGP">EGP — Egyptian Pound</option>
                  <option value="AED">AED — UAE Dirham</option>
                  <option value="KWD">KWD — Kuwaiti Dinar</option>
                  <option value="OMR">OMR — Omani Rial</option>
                  <option value="BHD">BHD — Bahraini Dinar</option>
                  <option value="QAR">QAR — Qatari Riyal</option>
                  <option value="JOD">JOD — Jordanian Dinar</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                </select>
                <p className="mt-1.5 text-xs text-[#C8A97E] font-semibold">Preview: 199 {general.currencyEn || 'SAR'}</p>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button onClick={handleSaveGeneral} className="bg-[#0F3D36] hover:bg-[#185047] text-white font-bold px-8 py-3 rounded-xl transition-colors text-sm shadow-sm">
              Save General Settings
            </button>
          </div>
        </div>
      )}

      {/* SEO TAB */}
      {activeTab === 'seo' && (
        <div className="bg-white p-6 rounded shadow-sm space-y-4 border">
          <h2 className="text-xl font-semibold mb-4">SEO Settings</h2>
          <div>
            <label className="block text-sm font-medium">Meta Title (Ar)</label>
            <input type="text" value={seo.metaTitleAr || ''} onChange={(e) => setSeo({...seo, metaTitleAr: e.target.value})} className="mt-1 block w-full border rounded p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Meta Title (En)</label>
            <input type="text" value={seo.metaTitleEn || ''} onChange={(e) => setSeo({...seo, metaTitleEn: e.target.value})} className="mt-1 block w-full border rounded p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Meta Description (Ar)</label>
            <textarea value={seo.metaDescriptionAr || ''} onChange={(e) => setSeo({...seo, metaDescriptionAr: e.target.value})} className="mt-1 block w-full border rounded p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Meta Description (En)</label>
            <textarea value={seo.metaDescriptionEn || ''} onChange={(e) => setSeo({...seo, metaDescriptionEn: e.target.value})} className="mt-1 block w-full border rounded p-2" />
          </div>
          <button onClick={handleSaveSeo} className="bg-indigo-600 text-white px-4 py-2 rounded mt-4">Save SEO Settings</button>
        </div>
      )}

      {/* THEME TAB */}
      {activeTab === 'theme' && (
        <div className="bg-white p-6 rounded shadow-sm space-y-4 border">
          <h2 className="text-xl font-semibold mb-4">Theme Settings</h2>
          <div>
            <label className="block text-sm font-medium">Primary Color</label>
            <input type="color" value={theme.primaryColor || '#000000'} onChange={(e) => setTheme({...theme, primaryColor: e.target.value})} className="mt-1 block h-10 w-full border rounded p-1" />
          </div>
          <div>
            <label className="block text-sm font-medium">Secondary Color</label>
            <input type="color" value={theme.secondaryColor || '#ffffff'} onChange={(e) => setTheme({...theme, secondaryColor: e.target.value})} className="mt-1 block h-10 w-full border rounded p-1" />
          </div>
          <button onClick={handleSaveTheme} className="bg-indigo-600 text-white px-4 py-2 rounded mt-4">Save Theme Settings</button>
        </div>
      )}

      {/* SYSTEM TAB */}
      {activeTab === 'system' && (
        <div className="bg-white p-6 rounded shadow-sm space-y-4 border">
          <h2 className="text-xl font-semibold mb-4">System Settings</h2>
          <div className="flex items-center">
            <input type="checkbox" checked={system.maintenanceMode || false} onChange={(e) => setSystem({...system, maintenanceMode: e.target.checked})} className="h-4 w-4 rounded border-gray-300" />
            <label className="ml-2 block text-sm font-medium">Maintenance Mode</label>
          </div>
          <div className="flex items-center">
            <input type="checkbox" checked={system.allowRegistration || false} onChange={(e) => setSystem({...system, allowRegistration: e.target.checked})} className="h-4 w-4 rounded border-gray-300" />
            <label className="ml-2 block text-sm font-medium">Allow New Registrations</label>
          </div>
          <button onClick={handleSaveSystem} className="bg-indigo-600 text-white px-4 py-2 rounded mt-4">Save System Settings</button>
        </div>
      )}
    </div>
  );
};
