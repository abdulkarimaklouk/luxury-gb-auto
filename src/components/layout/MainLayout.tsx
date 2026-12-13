import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Header } from './Header';

interface MainLayoutProps {
  children: ReactNode;
  customerName?: string | null;
}

export function MainLayout({ children, customerName }: MainLayoutProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-[#0E0E10] text-[#F4F3EF]">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-50 focus:rounded-xl focus:bg-[#D4BD82] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#111111]"
      >
        انتقل إلى المحتوى الرئيسي
      </a>
      <Header customerName={customerName} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
