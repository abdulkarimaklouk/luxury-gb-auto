import { useId, useRef, useState } from 'react';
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
import { isValidEgyptianPhone } from '../services/appointmentService';
import { buildGeneralInquiryMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export function ContactPage() {
  const formHeadingId = useId();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; message?: string }>({});
  const [submitted, setSubmitted] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);

    if (nextErrors.name) return nameRef.current?.focus();
    if (nextErrors.phone) return phoneRef.current?.focus();
    if (nextErrors.message) return msgRef.current?.focus();

    setSubmitted(true);
  };

  return (
    <div className="bg-[#0E0E10] text-[#F4F3EF]">
      <section className="border-b border-[#D4BD82]/15 bg-[radial-gradient(circle_at_top_right,rgba(212,189,130,0.12),transparent_50%),linear-gradient(180deg,#0E0E10_0%,#141418_100%)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D4BD82] uppercase">
            <span className="h-[1px] w-7 bg-[#D4BD82]" aria-hidden="true" />
            <span>تواصل معنا — Luxury GB Auto</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#F4F3EF]">
            قنوات الاتصال الرسمية وفروع المعرض
          </h1>
          <p className="text-base sm:text-lg text-[#B8B4AA] max-w-2xl">
            تواصل مع فريق مبيعات Luxury GB Auto مباشرة عبر الهاتف أو واتساب أو قم بزيارة أقرب فرع.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Official Contact Details */}
        <div className="lg:col-span-6 space-y-6">
          {/* Phones */}
          <div className="rounded-3xl border border-white/10 bg-[#141418] p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-bold text-[#F4F3EF] flex items-center gap-2">
              <Phone className="h-5 w-5 text-[#D4BD82]" aria-hidden="true" />
              <span>أرقام الهاتف الرسمية</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEALERSHIP_CONFIG.phones.map((num) => (
                <a
                  key={num}
                  href={`tel:${num}`}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#101014] px-4 py-3.5 text-sm font-semibold text-[#F4F3EF] hover:border-[#D4BD82] hover:text-[#D4BD82] transition-colors"
                >
                  <span dir="ltr">{num}</span>
                  <Phone className="h-4 w-4 text-[#D4BD82]" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* WhatsApp */}
          <div className="rounded-3xl border border-[#1B7F45]/40 bg-[#121A15] p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-bold text-[#F4F3EF] flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-[#6FE39B]" aria-hidden="true" />
              <span>التواصل السريع عبر واتساب</span>
            </h2>
            <p className="text-sm text-[#B8B4AA] leading-relaxed">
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
            <p className="text-[11px] text-[#B8B4AA]">{DEALERSHIP_CONFIG.whatsapp.noteAr}</p>
          </div>

          {/* Branches & Opening Hours Note */}
          <div className="rounded-3xl border border-white/10 bg-[#141418] p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-bold text-[#F4F3EF] flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#D4BD82]" aria-hidden="true" />
              <span>فروع المعرض ومواعيد العمل</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEALERSHIP_CONFIG.branches.map((branch) => (
                <div
                  key={branch.id}
                  className="rounded-2xl border border-white/10 bg-[#101014] p-4 space-y-1.5"
                >
                  <p className="font-semibold text-sm text-[#D4BD82]">{branch.nameAr}</p>
                  <p className="text-xs text-[#B8B4AA]">{branch.regionAr}</p>
                  <p className="text-[11px] text-[#B8B4AA]/80">{branch.addressNoteAr}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#101014] p-4 flex items-start gap-3 text-xs text-[#B8B4AA]">
              <Clock className="h-4 w-4 text-[#D4BD82] shrink-0 mt-0.5" aria-hidden="true" />
              <p>{DEALERSHIP_CONFIG.openingHoursNoteAr}</p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                href={DEALERSHIP_CONFIG.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
              >
                <MapPin className="h-4 w-4 text-[#D4BD82]" aria-hidden="true" />
                <span>خرائط جوجل</span>
              </Button>
              <Button
                href={DEALERSHIP_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="ghost"
              >
                <Instagram className="h-4 w-4 text-[#D4BD82]" aria-hidden="true" />
                <span dir="ltr">{DEALERSHIP_CONFIG.instagramHandle}</span>
              </Button>
              <Button
                href={DEALERSHIP_CONFIG.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="ghost"
              >
                <ExternalLink className="h-4 w-4 text-[#D4BD82]" aria-hidden="true" />
                <span>TikTok</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Direct Inquiry Form */}
        <div className="lg:col-span-6">
          {submitted ? (
            <div className="rounded-3xl border border-[#6FE39B]/40 bg-[#141A16] p-8 space-y-5">
              <CheckCircle2 className="h-10 w-10 text-[#6FE39B]" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-[#F4F3EF]">
                تم تجهيز استفسارك بنجاح (نموذج تجريبي)
              </h2>
              <p className="text-sm text-[#B8B4AA] leading-relaxed">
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
                    setSubmitted(false);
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
              className="rounded-3xl border border-[#D4BD82]/25 bg-[#141418] p-6 sm:p-8 space-y-5"
            >
              <div>
                <h2 id={formHeadingId} className="text-2xl font-bold text-[#F4F3EF]">
                  أرسل استفسارك
                </h2>
                <p className="text-xs sm:text-sm text-[#B8B4AA] mt-1">
                  املأ البيانات التالية لتجهيز رسالتك وتوجيهها مباشرة لفريق المبيعات.
                </p>
              </div>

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

              <Button type="submit" variant="primary" size="lg" className="w-full">
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>إرسال الاستفسار</span>
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
