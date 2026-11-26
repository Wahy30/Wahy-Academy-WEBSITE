import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, Layers, Phone, Globe } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';

import { NavbarForm } from '../navbar/NavbarForm';
import { FooterForm } from '../footer/FooterForm';
import { ContactForm } from '../contact/ContactForm';
import { LanguageForm } from '../language/LanguageForm';

const TABS = [
  { id: 'navbar', labelAr: 'الشريط العلوي', labelEn: 'Navbar', icon: <Menu size={20} /> },
  { id: 'footer', labelAr: 'تذييل الموقع', labelEn: 'Footer', icon: <Layers size={20} /> },
  { id: 'contactInfo', labelAr: 'معلومات التواصل', labelEn: 'Contact Info', icon: <Phone size={20} /> },
  { id: 'language', labelAr: 'اللغة والعملة', labelEn: 'Language & Currency', icon: <Globe size={20} /> },
];

export default function GlobalContentCMS() {
  const { t } = useTranslation();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState('navbar');

  const renderContent = () => {
    switch (activeTab) {
      case 'navbar': return <NavbarForm />;
      case 'footer': return <FooterForm />;
      case 'contactInfo': return <ContactForm />;
      case 'language': return <LanguageForm />;
      default: return null;
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isAr ? 'إعدادات عامة' : 'Global Settings'}
        </h1>
        <p className="text-gray-500">
          {isAr ? 'إدارة الأجزاء المشتركة عبر جميع صفحات الموقع' : 'Manage global components shared across all pages.'}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden flex flex-col min-h-[600px] w-full max-w-full min-w-0">
        {/* Horizontal Tab Bar */}
        <div className="flex overflow-x-auto border-b border-gray-100 scrollbar-premium bg-[#F8F6F3] w-full max-w-full">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap flex-shrink-0 border-b-2 transition-all duration-150 ${
                activeTab === tab.id
                  ? 'border-[#0F3D36] text-[#0F3D36] bg-[#0F3D36]/5 font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <span className={activeTab === tab.id ? 'text-[#0F3D36]' : 'text-gray-400'}>
                {tab.icon}
              </span>
              {isAr ? tab.labelAr : tab.labelEn}
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 p-6 lg:p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
