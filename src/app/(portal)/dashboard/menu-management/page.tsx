'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { CATEGORIES, MenuItem } from '@/data/menuData';
import { apiFetchJson, fetchPaginatedProducts, uploadMenuImage } from '@/services/pos.service';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useToast } from '@/context/ToastContext';

import MenuFilterAndSearch from './components/MenuFilterAndSearch';
import MenuCard from './components/MenuCard';
import MenuFormModal from './components/MenuFormModal';
import DeleteMenuModal from './components/DeleteMenuModal';

const PAGE_LIMIT = 12;

function MenuManagementContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const toast = useToast();

  const initialPage = Math.max(1, Number(searchParams.get('page')) || 1);
  const initialCategory = searchParams.get('category') || 'Semua';
  const initialSearch = searchParams.get('search') || '';

  const [menuList, setMenuList] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Espresso Based',
    price: '',
    description: '',
    image: '',
  });

  const debouncedSearch = useDebouncedValue(searchQuery, 350);

  const syncUrlParams = useCallback(
    (nextPage: number, nextCat: string, nextSearch: string) => {
      const sp = new URLSearchParams();
      if (nextPage > 1) sp.set('page', String(nextPage));
      if (nextCat && nextCat !== 'Semua') sp.set('category', nextCat);
      if (nextSearch.trim()) sp.set('search', nextSearch.trim());
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const loadMenuList = useCallback(
    async (pageToLoad = currentPage, cat = selectedCategory, q = debouncedSearch) => {
      setIsLoading(true);
      try {
        const result = await fetchPaginatedProducts({
          page: pageToLoad,
          limit: PAGE_LIMIT,
          category: cat,
          search: q,
        });
        if (result.success && Array.isArray(result.data)) {
          setMenuList(result.data);
          setTotalPages(result.meta?.totalPages || 1);
          setTotalItems(result.meta?.total ?? result.data.length);
          if (result.meta?.categoryCounts) {
            setCategoryCounts(result.meta.categoryCounts);
          }
        }
      } catch (err) {
        console.error('Gagal memuat produk dari server:', err);
        toast.error('Gagal memuat daftar menu dari database.');
      } finally {
        setIsLoading(false);
      }
    },
    [currentPage, selectedCategory, debouncedSearch, toast]
  );

  useEffect(() => {
    syncUrlParams(currentPage, selectedCategory, debouncedSearch);
    const timer = setTimeout(() => {
      void loadMenuList(currentPage, selectedCategory, debouncedSearch);
    }, 0);
    return () => clearTimeout(timer);
  }, [currentPage, selectedCategory, debouncedSearch, syncUrlParams, loadMenuList]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setCurrentPage(1);
  };

  const handleToggleStatus = async (id: string) => {
    setMenuList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isAvailable: !item.isAvailable } : item
      )
    );

    const res = await apiFetchJson<{ isAvailable: boolean }>(`/products/${id}/toggle`, {
      method: 'PATCH',
    });
    if (!res.success) {
      toast.error(res.message || 'Gagal memperbarui status menu.');
      void loadMenuList();
    } else {
      toast.success('Status ketersediaan menu diperbarui.');
    }
  };

  const handleQuickUploadPhoto = async (item: MenuItem, file: File) => {
    if (item.category.trim().toLowerCase() === 'shopeefood') {
      toast.info('Kategori ShopeeFood khusus POS dan tidak menggunakan foto menu mobile.');
      return;
    }

    try {
      const uploadRes = await uploadMenuImage(file);
      if (!uploadRes.success || !uploadRes.data?.url) {
        toast.error(uploadRes.message || 'Gagal mengunggah foto menu.');
        return;
      }

      const imageUrl = uploadRes.data.url;
      const updateRes = await apiFetchJson(`/products/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ image: imageUrl }),
      });

      if (!updateRes.success) {
        toast.error(updateRes.message || 'Foto terunggah tetapi gagal disimpan ke data menu.');
        return;
      }

      setMenuList((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, image: imageUrl } : m))
      );
      toast.success(`Foto "${item.name}" diperbarui untuk Web POS & Mobile App!`);
    } catch {
      toast.error('Terjadi kesalahan saat mengunggah foto menu.');
    }
  };

  const handleRemovePhoto = async (item: MenuItem) => {
    try {
      const updateRes = await apiFetchJson(`/products/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ image: '' }),
      });
      if (!updateRes.success) {
        toast.error(updateRes.message || 'Gagal menghapus foto menu.');
        return;
      }
      setMenuList((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, image: '' } : m))
      );
      toast.info(`Foto "${item.name}" dihapus.`);
    } catch {
      toast.error('Gagal menghubungi server saat menghapus foto menu.');
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      category: 'Espresso Based',
      price: '',
      description: '',
      image: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      price: item.price.toString(),
      description: item.description || '',
      image: item.image || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    if (!trimmedName || !/^[a-zA-Z\s]+$/.test(trimmedName)) {
      toast.error('Nama menu hanya boleh berupa huruf alfabet (tidak boleh angka atau simbol).');
      return;
    }

    const numericPrice = Number(formData.price);
    if (!formData.price || isNaN(numericPrice) || numericPrice <= 0) {
      toast.error('Harga menu harus berupa angka yang valid dan lebih dari 0.');
      return;
    }

    const isShopeeFood = formData.category.trim().toLowerCase() === 'shopeefood';
    const bodyPayload = {
      name: trimmedName,
      category: formData.category,
      price: numericPrice,
      description: formData.description,
      image: isShopeeFood ? '' : formData.image,
      ...(editingItem ? { isAvailable: editingItem.isAvailable } : {}),
    };

    const res = editingItem
      ? await apiFetchJson(`/products/${editingItem.id}`, {
          method: 'PUT',
          body: JSON.stringify(bodyPayload),
        })
      : await apiFetchJson('/products', {
          method: 'POST',
          body: JSON.stringify(bodyPayload),
        });

    if (res.success) {
      toast.success(editingItem ? 'Menu berhasil diperbarui!' : 'Menu baru berhasil ditambahkan!');
      setIsModalOpen(false);
      void loadMenuList();
    } else {
      toast.error(res.message || 'Gagal menyimpan menu ke server.');
    }
  };

  const confirmDeleteMenu = async () => {
    if (!deleteId) return;

    const res = await apiFetchJson(`/products/${deleteId}`, {
      method: 'DELETE',
    });

    if (res.success) {
      toast.success('Menu berhasil dihapus.');
      void loadMenuList();
    } else {
      toast.error(res.message || 'Gagal menghapus produk dari server.');
    }
    setDeleteId(null);
  };

  const dynamicCategories = Array.from(
    new Set(['Semua', ...CATEGORIES.filter((c) => c !== 'Semua'), ...Object.keys(categoryCounts)])
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="p-4 md:p-6 pl-14 md:pl-16 bg-white border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-20 shadow-xs">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Manajemen Menu</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Kelola katalog produk, upload foto tiap menu reguler untuk Mobile App (kategori ShopeeFood khusus POS tanpa foto), harga, dan status <span className="font-semibold text-orange-600">Sold Out</span>.
            </p>
          </div>
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer w-fit"
          >
            <span>+</span> Tambah Menu Baru
          </button>
        </header>

        <main className="p-6 md:p-8 space-y-6">
          <MenuFilterAndSearch
            categories={dynamicCategories}
            selectedCategory={selectedCategory}
            setSelectedCategory={handleCategoryChange}
            categoryCounts={categoryCounts}
            searchQuery={searchQuery}
            setSearchQuery={handleSearchChange}
          />

          {isLoading ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-sm text-gray-500">Memuat katalog menu dari database...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {menuList.map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  onToggleStatus={handleToggleStatus}
                  onOpenEditModal={handleOpenEditModal}
                  onDeleteRequest={(id) => setDeleteId(id)}
                  onQuickUploadPhoto={handleQuickUploadPhoto}
                  onRemovePhoto={handleRemovePhoto}
                />
              ))}
            </div>
          )}

          {!isLoading && menuList.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-sm text-gray-500">Tidak ada menu yang ditemukan.</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200 text-xs text-gray-600">
              <span>
                Halaman <strong>{currentPage}</strong> dari <strong>{totalPages}</strong> (Total {totalItems} menu)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1 || isLoading}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-2 bg-white border border-gray-200 rounded-xl font-semibold hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages || isLoading}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-2 bg-white border border-gray-200 rounded-xl font-semibold hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <MenuFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingItem={editingItem}
        formData={formData}
        setFormData={setFormData}
        categories={dynamicCategories}
        handleSaveMenu={handleSaveMenu}
      />

      {deleteId && (
        <DeleteMenuModal
          onClose={() => setDeleteId(null)}
          onConfirm={confirmDeleteMenu}
        />
      )}
    </div>
  );
}

export default function MenuManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center text-xs text-gray-500">
          Memuat manajemen menu...
        </div>
      }
    >
      <MenuManagementContent />
    </Suspense>
  );
}
