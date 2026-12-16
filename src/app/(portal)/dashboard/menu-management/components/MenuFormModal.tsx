'use client';

import { Dispatch, SetStateAction, useState } from 'react';
import Image from 'next/image';
import { CloseIcon, SpinnerIcon } from '@/components/Icons';
import { MenuItem } from '@/data/menuData';
import { uploadMenuImage } from '@/services/pos.service';
import { useToast } from '@/context/ToastContext';

interface MenuFormData {
  name: string;
  category: string;
  price: string;
  description: string;
  image: string;
}

interface MenuFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: MenuItem | null;
  formData: MenuFormData;
  setFormData: Dispatch<SetStateAction<MenuFormData>>;
  categories: string[];
  handleSaveMenu: (e: React.FormEvent) => void;
}

export default function MenuFormModal({
  isOpen,
  onClose,
  editingItem,
  formData,
  setFormData,
  categories,
  handleSaveMenu,
}: MenuFormModalProps) {
  const toast = useToast();
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  // Upload file gambar menu ke Cloud Storage backend lalu simpan URL publiknya ke state formData.image
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadMenuImage(file);
      if (!result.success || !result.data?.url) {
        toast.error(result.message || 'Gagal mengunggah gambar menu.');
        return;
      }
      setFormData((prev) => ({ ...prev, image: result.data!.url }));
      toast.success('Gambar menu berhasil diunggah!');
    } catch {
      toast.error('Terjadi kesalahan jaringan saat mengunggah gambar.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const isShopeeFood = formData.category.trim().toLowerCase() === 'shopeefood';
  const hasValidPreview =
    !isShopeeFood &&
    Boolean(formData.image) &&
    (formData.image.startsWith('/') || formData.image.startsWith('http'));

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-gray-200 w-full max-w-md rounded-2xl p-6 shadow-xl space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
          <h2 className="text-base font-bold text-gray-900">
            {editingItem ? 'Edit Menu' : 'Tambah Menu Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer transition-colors"
            aria-label="Tutup"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSaveMenu} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase">Nama Menu</label>
            <input
              type="text"
              required
              placeholder="Contoh: Matcha Latte"
              value={formData.name}
              onChange={(e) => {
                const textOnly = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                setFormData({ ...formData, name: textOnly });
              }}
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:border-gray-900 rounded-xl text-xs text-gray-900 outline-none"
            />
            <p className="text-[10px] text-gray-400">Hanya huruf alfabet (tanpa angka)</p>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase">Kategori</label>
            <select
              value={formData.category}
              onChange={(e) => {
                const nextCategory = e.target.value;
                setFormData({
                  ...formData,
                  category: nextCategory,
                  ...(nextCategory.trim().toLowerCase() === 'shopeefood'
                    ? { image: '' }
                    : {}),
                });
              }}
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:border-gray-900 rounded-xl text-xs text-gray-900 outline-none"
            >
              {categories
                .filter((c) => c !== 'Semua')
                .map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase">Harga (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              required
              placeholder="Contoh: 20000"
              value={formData.price}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/\D/g, '');
                setFormData({ ...formData, price: digitsOnly });
              }}
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:border-gray-900 rounded-xl text-xs text-gray-900 outline-none"
            />
            <p className="text-[10px] text-gray-400">Hanya angka (tanpa titik atau koma)</p>
          </div>

          {isShopeeFood ? (
            <div className="px-3.5 py-2.5 bg-orange-50 border border-orange-200 rounded-xl text-[11px] text-orange-800">
              Kategori <span className="font-bold">ShopeeFood</span> khusus untuk POS dan tidak memakai upload foto mobile.
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 uppercase">
                Foto Menu (JPG/PNG/WebP, Maks 2 MB)
              </label>
              <div className="flex items-center gap-3">
                {hasValidPreview && (
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-gray-200 shrink-0 bg-gray-50">
                    <Image
                      src={formData.image}
                      alt={formData.name || 'Preview menu'}
                      width={64}
                      height={64}
                      sizes="64px"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 space-y-1.5">
                  <label className="inline-flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors">
                    {isUploading ? (
                      <>
                        <SpinnerIcon className="w-3.5 h-3.5 text-gray-700" />
                        <span>Mengunggah...</span>
                      </>
                    ) : (
                      <span>Pilih Gambar (Upload)</span>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isUploading}
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                  {formData.image && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, image: '' })}
                      className="ml-2 text-[11px] text-red-600 hover:underline cursor-pointer"
                    >
                      Hapus Foto
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase">Deskripsi</label>
            <textarea
              rows={2}
              placeholder="Deskripsi singkat produk..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:border-gray-900 rounded-xl text-xs text-gray-900 outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="px-4 py-2 bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm"
            >
              {editingItem ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
