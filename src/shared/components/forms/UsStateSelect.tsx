import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search, X, Check, MapPin } from 'lucide-react';
import { US_STATES, type USState } from '@/shared/constants/usStates';

interface UsStateSelectProps {
  value: string;
  onChange: (value: string) => void;
  isAr?: boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

export const UsStateSelect: React.FC<UsStateSelectProps> = ({
  value,
  onChange,
  isAr = true,
  error,
  disabled = false,
  className = '',
  placeholder,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  // Selected state object
  const selectedState = useMemo(() => {
    return US_STATES.find(
      (s) => s.code === value || s.nameEn.toLowerCase() === value.toLowerCase() || s.nameAr === value
    );
  }, [value]);

  // Filtered states based on search query
  const filteredStates = useMemo(() => {
    if (!searchQuery.trim()) return US_STATES;
    const query = searchQuery.toLowerCase().trim();
    return US_STATES.filter(
      (s) =>
        s.nameEn.toLowerCase().includes(query) ||
        s.nameAr.includes(query) ||
        s.code.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const defaultPlaceholder = isAr ? 'اختر الولاية...' : 'Select US State...';

  const handleSelect = (state: USState) => {
    // Store value as English name (or formatted e.g. "California (CA)")
    onChange(state.nameEn);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between border rounded-xl ps-10 pe-3 py-3 text-sm transition-all text-start relative bg-gray-50/50 hover:bg-white focus:outline-none ${
          isOpen
            ? 'border-[#0F3D36] ring-2 ring-[#0F3D36]/20 bg-white'
            : error
            ? 'border-red-400 bg-red-50/30'
            : 'border-gray-200'
        } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <MapPin size={18} className="absolute start-3.5 top-3.5 text-gray-400 pointer-events-none" />

        <div className="flex items-center gap-2 overflow-hidden flex-1 me-2">
          {selectedState ? (
            <div className="flex items-center gap-2 truncate">
              <span className="bg-[#0F3D36]/10 text-[#0F3D36] font-bold text-xs px-2 py-0.5 rounded-md border border-[#0F3D36]/20">
                {selectedState.code}
              </span>
              <span className="font-semibold text-gray-900 truncate">
                {isAr ? selectedState.nameAr : selectedState.nameEn}
              </span>
              <span className="text-xs text-gray-400 hidden sm:inline truncate">
                ({isAr ? selectedState.nameEn : selectedState.nameAr})
              </span>
            </div>
          ) : (
            <span className="text-gray-400 truncate">
              {placeholder || defaultPlaceholder}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 text-gray-400">
          {selectedState && !disabled && (
            <div
              role="button"
              tabIndex={0}
              onClick={handleClear}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onChange('');
                }
              }}
              className="p-1 hover:text-red-500 hover:bg-gray-100 rounded-lg transition-colors"
              title={isAr ? 'مسح الاختيار' : 'Clear selection'}
            >
              <X size={15} />
            </div>
          )}
          <ChevronDown
            size={16}
            className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#0F3D36]' : ''}`}
          />
        </div>
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute z-50 mt-1.5 w-full bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="p-2.5 border-b border-gray-100 bg-gray-50/70">
              <div className="relative">
                <Search size={15} className="absolute start-3 top-2.5 text-gray-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAr ? 'ابحث عن ولاية أو الرمز (مثال: CA, Texas)...' : 'Search state or code (e.g. TX, Florida)...'}
                  className="w-full bg-white border border-gray-200 rounded-xl ps-9 pe-8 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/20 focus:border-[#0F3D36] transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute end-2.5 top-2.5 text-gray-400 hover:text-gray-600"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* States List */}
            <div className="max-h-60 overflow-y-auto p-1.5 divide-y divide-gray-50 scrollbar-thin scrollbar-thumb-gray-200">
              {filteredStates.length === 0 ? (
                <div className="py-6 text-center text-xs text-gray-400">
                  {isAr ? 'لم يتم العثور على ولاية مطابقة' : 'No matching states found'}
                </div>
              ) : (
                filteredStates.map((state) => {
                  const isSelected = selectedState?.code === state.code;
                  return (
                    <button
                      key={state.code}
                      type="button"
                      onClick={() => handleSelect(state)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-start transition-all group ${
                        isSelected
                          ? 'bg-[#0F3D36] text-white'
                          : 'hover:bg-[#0F3D36]/5 text-gray-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <span
                          className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md transition-colors ${
                            isSelected
                              ? 'bg-[#C8A97E] text-[#0F3D36]'
                              : 'bg-gray-100 text-gray-600 group-hover:bg-[#0F3D36]/10 group-hover:text-[#0F3D36]'
                          }`}
                        >
                          {state.code}
                        </span>
                        <div className="flex flex-col truncate">
                          <span className="text-sm font-semibold truncate">
                            {isAr ? state.nameAr : state.nameEn}
                          </span>
                          <span
                            className={`text-[11px] truncate ${
                              isSelected ? 'text-white/80' : 'text-gray-400'
                            }`}
                          >
                            {isAr ? state.nameEn : state.nameAr}
                          </span>
                        </div>
                      </div>

                      {isSelected && (
                        <Check size={16} className="text-[#C8A97E] shrink-0 ms-2" />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Dropdown Footer summary */}
            <div className="p-2 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
              <span>{isAr ? `إجمالي الولايات: ${US_STATES.length}` : `Total States: ${US_STATES.length}`}</span>
              <span className="text-[10px] text-gray-400">🇺🇸 USA</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="text-red-500 text-xs mt-1 ms-1">{error}</p>}
    </div>
  );
};

export default UsStateSelect;
