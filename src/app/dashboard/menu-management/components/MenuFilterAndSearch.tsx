'use client';

import { SearchIcon } from '@/components/Icons';
import CategoryFilterDropdown from '@/components/CategoryFilterDropdown';

interface MenuFilterAndSearchProps {
  categories: string[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  categoryCounts?: Record<string, number>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export default function MenuFilterAndSearch({
  categories,
  selectedCategory,
  setSelectedCategory,
  categoryCounts,
  searchQuery,
  setSearchQuery,
}: MenuFilterAndSearchProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
      <div className="flex items-center gap-3">
        <CategoryFilterDropdown
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          categoryCounts={categoryCounts}
          variant="dashboard"
          align="left"
        />
        {categoryCounts && (
          <span className="text-xs text-gray-500 hidden sm:inline">
            Menampilkan {categoryCounts[selectedCategory] ?? 0} menu
          </span>
        )}
      </div>

      <div className="relative w-full sm:w-72">
        <SearchIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-3 pointer-events-none" />
        <input
          type="text"
          placeholder={selectedCategory === 'Semua' ? 'Cari nama menu...' : `Cari di ${selectedCategory}...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-10 pl-10 pr-4 bg-white border border-gray-200 focus:border-gray-900 rounded-xl text-xs text-gray-800 outline-none transition-all shadow-xs"
        />
      </div>
    </div>
  );
}