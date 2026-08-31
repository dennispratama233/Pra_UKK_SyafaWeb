import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';

import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CheckoutPage from './pages/CheckoutPage';
import UserDashboardPage from './pages/UserDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import { NotFoundPage, ForbiddenPage } from './pages/NotFoundPage';

function AppContent() {
  const [currentPage, setCurrentPage] = useState('home');
  const [pageParams, setPageParams] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedProductModal, setSelectedProductModal] = useState(null);

  const { user, isAdmin } = useAuth();

  const handleNavigate = (page, params = {}) => {
    setCurrentPage(page);
    setPageParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-800 font-sans">
      
      {/* Sticky Header Navbar */}
      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        onOpenAuth={() => setIsAuthOpen(true)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* Main Page Content View */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onViewDetail={(product) => setSelectedProductModal(product)}
          />
        )}

        {currentPage === 'menu' && (
          <MenuPage
            initialCategoryId={pageParams.categoryId}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onViewDetail={(product) => setSelectedProductModal(product)}
          />
        )}

        {currentPage === 'promo' && (
          <MenuPage
            initialCategoryId=""
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onViewDetail={(product) => setSelectedProductModal(product)}
          />
        )}

        {currentPage === 'about' && <AboutPage />}

        {currentPage === 'contact' && <ContactPage />}

        {currentPage === 'checkout' && (
          <CheckoutPage
            onOrderSuccess={(orderId) => {
              handleNavigate('user-dashboard');
            }}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {currentPage === 'user-dashboard' && (
          <UserDashboardPage activeTab="orders" />
        )}

        {currentPage === 'admin-dashboard' && (
          isAdmin ? <AdminDashboardPage /> : <ForbiddenPage onGoHome={() => handleNavigate('home')} />
        )}
      </main>

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        onProceedCheckout={() => handleNavigate('checkout')}
      />

      {/* Product Detail Modal */}
      {selectedProductModal && (
        <ProductDetailModal
          product={selectedProductModal}
          onClose={() => setSelectedProductModal(null)}
          onBuyNow={() => handleNavigate('checkout')}
        />
      )}

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Brand Footer */}
      <Footer onNavigate={handleNavigate} />

    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
