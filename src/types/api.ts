export interface ApiPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  categoryCounts?: Record<string, number>;
  allCount?: number;
  suksesCount?: number;
  voidCount?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: ApiPaginationMeta;
  errors?: Record<string, string[]>;
  error?: string;
}

export interface AuthUser {
  id: number;
  username: string;
  role: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  image?: string;
  isAvailable?: boolean;
}

export interface TransactionItem {
  name: string;
  qty: number;
  price: number;
  note?: string;
}

export interface Transaction {
  id: string;
  customerName?: string;
  tableNumber?: string;
  paymentMethod: string;
  time: string;
  date?: string;
  status: 'SUKSES' | 'VOID / BATAL' | string;
  items: TransactionItem[];
  total: number;
  subtotal?: number;
  discount?: number;
  tax?: number;
  cashGiven?: number;
  change?: number;
  voidReason?: string;
  shiftId?: number | null;
  orderSource?: 'POS' | 'MOBILE' | string;
  orderType?: 'DINE_IN' | 'TAKEAWAY' | string;
  voucherCode?: string;
  voucherDiscount?: number;
  pointsDiscount?: number;
}

export interface UploadResult {
  id: string;
  url: string;
  mimeType: string;
  size: number;
}
