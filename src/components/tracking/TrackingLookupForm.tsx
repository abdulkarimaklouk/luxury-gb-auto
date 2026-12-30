import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { isValidEgyptianPhone } from '../../services/appointmentService';
import { isValidReferenceIdFormat, type TrackingLookupInput } from '../../types/tracking';
import { Button } from '../ui/Button';
import { TextField } from '../ui/FormControls';

interface TrackingLookupFormProps {
  initialReferenceId?: string;
  loading: boolean;
  onSubmitLookup: (input: TrackingLookupInput) => void;
}

export function TrackingLookupForm({
  initialReferenceId = '',
  loading,
  onSubmitLookup,
}: TrackingLookupFormProps) {
  const [referenceId, setReferenceId] = useState(initialReferenceId);
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ referenceId?: string; phone?: string }>({});
  const refInput = useRef<HTMLInputElement>(null);
  const phoneInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialReferenceId) setReferenceId(initialReferenceId);
  }, [initialReferenceId]);

  const validate = () => {
    const next: { referenceId?: string; phone?: string } = {};
    if (!isValidReferenceIdFormat(referenceId)) {
      next.referenceId = 'أدخل رقم مرجع صحيح (مثال: GB-INSP-123456 أو GB-FIN-123456).';
    }
    if (!isValidEgyptianPhone(phone)) {
      next.phone = 'أدخل رقم الهاتف المصري المستخدم عند تقديم الطلب.';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (nextErrors.referenceId) return refInput.current?.focus();
    if (nextErrors.phone) return phoneInput.current?.focus();
    onSubmitLookup({ referenceId: referenceId.trim().toUpperCase(), phone: phone.trim() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-[#E4E4E1] bg-white p-6 sm:p-8 space-y-5 shadow-xs"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TextField
          ref={refInput}
          label="رقم المرجع"
          name="trackingReferenceId"
          dir="ltr"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="GB-INSP-123456"
          hint="يبدأ بـ GB-INSP أو GB-CONT أو GB-FIN أو GB-INQ"
          value={referenceId}
          error={errors.referenceId}
          required
          onBlur={() => setErrors((p) => ({ ...p, referenceId: validate().referenceId }))}
          onChange={(e) => {
            setReferenceId(e.target.value);
            if (errors.referenceId) setErrors((p) => ({ ...p, referenceId: undefined }));
          }}
        />
        <TextField
          ref={phoneInput}
          label="رقم الهاتف المسجل في الطلب"
          name="trackingPhone"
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
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full sm:w-auto">
        <Search className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
        <span>{loading ? 'جاري البحث عن الطلب...' : 'تتبع حالة الطلب'}</span>
      </Button>
    </form>
  );
}
