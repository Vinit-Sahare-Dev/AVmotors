import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingWidgets } from './components/FloatingWidgets';
import { HomePage } from './pages/HomePage';
import { BuyCarsPage } from './pages/BuyCarsPage';
import { CarDetailsPage } from './pages/CarDetailsPage';
import { SellCarPage } from './pages/SellCarPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { ComparePage } from './pages/ComparePage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/buy-cars" element={<BuyCarsPage />} />
              <Route path="/cars/:slug" element={<CarDetailsPage />} />
              <Route path="/sell-your-car" element={<SellCarPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
            </Routes>
          </main>
          <Footer />
          <FloatingWidgets />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
};

export default App;
