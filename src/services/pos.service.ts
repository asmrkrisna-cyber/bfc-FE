import { API_BASE_URL } from '@/utils/api';
import { ApiResponse, MenuItem, UploadResult } from '@/types/api';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

export async function apiFetchJson<T>(
  path: string,
  init: RequestInit = {}
): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...init.headers,
    },
  });

  if (res.status === 401) {
    return { success: false, message: 'Sesi berakhir. Silakan login kembali.' };
  }

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    return {
      success: false,
      message: payload?.message || `Permintaan gagal (HTTP ${res.status}).`,
      errors: payload?.errors,
    };
  }

  if (payload && typeof payload === 'object' && 'success' in payload) {
    return payload as ApiResponse<T>;
  }

  return {
    success: true,
    data: payload as T,
  };
}

// Ambil produk terpaginasi dengan cache 'no-store' agar perubahan harga & sold out langsung sinkron
export async function fetchPaginatedProducts(params: {
  page: number;
  limit: number;
  category?: string;
  search?: string;
}): Promise<ApiResponse<MenuItem[]>> {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
  if (params.category && params.category !== 'Semua') {
    searchParams.set('category', params.category);
  }
  if (params.search && params.search.trim() !== '') {
    searchParams.set('search', params.search.trim());
  }

  return apiFetchJson<MenuItem[]>(`/products?${searchParams.toString()}`, {
    cache: 'no-store',
  });
}

// Validasi MIME/ukuran (maks 2 MB) di browser lalu kirim multipart/form-data ke endpoint /upload
export async function uploadMenuImage(file: File): Promise<ApiResponse<UploadResult>> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      success: false,
      message: 'Format gambar harus JPG, PNG, atau WebP.',
    };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      success: false,
      message: 'Ukuran gambar maksimal 2 MB.',
    };
  }

  const formData = new FormData();
  formData.append('image', file);

  return apiFetchJson<UploadResult>('/upload', {
    method: 'POST',
    body: formData,
  });
}
