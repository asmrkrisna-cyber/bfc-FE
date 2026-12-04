'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { API_BASE_URL } from '@/utils/api';
import { Transaction, TransactionItem } from '@/data/riwayatData';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

import TransactionList from './components/TransactionList';
import TransactionDetail from './components/TransactionDetail';
import ReprintModal from './components/ReprintModal';
import VoidModal from './components/VoidModal';

interface RawTransactionItem {
  product_name?: string;
  name?: string;
  quantity?: number;
  qty?: number;
  price?: number;
  note?: string;
  options?: string;
}

interface RawTransaction {
  transaction_id: string;
  customer_name?: string;
  table_number?: string;
  payment_method?: string;
  created_at: string;
  status?: string;
  total?: number;
  subtotal?: number;
  discount_amount?: number;
  tax?: number;
  tax_amount?: number;
  cash_given?: number;
  change_amount?: number;
  void_reason?: string;
  cancel_reason?: string;
  cashier_name?: string;
  shift_id?: number | null;
  order_source?: string;
  order_type?: string;
  voucher_code?: string;
  voucher_discount?: number;
  points_discount?: number;
  items?: RawTransactionItem[];
}

const PAGE_LIMIT = 15;

function RiwayatContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialPage = Math.max(1, Number(searchParams.get('page')) || 1);
  const rawStatus = searchParams.get('status');
  const initialStatus: 'ALL' | 'SUKSES' | 'VOID' =
    rawStatus === 'SUKSES' || rawStatus === 'VOID' ? rawStatus : 'ALL';
  const initialSearch = searchParams.get('search') || '';

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTxId, setSelectedTxId] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'SUKSES' | 'VOID'>(initialStatus);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [counts, setCounts] = useState({ all: 0, sukses: 0, void: 0 });
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showVoidModal, setShowVoidModal] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const debouncedSearch = useDebouncedValue(searchQuery, 350);

  const syncUrlParams = useCallback(
    (nextPage: number, nextStatus: 'ALL' | 'SUKSES' | 'VOID', nextSearch: string) => {
      const sp = new URLSearchParams();
      if (nextPage > 1) sp.set('page', String(nextPage));
      if (nextStatus !== 'ALL') sp.set('status', nextStatus);
      if (nextSearch.trim()) sp.set('search', nextSearch.trim());
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const loadTransactions = useCallback(
    async (pageToLoad = currentPage, status = filterStatus, q = debouncedSearch) => {
      setIsLoading(true);
      try {
        const sp = new URLSearchParams({
          page: String(pageToLoad),
          limit: String(PAGE_LIMIT),
          status,
        });
        if (q.trim()) sp.set('search', q.trim());

        const res = await fetch(`${API_BASE_URL}/transactions?${sp.toString()}`, {
          cache: 'no-store',
        });
        if (!res.ok) {
          setIsLoading(false);
          return;
        }

        const payload = await res.json();
        const rows: RawTransaction[] = Array.isArray(payload) ? payload : payload?.data || [];

        const mappedData: Transaction[] = rows.map((tx) => {
          const itemsMapped: TransactionItem[] = (tx.items || []).map((item) => ({
            name: item.product_name || item.name || 'Produk',
            qty: Number(item.quantity ?? item.qty) || 1,
            price: Number(item.price) || 0,
            note: item.note || item.options || undefined,
          }));

          return {
            id: tx.transaction_id,
            customerName: tx.customer_name || 'Tamu / Umum',
            tableNumber: tx.table_number || '-',
            paymentMethod: tx.payment_method || 'Cash',
            time:
              new Date(tx.created_at).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }) + ' WIB',
            date: new Date(tx.created_at).toLocaleDateString('id-ID'),
            status: tx.status || 'SUKSES',
            total: tx.total || 0,
            subtotal: tx.subtotal || tx.total || 0,
            discount: tx.discount_amount || 0,
            tax: tx.tax || tx.tax_amount || 0,
            cashGiven: tx.cash_given || 0,
            change: tx.change_amount || 0,
            voidReason: tx.cancel_reason || tx.void_reason || '',
            items: itemsMapped,
            shiftId: tx.shift_id || null,
            orderSource: tx.order_source || 'POS',
            orderType:
              tx.order_type || (tx.table_number && tx.table_number !== '-' ? 'DINE_IN' : 'TAKEAWAY'),
            voucherCode: tx.voucher_code || undefined,
            voucherDiscount: tx.voucher_discount || 0,
            pointsDiscount: tx.points_discount || 0,
          };
        });

        setTransactions(mappedData);
        setSelectedTxId((prev) =>
          mappedData.some((m) => m.id === prev) ? prev : mappedData[0]?.id || ''
        );

        if (payload?.meta) {
          setTotalPages(payload.meta.totalPages || 1);
          setTotalCount(payload.meta.total ?? mappedData.length);
          setCounts({
            all: payload.meta.allCount ?? mappedData.length,
            sukses: payload.meta.suksesCount ?? 0,
            void: payload.meta.voidCount ?? 0,
          });
        } else {
          setTotalPages(1);
          setTotalCount(mappedData.length);
        }
      } catch (err) {
        console.error('Gagal mengambil data transaksi:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [currentPage, filterStatus, debouncedSearch]
  );

  useEffect(() => {
    syncUrlParams(currentPage, filterStatus, debouncedSearch);
    const timer = setTimeout(() => {
      void loadTransactions(currentPage, filterStatus, debouncedSearch);
    }, 0);
    return () => clearTimeout(timer);
  }, [currentPage, filterStatus, debouncedSearch, syncUrlParams, loadTransactions]);

  const selectedTx = transactions.find((t) => t.id === selectedTxId);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] flex flex-col relative">
      <Sidebar />

      <header className="p-4 border-b border-[#EBE6DF] bg-white flex items-center justify-between shadow-xs sticky top-0 z-20 pl-20">
        <div>
          <h1 className="text-lg font-bold text-[#2C221E]">Riwayat & Void Transaksi</h1>
          <p className="text-[11px] text-[#7B6E65]">
            Daftar transaksi pembayaran sukses, pagination database, serta pembatalan (Void)
          </p>
        </div>
        <span className="px-3 py-1 bg-[#F5F2EC] text-[#7B6E65] rounded-full text-xs font-semibold border border-[#EBE6DF]">
          Total Transaksi: {counts.all || totalCount}
        </span>
      </header>

      <div className="flex-1 p-6 flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto w-full">
        {isLoading ? (
          <div className="flex-1 text-center py-12 text-sm text-[#7B6E65]">
            Memuat data dari MySQL...
          </div>
        ) : (
          <>
            <div className="flex-1 flex flex-col gap-4">
              <TransactionList
                transactions={transactions}
                selectedTxId={selectedTxId}
                onSelectTx={setSelectedTxId}
                filterStatus={filterStatus}
                onFilterStatusChange={(nextStatus) => {
                  setFilterStatus(nextStatus);
                  setCurrentPage(1);
                }}
                searchQuery={searchQuery}
                onSearchChange={(q) => {
                  setSearchQuery(q);
                  setCurrentPage(1);
                }}
                allCount={counts.all}
                suksesCount={counts.sukses}
                voidCount={counts.void}
              />

              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#EBE6DF] rounded-xl px-4 py-2.5 text-xs text-[#7B6E65]">
                  <span>
                    Halaman <strong>{currentPage}</strong> dari <strong>{totalPages}</strong> (Menampilkan {transactions.length} dari {totalCount} transaksi)
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={currentPage <= 1 || isLoading}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 bg-[#FAF7F2] border border-[#EBE6DF] rounded-lg font-semibold hover:bg-[#F5F2EC] disabled:opacity-50 cursor-pointer"
                    >
                      Sebelumnya
                    </button>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages || isLoading}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="px-3 py-1.5 bg-[#FAF7F2] border border-[#EBE6DF] rounded-lg font-semibold hover:bg-[#F5F2EC] disabled:opacity-50 cursor-pointer"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              )}
            </div>

            <TransactionDetail
              selectedTx={selectedTx}
              onOpenPrintModal={() => setShowPrintModal(true)}
              onOpenVoidModal={() => setShowVoidModal(true)}
            />
          </>
        )}
      </div>

      {showPrintModal && selectedTx && (
        <ReprintModal
          selectedTx={selectedTx}
          onClose={() => setShowPrintModal(false)}
          onPrint={handlePrint}
        />
      )}

      {showVoidModal && selectedTx && (
        <VoidModal
          txId={selectedTx.id}
          onClose={() => setShowVoidModal(false)}
          onSuccess={() => void loadTransactions()}
        />
      )}
    </div>
  );
}

export default function RiwayatPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center text-xs text-[#7B6E65]">
          Memuat riwayat transaksi...
        </div>
      }
    >
      <RiwayatContent />
    </Suspense>
  );
}
