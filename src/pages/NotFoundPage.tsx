import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-24 text-center space-y-6">
      <p
        className="text-5xl font-bold text-[#C5A059]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        404
      </p>
      <h1 className="text-3xl font-bold text-[#0A0A0A]">الصفحة غير موجودة</h1>
      <p className="text-sm sm:text-base text-[#52525B] max-w-lg mx-auto">
        الرابط الذي تحاول الوصول إليه غير متاح. يمكنك العودة إلى الصفحة الرئيسية أو تصفح السيارات
        الجديدة والمستعملة.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Button to="/" variant="primary">
          <span>الصفحة الرئيسية</span>
        </Button>
        <Button to="/new-cars" variant="secondary">
          <span>السيارات الجديدة</span>
        </Button>
        <Button to="/used-cars" variant="secondary">
          <span>السيارات المستعملة</span>
        </Button>
      </div>
    </section>
  );
}
