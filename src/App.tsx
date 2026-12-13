import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { ContractBookingPage } from './pages/ContractBookingPage';
import { HomePage } from './pages/HomePage';
import { InspectionBookingPage } from './pages/InspectionBookingPage';
import { NewCarsPage } from './pages/NewCarsPage';
import { UsedCarsPage } from './pages/UsedCarsPage';
import { VehicleDetailsPage } from './pages/VehicleDetailsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 text-center">
      <h1 className="text-3xl font-bold text-[#D4BD82]">{title}</h1>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/new-cars" element={<NewCarsPage />} />
          <Route path="/used-cars" element={<UsedCarsPage />} />
          <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />
          <Route
            path="/booking/inspection/:vehicleId?"
            element={<InspectionBookingPage />}
          />
          <Route
            path="/booking/contract/:vehicleId?"
            element={<ContractBookingPage />}
          />
          <Route path="/about" element={<PlaceholderPage title="من نحن" />} />
          <Route path="/services" element={<PlaceholderPage title="ماذا نقدم" />} />
          <Route path="/contact" element={<PlaceholderPage title="تواصل معنا" />} />
          <Route path="/auth/login" element={<PlaceholderPage title="تسجيل الدخول" />} />
          <Route path="/auth/register" element={<PlaceholderPage title="إنشاء حساب" />} />
          <Route path="/account" element={<PlaceholderPage title="حسابي" />} />
          <Route path="*" element={<PlaceholderPage title="الصفحة غير موجودة" />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}
