import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, FileText, BarChart2, MousePointer, BookOpen, Users } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';

import { HeroForm } from '../hero/HeroForm';
import { AboutForm } from '../about/AboutForm';
import { StatisticsCRUD } from '../statistics/StatisticsCRUD';
import { CTAForm } from '../cta/CTAForm';
import { ProgramsSectionForm } from '../sections-forms/ProgramsSectionForm';
import { TeachersSectionForm } from '../sections-forms/TeachersSectionForm';

const TABS = [
  { id: 'hero', labelAr: 'القسم الرئيسي', labelEn: 'Hero Section', icon: <Image size={20} /> },
  { id: 'about', labelAr: 'نبذة عنا', labelEn: 'About Summary', icon: <FileText size={20} /> },
  { id: 'programs', labelAr: 'البرامج التعليمية', labelEn: 'Programs Section', icon: <BookOpen size={20} /> },
  { id: 'teachers', labelAr: 'الكادر التعليمي', labelEn: 'Teachers Section', icon: <Users size={20} /> },
  { id: 'statistics', labelAr: 'الإحصائيات', labelEn: 'Statistics', icon: <BarChart2 size={20} /> },
  { id: 'cta', labelAr: 'الدعوة (CTA)', labelEn: 'Call To Action', icon: <MousePointer size={20} /> },
];

export default function HomePageCMS() {
  const { t } = useTranslation();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState('hero');

  const renderContent = () => {
    switch (activeTab) {
      case 'hero': return <HeroForm />;
      case 'about': return <AboutForm />;
      case 'programs': return <ProgramsSectionForm />;
      case 'teachers': return <TeachersSectionForm />;
      case 'statistics': return <StatisticsCRUD />;
      case 'cta': return <CTAForm />;
      default: return null;
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isAr ? 'محتوى الصفحة الرئيسية' : 'Home Page Content'}
        </h1>
        <p className="text-gray-500">
          {isAr ? 'إدارة محتويات الصفحة الرئيسية للموقع' : 'Manage the content of the home page.'}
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
