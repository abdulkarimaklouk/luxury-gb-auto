import { useId, useRef, useState } from 'react';
import { Eye, EyeOff, Info, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/FormControls';
import { useAuth } from '../context/AuthContext';
import { isValidEgyptianPhone } from '../services/appointmentService';
import { isValidEmail } from '../services/authService';

interface RegisterErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const headingId = useId();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  const validateAll = (): RegisterErrors => {
    const next: RegisterErrors = {};
    if (fullName.trim().length < 3) next.fullName = 'يُرجى إدخال الاسم الكامل (3 أحرف على الأقل).';
    if (!isValidEmail(email)) next.email = 'يُرجى إدخال بريد إلكتروني صحيح.';
    if (!isValidEgyptianPhone(phone)) next.phone = 'يُرجى إدخال رقم هاتف مصري صحيح.';
    if (password.length < 6) next.password = 'كلمة المرور يجب أن لا تقل عن 6 أحرف.';
    if (confirmPassword !== password) next.confirmPassword = 'كلمتا المرور غير متطابقتين.';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const nextErrors = validateAll();
    setErrors(nextErrors);

    if (nextErrors.fullName) return nameRef.current?.focus();
    if (nextErrors.email) return emailRef.current?.focus();
    if (nextErrors.phone) return phoneRef.current?.focus();
    if (nextErrors.password) return passwordRef.current?.focus();
    if (nextErrors.confirmPassword) return confirmRef.current?.focus();

    setSubmitting(true);
    const res = await register({ fullName, email, phone, password });
    setSubmitting(false);
    if (res.ok) {
      navigate('/account', { replace: true });
    } else {
      setSubmitError(res.error ?? 'تعذر إنشاء الحساب.');
    }
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A] py-12 sm:py-16">
      <div className="mx-auto max-w-lg px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
            <span className="h-[1.5px] w-5 bg-[#C5A059]" aria-hidden="true" />
            <span>حساب عميل Luxury GB Auto</span>
          </span>
          <h1 id={headingId} className="text-3xl font-bold text-[#0A0A0A]">
            إنشاء حساب جديد
          </h1>
          <p className="text-sm text-[#52525B]">
            أنشئ حسابك لتعبئة بيانات الحجوزات تلقائياً ومتابعة طلبات المعاينة والتعاقد بسهولة.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E4E1] bg-white p-4 flex items-start gap-3 text-xs text-[#52525B]">
          <Info className="h-4 w-4 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            يتم حفظ حسابك في قاعدة بيانات خادم المعرض بكلمة مرور مشفّرة (bcrypt) وجلسة JWT لتسهيل
            متابعة حجوزاتك.
          </p>
        </div>

        <form
          aria-labelledby={headingId}
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-[#E4E4E1] bg-white p-6 sm:p-8 space-y-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
        >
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
            name="fullName"
            autoComplete="name"
            value={fullName}
            error={errors.fullName}
            required
            onBlur={() => setErrors((p) => ({ ...p, fullName: validateAll().fullName }))}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
            }}
          />

          <TextField
            ref={emailRef}
            label="البريد الإلكتروني"
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            value={email}
            error={errors.email}
            required
            onBlur={() => setErrors((p) => ({ ...p, email: validateAll().email }))}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
          />

          <TextField
            ref={phoneRef}
            label="رقم الهاتف"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="01273872335"
            value={phone}
            error={errors.phone}
            required
            onBlur={() => setErrors((p) => ({ ...p, phone: validateAll().phone }))}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
            }}
          />

          <TextField
            ref={passwordRef}
            label="كلمة المرور"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            dir="ltr"
            hint="6 أحرف على الأقل"
            value={password}
            error={errors.password}
            required
            suffixAction={
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="p-2 text-[#71717A] hover:text-[#0A0A0A] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            }
            onBlur={() => setErrors((p) => ({ ...p, password: validateAll().password }))}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
            }}
          />

          <TextField
            ref={confirmRef}
            label="تأكيد كلمة المرور"
            name="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            dir="ltr"
            value={confirmPassword}
            error={errors.confirmPassword}
            required
            onBlur={() =>
              setErrors((p) => ({ ...p, confirmPassword: validateAll().confirmPassword }))
            }
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirmPassword) {
                setErrors((p) => ({ ...p, confirmPassword: undefined }));
              }
            }}
          />

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
            <UserPlus className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
            <span>{submitting ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}</span>
          </Button>

          <p className="text-center text-sm text-[#52525B] pt-2">
            لديك حساب بالفعل؟{' '}
            <Link to="/auth/login" className="text-[#0A0A0A] font-semibold hover:underline">
              تسجيل الدخول
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
