/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Heart, User, Sparkles, Menu, X, Shield, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  cartCount: number;
  wishlistCount: number;
  openMiniCart: () => void;
  user?: any;
  onLogin?: () => void;
  onLogout?: () => void;
}

export default function Navbar({
  currentTab,
  setCurrentTab,
  cartCount,
  wishlistCount,
  openMiniCart,
  user,
  onLogin,
  onLogout
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [announcementIndex, setAnnouncementIndex] = useState(0);

  const announcements = [
    "🔥 SPECIAL TEAM OFFERS: Get 15% off orders of 12+ shirts with code 'TEAM15'",
    "⚡ NEXT-GENERATION AI PRINTING: Fully custom designs from text prompts",
    "🌍 FREE SHIPPING on custom garment orders over $75"
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);

    const announcementTimer = setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % announcements.length);
    }, 5000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(announcementTimer);
    };
  }, []);

  const navLinks = [
    { name: 'Home', tab: 'home' },
    { name: 'Shop', tab: 'shop' },
    { name: 'Design Your Shirt', tab: 'designer', highlight: true },
    { name: 'Collections', tab: 'collections' },
    { name: 'FAQ', tab: 'faq' },
    { name: 'About Us', tab: 'about' }
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* Announcement Bar */}
      <div className="bg-[#111111] text-white text-xs py-2 px-4 font-mono overflow-hidden text-center select-none relative h-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={announcementIndex}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{announcements[announcementIndex]}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main Header Container */}
      <nav
        id="navbar-nav"
        className={`w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100 py-3'
            : 'bg-white/60 backdrop-blur-sm border-b border-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          {/* Logo element with T-shirt outline icon */}
          <div
            id="nav-logo"
            onClick={() => { setCurrentTab('home'); setIsMobileMenuOpen(false); }}
            className="flex items-center gap-2 cursor-pointer select-none group"
          >
            <div className="relative w-8 h-8 flex items-center justify-center bg-[#111111] rounded-lg overflow-hidden group-hover:scale-105 transition-transform">
              {/* Minimal SVG t-shirt silhouette inside logo icon */}
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.62 1.96V7a9 9 0 009 9h2a9 9 0 009-9V5.42a2 2 0 00-1.62-1.96z"/>
              </svg>
            </div>
            <div className="flex items-center">
              <span className="text-xl font-bold tracking-tight text-[#111111]">PrintCraft<span className="text-[#2563EB]">Studio</span></span>
            </div>
          </div>

          {/* Desktop Navigation Link options */}
          <div id="desktop-links" className="hidden md:flex items-center gap-8 text-sm font-medium">
            {navLinks.map((link) => (
              <button
                key={link.tab}
                id={`nav-link-${link.tab}`}
                onClick={() => setCurrentTab(link.tab)}
                className={`relative px-1.5 py-1 text-sm font-medium tracking-tight transition-all duration-200 cursor-pointer ${
                  link.highlight
                    ? 'text-[#2563EB] font-bold bg-blue-50 rounded-xl px-3.5 py-1.5 hover:bg-blue-100'
                    : currentTab === link.tab
                    ? 'text-[#111111] font-semibold'
                    : 'text-gray-500 hover:text-[#111111]'
                }`}
              >
                {link.name}
                {currentTab === link.tab && !link.highlight && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB] rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Right Menu Icons */}
          <div id="right-menu-actions" className="flex items-center gap-2 sm:gap-4">
            
            {/* Wishlist Button */}
            <button
              id="wishlist-toggle-btn"
              onClick={() => setCurrentTab('profile')}
              className="p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 rounded-xl transition-all relative cursor-pointer"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold font-mono">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Account Dashboard Shortcut / Google Login */}
            {user ? (
              <div className="flex items-center gap-2">
                <button
                  id="account-toggle-btn"
                  onClick={() => setCurrentTab('profile')}
                  className="w-8 h-8 rounded-full border border-blue-200 overflow-hidden hover:ring-2 hover:ring-blue-500 transition-all cursor-pointer"
                  title={`${user.displayName || 'Creator'} Account`}
                >
                  <img
                    src={user.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80"}
                    alt="User profile"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
                <button
                  onClick={onLogout}
                  className="hidden sm:inline text-[10px] font-mono uppercase tracking-wider font-bold text-gray-400 hover:text-red-500 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                id="account-login-btn"
                onClick={onLogin}
                className="p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                title="Sign in with Google"
              >
                <User className="w-5 h-5" />
                <span className="hidden lg:inline text-xs font-bold font-sans">Login</span>
              </button>
            )}

            {/* Shopping Cart Drawer Trigger */}
            <button
              id="shopping-cart-nav-btn"
              onClick={openMiniCart}
              className="p-2 bg-gray-950 text-white hover:bg-gray-800 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer select-none"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              <span className="text-xs font-mono font-bold px-0.5 hidden sm:inline">{cartCount}</span>
            </button>

            {/* Mobile Hamburger Drawer Menu Toggle */}
            <button
              id="mobile-drawer-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 rounded-xl md:hidden transition-all cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Overlay navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 shadow-xl overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2 flex flex-col">
              {navLinks.map((link) => (
                <button
                  key={link.tab}
                  id={`mobile-link-${link.tab}`}
                  onClick={() => {
                    setCurrentTab(link.tab);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-3 px-4 rounded-xl text-sm font-medium tracking-tight flex items-center justify-between cursor-pointer transition-colors ${
                    link.highlight
                      ? 'bg-blue-50 text-blue-700 font-bold'
                      : currentTab === link.tab
                      ? 'bg-gray-50 text-gray-900 font-bold'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <span>{link.name}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
