import React, { useState, useMemo } from 'react';
import * as LucideIcons from 'lucide-react';
import { Search, Check, Sparkles } from 'lucide-react';
import DynamicLucideIcon from './DynamicLucideIcon';

// Curated list of top icons relevant for Academy, Education, Quran, Values, and Achievements
export const POPULAR_LUCIDE_ICONS: Array<{ name: string; labelAr: string }> = [
  // Education & Books
  { name: 'BookOpen', labelAr: 'كتاب مفتوح' },
  { name: 'Book', labelAr: 'كتاب' },
  { name: 'GraduationCap', labelAr: 'تخرج' },
  { name: 'ScrollText', labelAr: 'مخطوطة' },
  { name: 'BookMarked', labelAr: 'علامة مرجعية' },
  { name: 'Library', labelAr: 'مكتبة' },
  { name: 'Bookmark', labelAr: 'فاصل قراءة' },
  { name: 'Pencil', labelAr: 'قلم' },
  { name: 'FileText', labelAr: 'وثيقة' },

  // Awards & Excellence
  { name: 'Award', labelAr: 'وسام' },
  { name: 'Star', labelAr: 'نجمة' },
  { name: 'Trophy', labelAr: 'كأس' },
  { name: 'Medal', labelAr: 'ميدالية' },
  { name: 'Crown', labelAr: 'تاج' },
  { name: 'Sparkles', labelAr: 'تميز' },
  { name: 'CheckCircle2', labelAr: 'تحقق' },
  { name: 'CheckCheck', labelAr: 'اكتمال' },

  // People & Values
  { name: 'Heart', labelAr: 'قلب / محبة' },
  { name: 'Users', labelAr: 'مجموعة' },
  { name: 'UserCheck', labelAr: 'معلم معتمد' },
  { name: 'Smile', labelAr: 'إيجابية' },
  { name: 'Handshake', labelAr: 'تعاون' },
  { name: 'MessageSquare', labelAr: 'تواصل' },
  { name: 'Globe', labelAr: 'عالمي' },

  // Growth, Journey & Motivation
  { name: 'Rocket', labelAr: 'انطلاقة' },
  { name: 'Flag', labelAr: 'هدف / راية' },
  { name: 'Target', labelAr: 'تركيز' },
  { name: 'Compass', labelAr: 'توجيه' },
  { name: 'TrendingUp', labelAr: 'تطور' },
  { name: 'Zap', labelAr: 'سرعة وكفاءة' },
  { name: 'Flame', labelAr: 'شغف' },
  { name: 'Lightbulb', labelAr: 'فكرة / إلهام' },
  { name: 'Brain', labelAr: 'ذكاء وحفظ' },

  // Methodology & Tools
  { name: 'Shield', labelAr: 'أمان وموثوقية' },
  { name: 'Clock', labelAr: 'مرونة الوقت' },
  { name: 'Calendar', labelAr: 'جدولة' },
  { name: 'Video', labelAr: 'جلسات مباشرة' },
  { name: 'Headphones', labelAr: 'استماع وتجويد' },
  { name: 'Mic', labelAr: 'تلاوة صوتية' },
  { name: 'Laptop', labelAr: 'تعلم عن بعد' },
  { name: 'Layers', labelAr: 'مستويات' },
  { name: 'Sun', labelAr: 'إشراق' },
  { name: 'Moon', labelAr: 'سكينة' },
  { name: 'Gem', labelAr: 'إتقان' },
];

interface LucideIconPickerProps {
  value?: string;
  onChange: (iconName: string) => void;
  label?: string;
  error?: string;
  className?: string;
}

export const LucideIconPicker: React.FC<LucideIconPickerProps> = ({
  value = '',
  onChange,
  label = 'اختر الأيقونة (Lucide Icon)',
  error,
  className = '',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const filteredIcons = useMemo(() => {
    if (!searchTerm.trim()) return POPULAR_LUCIDE_ICONS;
    const term = searchTerm.toLowerCase().trim();
    return POPULAR_LUCIDE_ICONS.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.labelAr.toLowerCase().includes(term)
    );
  }, [searchTerm]);

  const handleSelect = (iconName: string) => {
    onChange(iconName);
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      {/* Label and Selected Icon Info */}
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-gray-700">
          {label}
        </label>
        {value && (
          <div className="flex items-center gap-1.5 bg-[#0F3D36]/10 text-[#0F3D36] px-2.5 py-1 rounded-full text-xs font-semibold">
            <DynamicLucideIcon name={value} size={14} />
            <span>{value}</span>
            <Check size={12} className="text-[#C8A97E]" />
          </div>
        )}
      </div>

      {/* Direct Input + Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="اكتب اسم الأيقونة (مثال: BookOpen, Star)"
            dir="ltr"
            className="w-full pl-9 pr-3.5 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0F3D36] focus:border-[#0F3D36] outline-none text-xs font-mono bg-white"
          />
          <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400">
            <DynamicLucideIcon name={value || 'HelpCircle'} size={16} />
          </div>
        </div>

        <div className="relative w-36 sm:w-44">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (!isExpanded) setIsExpanded(true);
            }}
            placeholder="بحث..."
            className="w-full pl-7 pr-2.5 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:bg-white focus:ring-1 focus:ring-[#0F3D36] outline-none"
          />
          <Search size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      {/* Quick Select Icons Grid with Header Notification */}
      <div className="bg-gray-50/90 border border-gray-200/80 rounded-2xl p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-gray-500 font-medium px-1">
          <span className="flex items-center gap-1 text-[#0F3D36] font-bold">
            <Sparkles size={12} className="text-[#C8A97E]" />
            اضغط على أي أيقونة لاختيارها مباشرة:
          </span>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[#0F3D36] hover:underline font-bold"
          >
            {isExpanded ? 'عرض أقل' : 'عرض الكل'}
          </button>
        </div>

        <div
          className={`grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5 transition-all overflow-y-auto ${
            isExpanded ? 'max-h-56' : 'max-h-24'
          } p-1`}
        >
          {filteredIcons.map((item) => {
            const isSelected = value?.trim().toLowerCase() === item.name.toLowerCase();
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => handleSelect(item.name)}
                title={`${item.name} (${item.labelAr})`}
                className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
                  isSelected
                    ? 'bg-[#0F3D36] text-white shadow-md scale-105 ring-2 ring-[#C8A97E]'
                    : 'bg-white text-gray-700 hover:bg-[#0F3D36]/10 hover:text-[#0F3D36] border border-gray-200/60'
                }`}
              >
                <DynamicLucideIcon name={item.name} size={18} />
                <span
                  className={`text-[9px] mt-1 truncate max-w-full font-sans ${
                    isSelected ? 'text-white' : 'text-gray-500'
                  }`}
                >
                  {item.labelAr}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default LucideIconPicker;
