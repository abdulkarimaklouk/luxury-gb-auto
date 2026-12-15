import { useId, useRef, useState } from 'react';
import { Eye, EyeOff, Info, LogIn } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/FormControls';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../services/authService';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/account';
  const headingId = useId();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const validateField = (field: 'email' | 'password', value: string) => {
    if (field === 'email') {
      return isValidEmail(value) ? undefined : 'يُرجى إدخال بريد إلكتروني صحيح.';
    }
    return value.length > 0 ? undefined : 'يُرجى إدخال كلمة المرور.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors = {
      email: validateField('email', email),
      password: validateField('password', password),
    };
    setFieldErrors(nextErrors);

    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    const res = await login({ email, password });
    setSubmitting(false);
    if (res.ok) {
      navigate(redirectTarget, { replace: true });
    } else {
      setSubmitError(res.error ?? 'تعذر تسجيل الدخول.');
    }
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A] py-12 sm:py-20">
      <div className="mx-auto max-w-lg px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
            <span className="h-[1.5px] w-5 bg-[#C5A059]" aria-hidden="true" />
            <span>بوابة العميل التجريبية</span>
          </span>
          <h1 id={headingId} className="text-3xl font-bold text-[#0A0A0A]">
            تسجيل الدخول
          </h1>
          <p className="text-sm text-[#52525B]">
            سجل دخولك لمتابعة طلبات المعاينة ومواعيد التعاقد المسجلة على متصفحك.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E4E1] bg-white p-4 flex items-start gap-3 text-xs text-[#52525B]">
          <Info className="h-4 w-4 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            تسجيل الدخول مرتبط بخادم <strong className="text-[#0A0A0A]">Luxury GB Auto API</strong>{' '}
            بمصادقة JWT آمنة لحفظ حسابك ومتابعة حجوزات المعاينة والتعاقد.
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
            ref={emailRef}
            label="البريد الإلكتروني"
            name="email"
            type="email"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            placeholder="name@example.com"
            value={email}
            error={fieldErrors.email}
            required
            onBlur={() =>
              setFieldErrors((prev) => ({ ...prev, email: validateField('email', email) }))
            }
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
          />

          <TextField
            ref={passwordRef}
            label="كلمة المرور"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            dir="ltr"
            value={password}
            error={fieldErrors.password}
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
            onBlur={() =>
              setFieldErrors((prev) => ({
                ...prev,
                password: validateField('password', password),
              }))
            }
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
          />

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
            <LogIn className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
            <span>{submitting ? 'جاري تسجيل الدخول...' : 'دخول إلى الحساب'}</span>
          </Button>

          <p className="text-center text-sm text-[#52525B] pt-2">
            ليس لديك حساب تجريبي بعد؟{' '}
            <Link to="/auth/register" className="text-[#0A0A0A] font-semibold hover:underline">
              إنشاء حساب جديد
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
