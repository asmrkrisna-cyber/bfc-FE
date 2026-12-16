import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { API_BASE_URL } from '@/utils/api';
import { formatRupiah } from '@/lib/formatters';

interface TransactionItemRow {
  id: number;
  product_name: string;
  price: number;
  quantity: number;
  subtotal_item: number;
  note?: string | null;
}

/**
 * Dynamic Route SSR (`/dashboard/riwayat/[id]`)
 * Merender rincian item transaksi langsung di Server Component memakai token HTTP-only cookie dan `cache: 'no-store'`.
 */
export default async function TransactionDynamicDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  // Fetch detail transaksi langsung di Server Component memakai token httpOnly cookie tanpa kirim JS logika ke client
  const res = await fetch(
    `${API_BASE_URL}/transactions/${encodeURIComponent(decodedId)}/items`,
    {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store',
    }
  );

  if (res.status === 404) {
    notFound();
  }

  const items: TransactionItemRow[] = res.ok ? await res.json() : [];
  const totalAmount = items.reduce(
    (sum, item) => sum + (Number(item.subtotal_item) || Number(item.price) * Number(item.quantity)),
    0
  );

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] p-6">
      <div className="max-w-2xl mx-auto bg-white border border-[#EBE6DF] rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-[#EBE6DF] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7B6E65]">
              Detail Transaksi (SSR)
            </p>
            <h1 className="text-xl font-bold font-mono text-[#2C221E]">{decodedId}</h1>
          </div>
          <Link
            href="/dashboard/riwayat"
            className="px-4 py-2 bg-[#F5F2EC] hover:bg-[#EBE6DF] text-[#2C221E] rounded-xl text-xs font-bold border border-[#EBE6DF]"
          >
            ← Kembali ke Riwayat
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="text-xs text-[#7B6E65] py-8 text-center">
            Tidak ada item ditemukan untuk ID transaksi ini.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 bg-[#FAF7F2] rounded-xl border border-[#EBE6DF] text-xs"
              >
                <div>
                  <p className="font-bold text-[#2C221E]">
                    {item.product_name} × {item.quantity}
                  </p>
                  {item.note && <p className="text-[11px] text-[#7B6E65]">{item.note}</p>}
                </div>
                <span className="font-bold text-[#6E5545]">
                  {formatRupiah(Number(item.subtotal_item || item.price * item.quantity))}
                </span>
              </div>
            ))}

            <div className="flex justify-between items-center pt-3 border-t border-dashed border-[#EBE6DF] text-sm font-bold">
              <span>Total Item Terhitung</span>
              <span>{formatRupiah(totalAmount)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
