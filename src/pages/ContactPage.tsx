import { useEffect, useId, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { TextareaField, TextField } from '../components/ui/FormControls';
import { DEALERSHIP_CONFIG } from '../config/dealership';
import { isValidEgyptianPhone, submitInquiryWithApi } from '../services/appointmentService';
import {
  fetchDealershipInfoFromApi,
  type DealershipInfoWithStats,
} from '../services/vehicleService';
import { buildGeneralInquiryMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export function ContactPage() {
  const formHeadingId = useId();
  const [dealershipInfo, setDealershipInfo] = useState<DealershipInfoWithStats | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; message?: string }>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchDealershipInfoFromApi().then((info) => {
      if (active && info) setDealershipInfo(info);
    });
    return () => {
      active = false;
    };
  }, []);

  const dealership = dealershipInfo ?? DEALERSHIP_CONFIG;

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);

  const validate = () => {
    const next: { name?: string; phone?: string; message?: string } = {};
    if (name.trim().length < 3) next.name = 'يُرجى إدخال الاسم الكامل.';
    if (!isValidEgyptianPhone(phone)) next.phone = 'يُرجى إدخال رقم هاتف مصري صحيح.';
    if (message.trim().length < 8) next.message = 'يُرجى كتابة استفسارك باختصار (8 أحرف على الأقل).';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);

    if (nextErrors.name) return nameRef.current?.focus();
    if (nextErrors.phone) return phoneRef.current?.focus();
    if (nextErrors.message) return msgRef.current?.focus();

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await submitInquiryWithApi({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        message: message.trim(),
        source: 'contact_page',
      });
      setSubmittedRef(res.referenceId);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'تعذر إرسال الاستفسار حالياً، يُرجى المحاولة مجدداً أو التواصل عبر واتساب.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A]">
      <section className="border-b border-white/10 bg-[#080808] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-4">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
            <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
            <span>تواصل معنا — Luxury GB Auto</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-white">
            قنوات الاتصال الرسمية وفروع المعرض
          </h1>
          <p className="text-base sm:text-lg text-[#A1A1AA] max-w-2xl">
            تواصل مع فريق مبيعات Luxury GB Auto مباشرة عبر الهاتف أو واتساب أو قم بزيارة أقرب فرع.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Official Contact Details */}
        <div className="lg:col-span-6 space-y-6">
          {/* Phones */}
          <div className="rounded-xl border border-[#E4E4E1] bg-white p-6 sm:p-7 space-y-4 shadow-xs">
            <h2 className="text-xl font-bold text-[#0A0A0A] flex items-center gap-2">
              <Phone className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
              <span>أرقام الهاتف الرسمية</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dealership.phones.map((num) => (
                <a
                  key={num}
                  href={`tel:${num}`}
                  className="flex items-center justify-between rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] px-4 py-3.5 text-sm font-semibold text-[#0A0A0A] hover:border-[#0A0A0A] hover:bg-white transition-colors"
                >
                  <span dir="ltr" className="tabular-nums">
                    {num}
                  </span>
                  <Phone className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* WhatsApp */}
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-bold text-[#0A0A0A] flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-[#0F5132]" aria-hidden="true" />
              <span>التواصل السريع عبر واتساب</span>
            </h2>
            <p className="text-sm text-[#374151] leading-relaxed">
              تحدث مباشرة مع فريق المبيعات للاستفسار عن أي سيارة أو تأكيد موعد زيارة.
            </p>
            <Button
              href={buildWhatsAppUrl(buildGeneralInquiryMessage())}
              target="_blank"
              rel="noopener noreferrer"
              variant="whatsapp"
              size="lg"
              className="w-full"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>ابدأ محادثة واتساب الآن</span>
            </Button>
            <p className="text-[11px] text-[#52525B]">{dealership.whatsapp.noteAr}</p>
          </div>

          {/* Branches & Opening Hours Note */}
          <div className="rounded-xl border border-[#E4E4E1] bg-white p-6 sm:p-7 space-y-4 shadow-xs">
            <h2 className="text-xl font-bold text-[#0A0A0A] flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
              <span>فروع المعرض ومواعيد العمل</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dealership.branches.map((branch) => (
                <div
                  key={branch.id}
                  className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4 space-y-1.5"
                >
                  <p className="font-semibold text-sm text-[#0A0A0A]">{branch.nameAr}</p>
                  <p className="text-xs text-[#52525B]">{branch.regionAr}</p>
                  <p className="text-[11px] text-[#71717A]">{branch.addressNoteAr}</p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4 flex items-start gap-3 text-xs text-[#52525B]">
              <Clock className="h-4 w-4 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
              <p>{dealership.openingHoursNoteAr}</p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                href={dealership.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
              >
                <MapPin className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                <span>خرائط جوجل</span>
              </Button>
              <Button
                href={dealership.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
              >
                <Instagram className="h-4 w-4 text-[#0A0A0A]" aria-hidden="true" />
                <span dir="ltr">{dealership.instagramHandle}</span>
              </Button>
              <Button
                href={dealership.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
              >
                <ExternalLink className="h-4 w-4 text-[#0A0A0A]" aria-hidden="true" />
                <span>TikTok</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Direct Inquiry Form */}
        <div className="lg:col-span-6">
          {submittedRef ? (
            <div className="rounded-xl border border-[#E4E4E1] border-t-4 border-t-[#C5A059] bg-white p-8 space-y-5 shadow-sm">
              <CheckCircle2 className="h-10 w-10 text-[#0F5132]" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-[#0A0A0A]">
                تم تسجيل استفسارك بنجاح
              </h2>
              <p className="text-xs font-semibold text-[#9A7835] tabular-nums" dir="ltr">
                Reference: {submittedRef}
              </p>
              <p className="text-sm text-[#52525B] leading-relaxed">
                لإرسال استفسارك مباشرة إلى فريق مبيعات Luxury GB Auto، اضغط على زر الإرسال عبر
                واتساب أدناه أو اتصل بأحد الأرقام الرسمية.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  href={buildWhatsAppUrl(
                    `مرحباً Luxury GB Auto،\nالاسم: ${name}\nالهاتف: ${phone}\nالاستفسار: ${message}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="whatsapp"
                  size="lg"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>إرسال الرسالة عبر واتساب</span>
                </Button>
                <Button
                  onClick={() => {
                    setSubmittedRef(null);
                    setMessage('');
                  }}
                  variant="secondary"
                  size="lg"
                >
                  <span>إرسال استفسار آخر</span>
                </Button>
              </div>
            </div>
          ) : (
            <form
              aria-labelledby={formHeadingId}
              onSubmit={handleSubmit}
              noValidate
              className="rounded-xl border border-[#E4E4E1] bg-white p-6 sm:p-8 space-y-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
            >
              <div>
                <h2 id={formHeadingId} className="text-2xl font-bold text-[#0A0A0A]">
                  أرسل استفسارك
                </h2>
                <p className="text-xs sm:text-sm text-[#52525B] mt-1">
                  املأ البيانات التالية لتجهيز رسالتك وتوجيهها مباشرة لفريق المبيعات.
                </p>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
                >
                  {submitError}
                </div>
              )}

              <TextField
                ref={nameRef}
                label="الاسم الكامل"
                name="contactName"
                autoComplete="name"
                value={name}
                error={errors.name}
                required
                onBlur={() => setErrors((p) => ({ ...p, name: validate().name }))}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                }}
              />

              <TextField
                ref={phoneRef}
                label="رقم الهاتف"
                name="contactPhone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                placeholder="01273872335"
                value={phone}
                error={errors.phone}
                required
                onBlur={() => setErrors((p) => ({ ...p, phone: validate().phone }))}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                }}
              />

              <TextareaField
                ref={msgRef}
                label="تفاصيل الاستفسار"
                name="contactMessage"
                placeholder="اكتب السيارة التي تبحث عنها أو الفرع الذي تفضل زيارته..."
                value={message}
                error={errors.message}
                required
                onBlur={() => setErrors((p) => ({ ...p, message: validate().message }))}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                }}
              />

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
                <Send className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                <span>{submitting ? 'جاري إرسال الاستفسار...' : 'إرسال الاستفسار'}</span>
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
