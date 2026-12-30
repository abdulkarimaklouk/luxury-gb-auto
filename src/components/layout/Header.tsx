import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Menu, Phone, Scale, User, X } from 'lucide-react';
import { DEALERSHIP_CONFIG } from '../../config/dealership';
import { useCompare } from '../../context/CompareContext';
import { buildCompareUrlPath } from '../../utils/compareUtils';
import { BrandLogo } from '../brand/BrandLogo';

const NAV_LINKS = [
  { to: '/about', label: 'من نحن' },
  { to: '/services', label: 'ماذا نقدم' },
  { to: '/contact', label: 'تواصل معنا' },
  { to: '/track', label: 'تتبع طلبك' },
  { to: '/new-cars', label: 'السيارات الجديدة' },
  { to: '/used-cars', label: 'السيارات المستعملة' },
] as const;

interface HeaderProps {
  customerName?: string | null;
  isAdmin?: boolean;
}

export function Header({ customerName, isAdmin = false }: HeaderProps) {
  const { compareIds } = useCompare();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const compareHref = buildCompareUrlPath(compareIds);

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
          ? 'bg-[#080808]/95 backdrop-blur-md border-white/15 shadow-lg'
          : 'bg-[#080808]/92 backdrop-blur-sm border-white/10'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          to="/"
          aria-label="Luxury GB Auto — الصفحة الرئيسية"
          className="shrink-0 rounded-lg focus-visible:outline-[#C5A059]"
        >
          <BrandLogo theme="on-dark" size="md" showText />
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
                        ? 'text-white font-semibold'
                        : 'text-white/75 hover:text-white hover:bg-white/5 font-medium'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3 bottom-1 h-[2px] rounded-full bg-[#C5A059]"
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
          {compareIds.length > 0 && (
            <Link
              to={compareHref}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg border border-white/20 bg-white/[0.06] text-xs font-semibold text-white hover:border-[#C5A059] transition-colors"
            >
              <Scale className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
              <span>المقارنة</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C5A059] px-1 text-[11px] font-bold text-[#0A0A0A] tabular-nums">
                {compareIds.length}
              </span>
            </Link>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-lg border border-[#C5A059]/60 bg-[#C5A059]/15 text-xs font-semibold text-[#D9B872] hover:bg-[#C5A059] hover:text-[#0A0A0A] transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span>لوحة الإدارة</span>
            </Link>
          )}

          <a
            href={`tel:${DEALERSHIP_CONFIG.phones[0]}`}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-white/15 text-xs text-white/85 hover:text-white hover:border-white/40 transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
            <span dir="ltr" className="tabular-nums">
              {DEALERSHIP_CONFIG.phones[0]}
            </span>
          </a>

          <Link
            to={customerName ? '/account' : '/auth/login'}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-white text-[#0A0A0A] text-xs font-semibold hover:bg-neutral-200 transition-colors"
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
          className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 text-white hover:border-[#C5A059] cursor-pointer"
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
          className="lg:hidden border-t border-white/10 bg-[#0A0A0A] px-4 py-5 space-y-4"
        >
          <nav aria-label="التنقل على الهاتف">
            <ul className="space-y-1.5 list-none m-0 p-0">
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-lg text-base transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white font-semibold border-r-2 border-[#C5A059]'
                          : 'text-white/80 hover:bg-white/5 hover:text-white font-medium'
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
            {compareIds.length > 0 && (
              <Link
                to={compareHref}
                className="flex items-center justify-center gap-2 min-h-[48px] rounded-lg border border-white/20 bg-white/[0.06] text-white font-semibold text-sm"
              >
                <Scale className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                <span className="tabular-nums">مقارنة السيارات ({compareIds.length})</span>
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center justify-center gap-2 min-h-[48px] rounded-lg border border-[#C5A059]/60 bg-[#C5A059]/15 text-[#D9B872] font-semibold text-sm"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>لوحة الإدارة</span>
              </Link>
            )}
            <Link
              to={customerName ? '/account' : '/auth/login'}
              className="flex items-center justify-center gap-2 min-h-[48px] rounded-lg bg-white text-[#0A0A0A] font-semibold text-sm"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{customerName ? `حسابي (${customerName})` : 'تسجيل الدخول / حسابي'}</span>
            </Link>
            <a
              href={`tel:${DEALERSHIP_CONFIG.phones[0]}`}
              className="flex items-center justify-center gap-2 min-h-[48px] rounded-lg border border-white/20 text-white text-sm"
            >
              <Phone className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
              <span dir="ltr">{DEALERSHIP_CONFIG.phones[0]}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
