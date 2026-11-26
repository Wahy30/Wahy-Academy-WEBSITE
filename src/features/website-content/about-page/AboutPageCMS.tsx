import { useState } from 'react';
import { Settings, Image as ImageIcon, CheckCircle, FileText, BarChart2, BookOpen, Sparkles, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { POPULAR_LUCIDE_ICONS } from '@/shared/components/icons/LucideIconPicker';
import DynamicLucideIcon from '@/shared/components/icons/DynamicLucideIcon';
import toast from 'react-hot-toast';

import HeroCMS from './components/HeroCMS';
import StoryCMS from './components/StoryCMS';
import ValuesCMS from './components/ValuesCMS';
import FeaturesCMS from './components/FeaturesCMS';
import TimelineCMS from './components/TimelineCMS';
import StatisticsCMS from './components/StatisticsCMS';
import MethodologyCMS from './components/MethodologyCMS';
import ManagementCMS from './components/ManagementCMS';
import CTACMS from './components/CTACMS';

const TABS = [
  { id: 'hero', labelAr: 'القسم الرئيسي', labelEn: 'Hero', icon: <ImageIcon size={20} /> },
  { id: 'story', labelAr: 'القصة', labelEn: 'Story', icon: <FileText size={20} /> },
  { id: 'values', labelAr: 'القيم والرؤية', labelEn: 'Values', icon: <CheckCircle size={20} /> },
  { id: 'features', labelAr: 'لماذا نحن', labelEn: 'Features', icon: <Settings size={20} /> },
  { id: 'timeline', labelAr: 'رحلتنا', labelEn: 'Timeline', icon: <FileText size={20} /> },
  { id: 'statistics', labelAr: 'الإحصائيات', labelEn: 'Statistics', icon: <BarChart2 size={20} /> },
  { id: 'methodology', labelAr: 'المنهجية', labelEn: 'Methodology', icon: <BookOpen size={20} /> },
  { id: 'management', labelAr: 'الإدارة', labelEn: 'Management', icon: <FileText size={20} /> },
  { id: 'cta', labelAr: 'الدعوة', labelEn: 'CTA', icon: <ImageIcon size={20} /> },
];

export default function AboutPageCMS() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState('hero');
  const [showIconsShowcase, setShowIconsShowcase] = useState(true);
  const [copiedIcon, setCopiedIcon] = useState<string | null>(null);

  const handleCopyIcon = (name: string) => {
    navigator.clipboard.writeText(name);
    setCopiedIcon(name);
    toast.success(isAr ? `تم نسخ اسم الأيقونة: ${name}` : `Copied icon name: ${name}`);
    setTimeout(() => setCopiedIcon(null), 2000);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'hero': return <HeroCMS />;
      case 'story': return <StoryCMS />;
      case 'values': return <ValuesCMS />;
      case 'features': return <FeaturesCMS />;
      case 'timeline': return <TimelineCMS />;
      case 'statistics': return <StatisticsCMS />;
      case 'methodology': return <MethodologyCMS />;
      case 'management': return <ManagementCMS />;
      case 'cta': return <CTACMS />;
      default: return null;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isAr ? 'محتوى صفحة من نحن' : 'About Page Content'}
        </h1>
        <p className="text-gray-500 text-sm">
          {isAr ? 'إدارة محتويات وتفاصيل صفحة من نحن واختيار الأيقونات بسهولة' : 'Manage the content and details of the about page with easy icon selection.'}
        </p>
      </div>

      {/* ── Top Lucide Icons Reference Banner ── */}
      <div className="bg-gradient-to-r from-[#0F3D36]/5 via-[#C8A97E]/10 to-[#0F3D36]/5 border border-[#0F3D36]/20 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowIconsShowcase(!showIconsShowcase)}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0F3D36] text-[#C8A97E] flex items-center justify-center">
              <Sparkles size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0F3D36]">
                {isAr ? '🎨 دليل أيقونات لوسيد (Lucide Icons)' : '🎨 Lucide Icons Quick Reference'}
              </h3>
              <p className="text-xs text-gray-600">
                {isAr
                  ? 'في أي قسم يحتاج أيقونة، ستجد شبكة الأيقونات لاختيارها مباشرة بالضغط عليها.'
                  : 'In any section requiring an icon, click any icon in the picker to apply it directly.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="p-1.5 rounded-lg hover:bg-[#0F3D36]/10 text-[#0F3D36] transition-colors"
          >
            {showIconsShowcase ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>

        {showIconsShowcase && (
          <div className="mt-4 pt-4 border-t border-[#0F3D36]/10 space-y-2.5">
            <p className="text-xs font-semibold text-gray-700">
              {isAr ? 'أهم الأيقونات الأكثر استخداماً (اضغط على أي واحدة لنسخ اسمها):' : 'Popular icons (click any to copy name):'}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
              {POPULAR_LUCIDE_ICONS.slice(0, 20).map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleCopyIcon(item.name)}
                  title={`${item.name} (${item.labelAr})`}
                  className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-gray-200/80 hover:border-[#0F3D36] hover:bg-[#0F3D36]/5 transition-all text-gray-700 group"
                >
                  <DynamicLucideIcon name={item.name} size={20} className="text-[#0F3D36] group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] mt-1 font-mono text-gray-600 truncate max-w-full">{item.name}</span>
                  {copiedIcon === item.name ? (
                    <span className="text-[9px] text-green-600 font-bold flex items-center gap-0.5 mt-0.5"><Check size={10} /> تم</span>
                  ) : (
                    <span className="text-[9px] text-gray-400 mt-0.5">{item.labelAr}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden flex flex-col min-h-[600px] w-full max-w-full min-w-0 shadow-sm">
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
