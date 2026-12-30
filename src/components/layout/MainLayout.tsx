import type { ReactNode } from 'react';
import { CompareBar } from '../vehicles/CompareBar';
import { Footer } from './Footer';
import { Header } from './Header';

interface MainLayoutProps {
  children: ReactNode;
  customerName?: string | null;
  isAdmin?: boolean;
}

export function MainLayout({ children, customerName, isAdmin = false }: MainLayoutProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F7F5] text-[#0A0A0A]">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-50 focus:rounded-lg focus:bg-[#0A0A0A] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:border focus:border-[#C5A059]"
      >
        انتقل إلى المحتوى الرئيسي
      </a>
      <Header customerName={customerName} isAdmin={isAdmin} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <CompareBar />
    </div>
  );
}
