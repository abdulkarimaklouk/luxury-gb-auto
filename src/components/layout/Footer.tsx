import { ExternalLink, Instagram, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEALERSHIP_CONFIG } from '../../config/dealership';
import { BrandLogo } from '../brand/BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#060606] text-[#A1A1AA]">
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#C5A059]/45 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo theme="on-dark" size="md" showText />
            </Link>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              المعرض الرقمي الرسمي لـ <strong className="text-white">Luxury GB Auto</strong> — تشكيلة
              منتقاة من السيارات الجديدة والمستعملة الفاخرة في الإسماعيلية ومدينة نصر.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={DEALERSHIP_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs text-white hover:border-[#C5A059] transition-colors"
              >
                <Instagram className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                <span dir="ltr">{DEALERSHIP_CONFIG.instagramHandle}</span>
              </a>
              <a
                href={DEALERSHIP_CONFIG.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs text-white hover:border-[#C5A059] transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                <span dir="ltr">TikTok</span>
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-white mb-4">الأقسام الرئيسية</h2>
            <ul className="space-y-2.5 text-sm list-none m-0 p-0">
              <li>
                <Link to="/new-cars" className="hover:text-white transition-colors">
                  السيارات الجديدة
                </Link>
              </li>
              <li>
                <Link to="/used-cars" className="hover:text-white transition-colors">
                  السيارات المستعملة
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  ماذا نقدم
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  من نحن
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  تواصل معنا
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-white mb-4">حجز المواعيد</h2>
            <ul className="space-y-2.5 text-sm list-none m-0 p-0">
              <li>
                <Link to="/booking/inspection" className="hover:text-white transition-colors">
                  حجز معاينة سيارة
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-white transition-colors">
                  تتبع حالة طلبك برقم المرجع
                </Link>
              </li>
              <li>
                <Link to="/booking/contract" className="hover:text-white transition-colors">
                  حجز موعد للعقد والشراء
                </Link>
              </li>
              <li>
                <Link to="/auth/login" className="hover:text-white transition-colors">
                  حساب العميل
                </Link>
              </li>
            </ul>
            <div className="mt-5 space-y-2 text-xs">
              <p className="font-semibold text-white">الفروع</p>
              {DEALERSHIP_CONFIG.branches.map((branch) => (
                <div key={branch.id} className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#C5A059] shrink-0" aria-hidden="true" />
                  <span>{branch.nameAr}</span>
                </div>
              ))}
              <a
                href={DEALERSHIP_CONFIG.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#C5A059] hover:underline pt-1"
              >
                <span>عرض الموقع على خرائط جوجل</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-white mb-4">أرقام التواصل الرسمية</h2>
            <ul className="space-y-2 text-sm list-none m-0 p-0">
              {DEALERSHIP_CONFIG.phones.map((phone) => (
                <li key={phone}>
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                    <span dir="ltr" className="tabular-nums">
                      {phone}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[#A1A1AA]/85 leading-relaxed">
              {DEALERSHIP_CONFIG.openingHoursNoteAr}
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A1A1AA]/80">
          <p>© {new Date().getFullYear()} Luxury GB Auto. جميع الحقوق محفوظة.</p>
          <p>
            الأسعار الاسترشادية وخطط التقسيط المعروضة تخضع للتأكيد النهائي عند التواصل مع فريق
            المعرض.
          </p>
        </div>
      </div>
    </footer>
  );
}
