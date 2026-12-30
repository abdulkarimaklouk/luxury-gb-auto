import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isValidEgyptianPhone, submitInquiryWithApi } from '../../services/appointmentService';
import type { VehicleRecord, VehicleVariant } from '../../types/vehicle';
import { Button } from '../ui/Button';
import { TextareaField, TextField } from '../ui/FormControls';
import { ModalDialog } from '../ui/ModalDialog';

interface VehicleInquiryModalProps {
  open: boolean;
  onClose: () => void;
  vehicle: VehicleRecord;
  selectedVariant?: VehicleVariant | null;
}

export function VehicleInquiryModal({
  open,
  onClose,
  vehicle,
  selectedVariant,
}: VehicleInquiryModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    setName((prev) => prev || user?.fullName || '');
    setPhone((prev) => prev || user?.phone || '');
    setErrors({});
    setSubmitError(null);
    setSubmittedRef(null);
    const variantSuffix = selectedVariant ? ` (فئة ${selectedVariant.nameAr})` : '';
    setMessage(
      `أرغب في الاستفسار عن توافر وسعر سيارة ${vehicle.brand} ${vehicle.model} ${vehicle.year}${variantSuffix}.`
    );
  }, [open, user?.fullName, user?.phone, vehicle.brand, vehicle.model, vehicle.year, selectedVariant]);

  const validate = () => {
    const next: { name?: string; phone?: string; message?: string } = {};
    if (name.trim().length < 3) next.name = 'يُرجى إدخال الاسم الكامل (3 أحرف على الأقل).';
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
        vehicleId: vehicle.id,
        source: 'vehicle_inquiry',
      });
      setSubmittedRef(res.referenceId);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'تعذر إرسال الاستفسار حالياً، يُرجى المحاولة مجدداً.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      tone="light"
      closedBy="closerequest"
      maxWidthClass="max-w-lg w-[94dvw]"
      title={`استفسار مباشر عن ${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
    >
      {submittedRef ? (
        <div role="status" className="space-y-4 py-2 text-center">
          <CheckCircle2 className="h-11 w-11 text-[#0F5132] mx-auto" aria-hidden="true" />
          <h2 className="text-xl font-bold text-[#0A0A0A]">تم تسجيل استفسارك بنجاح</h2>
          <p className="text-xs font-bold text-[#9A7835] tabular-nums" dir="ltr">
            Reference: {submittedRef}
          </p>
          <p className="text-sm text-[#52525B] leading-relaxed">
            وصل استفسارك المرتبط بالسيارة إلى فريق مبيعات Luxury GB Auto وسيتواصل معك أحد
            مستشارينا في أقرب وقت.
          </p>
          <Button type="button" variant="primary" onClick={onClose} className="w-full">
            <span>إغلاق</span>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <p className="text-xs text-[#52525B]">
            سيتم ربط استفسارك مباشرة بمرجع السيارة ({vehicle.id}) لسرعة الرد من فريق المبيعات.
          </p>

          {submitError && (
            <div role="alert" className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
              {submitError}
            </div>
          )}

          <TextField
            ref={nameRef}
            label="الاسم الكامل"
            name="vehicleInquiryName"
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
            name="vehicleInquiryPhone"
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
            label="تفاصيل استفسارك"
            name="vehicleInquiryMessage"
            value={message}
            error={errors.message}
            required
            onBlur={() => setErrors((p) => ({ ...p, message: validate().message }))}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
            }}
          />

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#E4E4E1]">
            <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
              <span>إلغاء</span>
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              <Send className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
              <span>{submitting ? 'جاري الإرسال...' : 'إرسال الاستفسار'}</span>
            </Button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
}
