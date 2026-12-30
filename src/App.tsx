import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CompareProvider } from './context/CompareContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ComparePage } from './pages/ComparePage';
import { ContactPage } from './pages/ContactPage';
import { ContractBookingPage } from './pages/ContractBookingPage';
import { HomePage } from './pages/HomePage';
import { InspectionBookingPage } from './pages/InspectionBookingPage';
import { LoginPage } from './pages/LoginPage';
import { NewCarsPage } from './pages/NewCarsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RegisterPage } from './pages/RegisterPage';
import { ServicesPage } from './pages/ServicesPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { UsedCarsPage } from './pages/UsedCarsPage';
import { VehicleDetailsPage } from './pages/VehicleDetailsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { user } = useAuth();

  return (
    <MainLayout customerName={user?.fullName ?? null} isAdmin={user?.role === 'admin'}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/new-cars" element={<NewCarsPage />} />
        <Route path="/used-cars" element={<UsedCarsPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />
        <Route
          path="/booking/inspection/:vehicleId?"
          element={
            <InspectionBookingPage
              defaultCustomerName={user?.fullName}
              defaultCustomerPhone={user?.phone}
              defaultCustomerEmail={user?.email}
            />
          }
        />
        <Route
          path="/booking/contract/:vehicleId?"
          element={
            <ContractBookingPage
              defaultCustomerName={user?.fullName}
              defaultCustomerPhone={user?.phone}
              defaultCustomerEmail={user?.email}
            />
          }
        />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </MainLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <CompareProvider>
            <ScrollToTop />
            <AppShell />
          </CompareProvider>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
