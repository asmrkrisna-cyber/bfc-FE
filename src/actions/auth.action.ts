'use server';

import { cookies } from 'next/headers';
import { loginSchema } from '@/schemas/auth.schema';
import { API_BASE_URL } from '@/utils/api';

export interface LoginData {
  user: { id: number; username: string; role: string };
}

export interface ActionResponse<T = unknown> {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data?: T;
}

export type AuthActionResponse = ActionResponse<LoginData>;

// Server Action login: validasi form pakai Zod, verifikasi ke backend, lalu simpan JWT di httpOnly cookie
export async function loginAction(
  _prevState: AuthActionResponse | null,
  formData: FormData
): Promise<AuthActionResponse> {
  const rawData = {
    username: formData.get('username'),
    password: formData.get('password'),
  };

  const parsed = loginSchema.safeParse(rawData);

  if (!parsed.success) {
    return {
      success: false,
      message: 'Validasi gagal. Silakan periksa kolom input Anda.',
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(parsed.data),
      cache: 'no-store',
    });

    const data = await res.json();

    if (!res.ok || !data.token) {
      return {
        success: false,
        message: data.message || 'Email atau password salah!',
      };
    }

    // Simpan JWT HANYA pada HTTP-only Cookie agar bebas akses JavaScript client (mitigasi XSS)
    const cookieStore = await cookies();
    cookieStore.set('token', data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24, // 1 hari
    });

    return {
      success: true,
      message: 'Login berhasil!',
      data: {
        user: {
          id: Number(data.user?.id),
          username: String(data.user?.username || parsed.data.username),
          role: String(data.user?.role || 'admin'),
        },
      },
    };
  } catch (error) {
    console.error('Error saat loginAction:', error);
    return {
      success: false,
      message: 'Gagal terhubung ke server backend. Pastikan backend aktif.',
    };
  }
}

export async function logoutAction(): Promise<{ success: boolean }> {
  const cookieStore = await cookies();
  cookieStore.delete('token');
  return { success: true };
}
