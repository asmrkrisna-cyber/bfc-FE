import type { Metadata } from 'next';
import './globals.css';
import { getSiteUrl } from '@/utils/siteUrl';
import { ToastProvider } from '@/context/ToastContext';

const siteUrl = getSiteUrl();
const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  process.env.GOOGLE_SITE_VERIFICATION ||
  undefined;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'BreakFree POS — Sistem Kasir & Kitchen Tracking BreakFree Coffee Hub',
    template: '%s | BreakFree POS',
  },
  description:
    'BreakFree POS adalah portal Web Point of Sale (kasir), manajemen shift, riwayat transaksi, manajemen menu, promo, dan live tracking dapur BreakFree Coffee Hub.',
  keywords: [
    'breakfree-pos',
    'BreakFree POS',
    'BreakFree Coffee Hub',
    'BreakFree Coffee',
    'Web POS Kasir',
    'Live Tracking Dapur',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'BreakFree POS — Sistem Kasir & Kitchen Tracking BreakFree Coffee Hub',
    description:
      'Portal Web POS BreakFree Coffee Hub untuk transaksi kasir, manajemen shift, riwayat transaksi, promo, dan monitoring dapur real-time.',
    url: '/',
    siteName: 'BreakFree POS',
    locale: 'id_ID',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 512,
        height: 512,
        alt: 'Logo BreakFree POS',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'BreakFree POS — BreakFree Coffee Hub',
    description:
      'Sistem kasir Web POS dan live tracking dapur BreakFree Coffee Hub.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  icons: {
    icon: '/logo.png?v=2', // Paksa browser mengunduh ikon terbaru
    shortcut: '/logo.png?v=2',
    apple: '/logo.png?v=2',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}