import React, { useState } from 'react';
import { ShoppingBag, Search, User, LogOut, LayoutDashboard, ShoppingCart, UserCheck, Menu as MenuIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar({ onOpenAuth, onSearchChange, searchTerm, currentPage, setCurrentPage }) {
  const { user, logout, isAdmin } = useAuth();
  const { totalItemsCount, setIsCartOpen } = useCart();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-emerald-100 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div 
            onClick={() => handleNavClick('home')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <img 
              src="/logo_syafa.jpg" 
              alt="Syafa Salad & Juice Logo" 
              className="w-12 h-12 rounded-2xl object-cover shadow-md border border-emerald-200 group-hover:scale-105 transition"
            />
            <div>
              <span className="text-xl font-extrabold bg-gradient-to-r from-brand-700 via-brand-600 to-accent-600 bg-clip-text text-transparent tracking-tight">
                SYAFA SALAD
              </span>
              <span className="block text-xs font-semibold text-accent-600 tracking-widest uppercase">
                & JUS SEGAR
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {[
              { id: 'home', label: 'Home' },
              { id: 'menu', label: 'Menu & Produk' },
              { id: 'promo', label: 'Promo Spesial' },
              { id: 'about', label: 'Tentang Kami' },
              { id: 'contact', label: 'Kontak' },
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  currentPage === link.id
                    ? 'bg-brand-50 text-brand-700 font-bold'
                    : 'text-slate-600 hover:text-brand-600 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-3">
            
            {/* Realtime Search Input (when on Menu page or header quick search) */}
            <div className="relative hidden lg:block w-48 xl:w-64">
              <input
                type="text"
                placeholder="Cari salad atau jus..."
                value={searchTerm || ''}
                onChange={(e) => {
                  if (onSearchChange) onSearchChange(e.target.value);
                  if (currentPage !== 'menu') setCurrentPage('menu');
                }}
                className="w-full pl-9 pr-4 py-2 bg-slate-100/80 border border-slate-200 rounded-full text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-2xl bg-brand-50 hover:bg-brand-100 text-brand-700 transition group"
              title="Keranjang Belanja"
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-accent-500 text-white text-[11px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                  {totalItemsCount}
                </span>
              )}
            </button>

            {/* User Account / Profile Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 pl-2 pr-4 py-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition"
                >
                  {isAdmin ? (
                    <img src="/admin_avatar.jpg" alt="Admin Avatar" className="w-8 h-8 rounded-full object-cover border border-amber-300 shadow-xs" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div 
                    onMouseLeave={() => setDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2"
                  >
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-xs text-slate-400 font-medium">Masuk sebagai</p>
                      <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                      <span className={`inline-block mt-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        isAdmin ? 'bg-amber-100 text-amber-800' : 'bg-brand-100 text-brand-800'
                      }`}>
                        {user.role}
                      </span>
                    </div>

                    {isAdmin && (
                      <button
                        onClick={() => {
                          setCurrentPage('admin-dashboard');
                          setDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700 font-medium flex items-center space-x-2.5 transition"
                      >
                        <LayoutDashboard className="w-4 h-4 text-brand-600" />
                        <span>Admin Dashboard</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setCurrentPage('user-dashboard');
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700 font-medium flex items-center space-x-2.5 transition"
                    >
                      <UserCheck className="w-4 h-4 text-brand-600" />
                      <span>Pesanan & Profil Saya</span>
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                        setCurrentPage('home');
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 font-medium flex items-center space-x-2.5 transition border-t border-slate-100 mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar (Logout)</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-700 hover:to-brand-800 text-white font-bold text-sm shadow-md shadow-brand-600/20 hover:shadow-lg transition transform hover:-translate-y-0.5"
              >
                Masuk / Daftar
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3 shadow-lg">
          <div className="mb-3">
            <input
              type="text"
              placeholder="Cari jus atau salad..."
              value={searchTerm || ''}
              onChange={(e) => {
                if (onSearchChange) onSearchChange(e.target.value);
                if (currentPage !== 'menu') setCurrentPage('menu');
              }}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {[
            { id: 'home', label: 'Home' },
            { id: 'menu', label: 'Menu & Produk' },
            { id: 'promo', label: 'Promo Spesial' },
            { id: 'about', label: 'Tentang Kami' },
            { id: 'contact', label: 'Kontak' },
          ].map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition ${
                currentPage === link.id ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
