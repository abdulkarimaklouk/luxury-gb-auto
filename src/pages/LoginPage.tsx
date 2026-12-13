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

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const validateField = (field: 'email' | 'password', value: string) => {
    if (field === 'email') {
      return isValidEmail(value) ? undefined : 'يُرجى إدخال بريد إلكتروني صحيح.';
    }
    return value.length > 0 ? undefined : 'يُرجى إدخال كلمة المرور.';
  };

  const handleSubmit = (e: React.FormEvent) => {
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

    const res = login({ email, password });
    if (res.ok) {
      navigate(redirectTarget, { replace: true });
    } else {
      setSubmitError(res.error ?? 'تعذر تسجيل الدخول.');
    }
  };

  return (
    <div className="bg-[#0E0E10] text-[#F4F3EF] py-12 sm:py-20">
      <div className="mx-auto max-w-lg px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-semibold tracking-wider text-[#D4BD82] uppercase">
            بوابة العميل التجريبية
          </span>
          <h1 id={headingId} className="text-3xl font-bold text-[#F4F3EF]">
            تسجيل الدخول
          </h1>
          <p className="text-sm text-[#B8B4AA]">
            سجل دخولك لمتابعة طلبات المعاينة ومواعيد التعاقد المسجلة على متصفحك.
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4BD82]/30 bg-[#18171C] p-4 flex items-start gap-3 text-xs text-[#B8B4AA]">
          <Info className="h-4 w-4 text-[#D4BD82] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            تنبيه: هذا نظام دخول <strong className="text-[#F4F3EF]">محاكى على الواجهة الأمامية</strong>{' '}
            (بدون خادم خلفي أو حماية إنتاجية) لعرض تجربة حساب العميل محلياً.
          </p>
        </div>

        <form
          aria-labelledby={headingId}
          onSubmit={handleSubmit}
          noValidate
          className="rounded-3xl border border-white/10 bg-[#141418] p-6 sm:p-8 space-y-5"
        >
          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-[#8C1D24] bg-[#8C1D24]/20 px-4 py-3 text-sm text-[#FF9BA3]"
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
                className="p-2 text-[#B8B4AA] hover:text-[#D4BD82] cursor-pointer"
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

          <Button type="submit" variant="primary" size="lg" className="w-full">
            <LogIn className="h-5 w-5" aria-hidden="true" />
            <span>دخول إلى الحساب</span>
          </Button>

          <p className="text-center text-sm text-[#B8B4AA] pt-2">
            ليس لديك حساب تجريبي بعد؟{' '}
            <Link to="/auth/register" className="text-[#D4BD82] font-semibold hover:underline">
              إنشاء حساب جديد
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
