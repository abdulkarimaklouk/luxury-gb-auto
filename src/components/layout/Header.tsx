import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Phone, User, X } from 'lucide-react';
import { DEALERSHIP_CONFIG } from '../../config/dealership';
import { BrandLogo } from '../brand/BrandLogo';

const NAV_LINKS = [
  { to: '/about', label: 'من نحن' },
  { to: '/services', label: 'ماذا نقدم' },
  { to: '/contact', label: 'تواصل معنا' },
  { to: '/new-cars', label: 'السيارات الجديدة' },
  { to: '/used-cars', label: 'السيارات المستعملة' },
] as const;

interface HeaderProps {
  customerName?: string | null;
}

export function Header({ customerName }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 border-b ${
        scrolled
          ? 'bg-[#0E0E10]/95 backdrop-blur-md border-[#D4BD82]/25 shadow-lg'
          : 'bg-[#0E0E10]/80 backdrop-blur-sm border-white/10'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          to="/"
          aria-label="Luxury GB Auto — الصفحة الرئيسية"
          className="shrink-0 rounded-lg focus-visible:outline-[#D4BD82]"
        >
          <BrandLogo variant="gold" size="md" showText />
        </Link>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden lg:flex items-center gap-1 xl:gap-2"
        >
          <ul className="flex items-center gap-1 xl:gap-2 list-none m-0 p-0">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `relative inline-flex items-center px-3.5 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap ${
                      isActive
                        ? 'text-[#D4BD82] font-semibold bg-[#D4BD82]/10'
                        : 'text-[#F4F3EF]/85 hover:text-[#D4BD82] hover:bg-white/5 font-medium'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3 bottom-1 h-[2px] rounded-full bg-[#D4BD82]"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <a
            href={`tel:${DEALERSHIP_CONFIG.phones[0]}`}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-white/15 text-xs text-[#B8B4AA] hover:text-[#D4BD82] hover:border-[#D4BD82]/40 transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-[#D4BD82]" aria-hidden="true" />
            <span dir="ltr">{DEALERSHIP_CONFIG.phones[0]}</span>
          </a>

          <Link
            to={customerName ? '/account' : '/auth/login'}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#D4BD82]/40 bg-[#D4BD82]/10 text-xs font-semibold text-[#D4BD82] hover:bg-[#D4BD82] hover:text-[#111111] transition-colors"
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span>{customerName ? customerName : 'حسابي'}</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-site-menu"
          aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة الرئيسية'}
          className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 text-[#F4F3EF] hover:border-[#D4BD82]/50 cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-site-menu"
          className="lg:hidden border-t border-white/10 bg-[#141418] px-4 py-5 space-y-4"
        >
          <nav aria-label="التنقل على الهاتف">
            <ul className="space-y-1.5 list-none m-0 p-0">
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-xl text-base transition-colors ${
                        isActive
                          ? 'bg-[#D4BD82]/15 text-[#D4BD82] font-semibold border border-[#D4BD82]/35'
                          : 'text-[#F4F3EF] hover:bg-white/5 font-medium'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            <Link
              to={customerName ? '/account' : '/auth/login'}
              className="flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-[#D4BD82] text-[#111111] font-semibold text-sm"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{customerName ? `حسابي (${customerName})` : 'تسجيل الدخول / حسابي'}</span>
            </Link>
            <a
              href={`tel:${DEALERSHIP_CONFIG.phones[0]}`}
              className="flex items-center justify-center gap-2 min-h-[48px] rounded-xl border border-white/15 text-[#F4F3EF] text-sm"
            >
              <Phone className="h-4 w-4 text-[#D4BD82]" aria-hidden="true" />
              <span dir="ltr">{DEALERSHIP_CONFIG.phones[0]}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
