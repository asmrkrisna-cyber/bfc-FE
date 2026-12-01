'use client';

import { useState, useEffect, useRef } from 'react';
import { FilterIcon, ChevronDownIcon, CheckIcon, CloseIcon } from '@/components/Icons';

type FilterVariant = 'pos' | 'dashboard';

interface ThemeTokens {
  triggerIdle: string;
  triggerActive: string;
  badgeIdle: string;
  badgeActive: string;
  panel: string;
  headerBorder: string;
  resetText: string;
  itemActive: string;
  itemIdle: string;
  itemCountActive: string;
  itemCountIdle: string;
}

const THEME_CONFIG: Record<FilterVariant, ThemeTokens> = {
  pos: {
    triggerIdle: 'bg-white border-[#EBE6DF] text-[#2C221E] hover:bg-[#FAF7F2] hover:border-[#D7CEC7]',
    triggerActive: 'bg-[#2C221E] border-[#2C221E] text-white hover:bg-[#3F312B]',
    badgeIdle: 'bg-[#F5F2EC] text-[#7B6E65]',
    badgeActive: 'bg-white/20 text-white',
    panel: 'bg-white border-[#EBE6DF]',
    headerBorder: 'border-[#EBE6DF]',
    resetText: 'text-[#6E5545] hover:text-[#2C221E]',
    itemActive: 'bg-[#2C221E] text-white shadow-xs',
    itemIdle: 'text-[#2C221E] hover:bg-[#FAF7F2] border border-transparent hover:border-[#EBE6DF]',
    itemCountActive: 'bg-white/20 text-white',
    itemCountIdle: 'bg-[#F5F2EC] text-[#7B6E65]',
  },
  dashboard: {
    triggerIdle: 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300',
    triggerActive: 'bg-gray-900 border-gray-900 text-white hover:bg-gray-800',
    badgeIdle: 'bg-gray-100 text-gray-600',
    badgeActive: 'bg-white/20 text-white',
    panel: 'bg-white border-gray-200',
    headerBorder: 'border-gray-100',
    resetText: 'text-gray-600 hover:text-gray-900',
    itemActive: 'bg-gray-900 text-white shadow-xs',
    itemIdle: 'text-gray-700 hover:bg-gray-50 border border-transparent hover:border-gray-200',
    itemCountActive: 'bg-white/20 text-white',
    itemCountIdle: 'bg-gray-100 text-gray-500',
  },
};

interface CategoryFilterDropdownProps {
  categories: string[];
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  categoryCounts?: Record<string, number>;
  variant?: FilterVariant;
  align?: 'left' | 'right';
}

/**
 * Compact vector-icon category filter button + popover menu replacing long multi-row pill lists.
 */
export default function CategoryFilterDropdown({
  categories,
  selectedCategory,
  setSelectedCategory,
  categoryCounts,
  variant = 'pos',
  align = 'left',
}: CategoryFilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const tokens = THEME_CONFIG[variant];
  const isFiltered = selectedCategory !== 'Semua';
  const selectedCount = categoryCounts?.[selectedCategory];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (category: string) => {
    setSelectedCategory(category);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Filter kategori menu"
        className={`h-10 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all shadow-xs cursor-pointer select-none whitespace-nowrap ${
          isFiltered ? tokens.triggerActive : tokens.triggerIdle
        }`}
      >
        <FilterIcon className="w-4 h-4 shrink-0" />
        <span className="max-w-32 truncate">{selectedCategory}</span>
        {selectedCount !== undefined && (
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none ${
              isFiltered ? tokens.badgeActive : tokens.badgeIdle
            }`}
          >
            {selectedCount}
          </span>
        )}
        <ChevronDownIcon
          className={`w-3.5 h-3.5 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isFiltered && (
        <button
          type="button"
          onClick={() => handleSelect('Semua')}
          title="Reset filter ke Semua"
          aria-label="Reset filter kategori"
          className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${tokens.triggerIdle}`}
        >
          <CloseIcon className="w-3.5 h-3.5" />
        </button>
      )}

      {isOpen && (
        <div
          role="listbox"
          aria-label="Daftar kategori menu"
          className={`absolute top-full mt-2 w-72 sm:w-80 rounded-2xl border shadow-xl z-40 overflow-hidden ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${tokens.panel}`}
        >
          <div className={`px-3.5 py-2.5 border-b flex items-center justify-between ${tokens.headerBorder}`}>
            <div className="flex items-center gap-1.5">
              <FilterIcon className="w-3.5 h-3.5 opacity-70" />
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
                Filter Kategori ({categories.length})
              </span>
            </div>
            {isFiltered && (
              <button
                type="button"
                onClick={() => handleSelect('Semua')}
                className={`text-[11px] font-bold cursor-pointer ${tokens.resetText}`}
              >
                Reset
              </button>
            )}
          </div>

          <div className="p-2 max-h-72 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = categoryCounts?.[cat];

              return (
                <button
                  key={cat}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(cat)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer text-left ${
                    isSelected ? tokens.itemActive : tokens.itemIdle
                  }`}
                >
                  <span className="truncate" title={cat}>
                    {cat}
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {count !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none ${
                          isSelected ? tokens.itemCountActive : tokens.itemCountIdle
                        }`}
                      >
                        {count}
                      </span>
                    )}
                    {isSelected && <CheckIcon className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
