'use client';
import { useState } from 'react';
import Image from 'next/image';
import { MenuItem } from '@/data/menuData';
import { SpinnerIcon } from '@/components/Icons';

interface MenuCardProps {
  item: MenuItem;
  onToggleStatus: (id: string) => void;
  onOpenEditModal: (item: MenuItem) => void;
  onDeleteRequest: (id: string) => void;
  onQuickUploadPhoto: (item: MenuItem, file: File) => Promise<void>;
  onRemovePhoto: (item: MenuItem) => Promise<void>;
}

export default function MenuCard({
  item,
  onToggleStatus,
  onOpenEditModal,
  onDeleteRequest,
  onQuickUploadPhoto,
  onRemovePhoto,
}: MenuCardProps) {
  const [isUploading, setIsUploading] = useState(false);

  const isShopeeFood = item.category.trim().toLowerCase() === 'shopeefood';
  const hasValidImage =
    !isShopeeFood &&
    Boolean(item.image) &&
    (item.image!.startsWith('/') || item.image!.startsWith('http'));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isUploading) return;

    setIsUploading(true);
    try {
      await onQuickUploadPhoto(item, file);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClearPhoto = async () => {
    if (isUploading) return;
    setIsUploading(true);
    try {
      await onRemovePhoto(item);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div
      className={`bg-white border rounded-2xl p-5 flex flex-col justify-between transition-all shadow-sm space-y-4 ${
        item.isAvailable ? 'border-gray-200' : 'border-red-200 bg-red-50/30'
      }`}
    >
      <div>
        {/* Area Foto Menu (Khusus menu reguler/mobile; kategori ShopeeFood tidak pakai upload foto) */}
        {isShopeeFood ? (
          <div className="w-full rounded-xl mb-3 px-3 py-2.5 bg-orange-50/70 border border-orange-100 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-orange-700">
              Channel ShopeeFood · POS Only
            </span>
            <span className="text-[10px] text-orange-600/90 font-medium">
              Tanpa foto mobile
            </span>
          </div>
        ) : (
          <div className="relative w-full h-36 rounded-xl overflow-hidden mb-3 bg-gray-50 border border-gray-200 group">
            {hasValidImage ? (
              <>
                <Image
                  src={item.image!}
                  alt={item.name}
                  width={320}
                  height={180}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <label className="px-2.5 py-1.5 bg-white text-gray-900 rounded-lg text-[11px] font-bold cursor-pointer hover:bg-gray-100 shadow-xs">
                    {isUploading ? 'Mengunggah...' : 'Ganti Foto'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isUploading}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={handleClearPhoto}
                    className="px-2.5 py-1.5 bg-red-600 text-white rounded-lg text-[11px] font-bold cursor-pointer hover:bg-red-700 shadow-xs"
                  >
                    Hapus
                  </button>
                </div>
              </>
            ) : (
              <label className="w-full h-full flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-gray-100 transition-colors p-3 text-center">
                {isUploading ? (
                  <>
                    <SpinnerIcon className="w-5 h-5 text-gray-700" />
                    <span className="text-[11px] font-semibold text-gray-700">
                      Mengunggah foto...
                    </span>
                  </>
                ) : (
                  <>
                    <svg
                      className="w-6 h-6 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.6}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"
                      />
                    </svg>
                    <span className="text-[11px] font-bold text-gray-600">
                      Upload Foto Menu
                    </span>
                    <span className="text-[10px] text-gray-400">
                      JPG/PNG/WebP · Sinkron ke Mobile
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={isUploading}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
            {isUploading && hasValidImage && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center gap-2 text-white text-xs font-semibold">
                <SpinnerIcon className="w-4 h-4 text-white" />
                <span>Menyimpan...</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded uppercase">
              {item.category}
            </span>
            <h3 className="text-base font-bold text-gray-900 mt-1.5">{item.name}</h3>
          </div>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
              item.isAvailable
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                : 'bg-red-50 text-red-600 border border-red-200'
            }`}
          >
            {item.isAvailable ? 'Tersedia' : 'Sold Out'}
          </span>
        </div>
        <p className="text-xs text-gray-500 line-clamp-2 mt-1">
          {item.description || 'Tidak ada deskripsi.'}
        </p>
        <p className="text-sm font-bold text-gray-900 mt-3">
          Rp {item.price.toLocaleString('id-ID')}
        </p>
      </div>

      <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 flex-wrap">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={item.isAvailable}
            onChange={() => onToggleStatus(item.id)}
            className="sr-only peer"
          />
          <div className="w-8 h-4 bg-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-600 relative"></div>
          <span className="text-[11px] font-medium text-gray-600">
            {item.isAvailable ? 'Aktif' : 'Habis'}
          </span>
        </label>
        <div className="flex items-center gap-1">
          {!isShopeeFood && (
            <label
              className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                isUploading
                  ? 'bg-amber-100 text-amber-800 cursor-wait'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800'
              }`}
            >
              {isUploading ? 'Upload...' : hasValidImage ? 'Ganti Foto' : 'Upload Foto'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isUploading}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
          <button
            onClick={() => onOpenEditModal(item)}
            className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium cursor-pointer"
          >
            Edit
          </button>
          <button
            onClick={() => onDeleteRequest(item.id)}
            className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-medium cursor-pointer"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
