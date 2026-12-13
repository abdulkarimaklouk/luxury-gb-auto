import { BrowserRouter, Route, Routes } from 'react-router-dom';

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0E0E10] text-[#F4F3EF]">
      <h1 className="text-3xl font-bold text-[#D4BD82]">{title}</h1>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PlaceholderPage title="Luxury GB Auto" />} />
        <Route path="/new-cars" element={<PlaceholderPage title="السيارات الجديدة" />} />
        <Route path="/used-cars" element={<PlaceholderPage title="السيارات المستعملة" />} />
        <Route path="/vehicles/:id" element={<PlaceholderPage title="تفاصيل السيارة" />} />
        <Route path="/booking/inspection/:vehicleId?" element={<PlaceholderPage title="حجز معاينة" />} />
        <Route path="/booking/contract/:vehicleId?" element={<PlaceholderPage title="حجز موعد للعقد" />} />
        <Route path="/about" element={<PlaceholderPage title="من نحن" />} />
        <Route path="/services" element={<PlaceholderPage title="ماذا نقدم" />} />
        <Route path="/contact" element={<PlaceholderPage title="تواصل معنا" />} />
        <Route path="/auth/login" element={<PlaceholderPage title="تسجيل الدخول" />} />
        <Route path="/auth/register" element={<PlaceholderPage title="إنشاء حساب" />} />
        <Route path="/account" element={<PlaceholderPage title="حسابي" />} />
        <Route path="*" element={<PlaceholderPage title="الصفحة غير موجودة" />} />
      </Routes>
    </BrowserRouter>
  );
}
