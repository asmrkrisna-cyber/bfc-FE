'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { KitchenOrder } from '@/data/trackingData';
import { API_BASE_URL } from '@/utils/api';

/**
 * Custom hook polling antrean dapur real-time dengan AbortController, cache 'no-store', dan pembersihan timer.
 */
export function useKitchenPolling(pollIntervalMs = 5000) {
  // State list antrean, status loading, & error agar UI otomatis re-render saat data berubah
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  const loadKitchenOrders = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      // Pakai cache 'no-store' + AbortController supaya data tracking selalu fresh dan request lama batal otomatis
      const res = await fetch(`${API_BASE_URL}/kitchen-orders`, {
        signal: controller.signal,
        cache: 'no-store',
      });

      if (!res.ok) {
        let serverMsg = `Gagal memuat pesanan dapur (HTTP ${res.status}).`;
        try {
          const errJson = await res.json();
          if (errJson?.message) serverMsg = String(errJson.message);
        } catch {
          // Abaikan bila body bukan JSON
        }
        if (isMountedRef.current) {
          setConnectionError(serverMsg);
          setIsLoading(false);
        }
        return;
      }

      const data = await res.json();
      if (isMountedRef.current) {
        const rawList = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : null;
        if (rawList) {
          // Live Tracking hanya menampilkan pesanan yang berasal dari Aplikasi Mobile
          const mobileOnlyOrders = rawList.filter(
            (o: KitchenOrder) =>
              o.isLiveApp === true ||
              String(o.source || '').trim().toLowerCase() === 'app breakfree'
          );
          setOrders(mobileOnlyOrders);
        }
        setConnectionError(null);
        setIsLoading(false);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      if (isMountedRef.current) {
        setConnectionError(
          'Tidak dapat terhubung ke server backend. Memeriksa ulang otomatis setiap 5 detik...'
        );
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    // Jalankan polling tiap 5 detik dan bersihkan interval/timer saat komponen unmount agar bebas memory leak
    isMountedRef.current = true;
    const initialTimer = setTimeout(() => {
      void loadKitchenOrders();
    }, 0);
    const interval = setInterval(() => {
      void loadKitchenOrders();
    }, pollIntervalMs);

    return () => {
      isMountedRef.current = false;
      clearTimeout(initialTimer);
      clearInterval(interval);
      abortControllerRef.current?.abort();
    };
  }, [loadKitchenOrders, pollIntervalMs]);

  return {
    orders,
    setOrders,
    isLoading,
    connectionError,
    refreshKitchenOrders: loadKitchenOrders,
  };
}
