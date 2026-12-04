import type { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Portal Kasir & Operasional',
};

/**
 * Route Group `(portal)` mengelompokkan halaman kasir (`/pos`) dan dashboard (`/dashboard/*`)
 * tanpa menambah segmen `(portal)` pada URL browser.
 */
export default function PortalGroupLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen">{children}</div>;
}
