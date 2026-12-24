'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Menu as MenuIcon, X, Globe } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface NavbarProps {
  cartCount?: number;
  onOpenCart?: () => void;
}

export default function Navbar({ cartCount = 0, onOpenCart }: NavbarProps) {
  const { locale, setLocale, t } = useLanguage();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/', label: t('nav.home', 'Beranda') },
    { href: '/menu', label: t('nav.menu', 'Menu Digital') },
    { href: '/reservasi', label: t('nav.reservation', 'Reservasi Meja') },
    { href: '/pesan-antar', label: t('nav.delivery', 'Pesan Antar') },
    { href: '/#cerita', label: t('nav.story', 'Cerita Resto') },
    { href: '/#lokasi', label: t('nav.location', 'Lokasi & Jam') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-washi/95 backdrop-blur-md border-b border-sumi/10 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded bg-nila flex items-center justify-center text-washi font-serif text-xl font-bold shadow group-hover:bg-nila-light transition-colors">
              美味
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl font-bold text-sumi tracking-wider">
                Oishi Restaurant
              </span>
              <span className="text-[10px] tracking-widest uppercase text-sumi-muted">
                美味しい · Authentic Japanese
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors hover:text-vermilion relative py-1 ${
                    isActive ? 'text-vermilion font-semibold' : 'text-sumi'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-vermilion rounded-full"></span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons: Language Toggle & Cart */}
          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="flex items-center bg-washi-light border border-sumi/15 rounded-full p-1 text-xs">
              <button
                type="button"
                onClick={() => setLocale('id')}
                className={`px-2 py-0.5 rounded-full font-medium transition-colors ${
                  locale === 'id' ? 'bg-nila text-washi shadow-xs' : 'text-sumi-muted hover:text-sumi'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`px-2 py-0.5 rounded-full font-medium transition-colors ${
                  locale === 'en' ? 'bg-nila text-washi shadow-xs' : 'text-sumi-muted hover:text-sumi'
                }`}
              >
                EN
              </button>
            </div>

            {/* Cart Trigger Button */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Keranjang Belanja"
              className="relative p-2 text-sumi hover:text-vermilion transition-colors rounded-full hover:bg-sumi/5 active:scale-95"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-vermilion text-washi text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-scale">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-sumi hover:text-nila transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-washi border-b border-sumi/15 px-4 pt-2 pb-6 space-y-3 animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-medium text-sumi hover:text-vermilion border-b border-sumi/5"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-xs font-medium text-sumi-muted hover:text-sumi"
          >
            🔒 {t('nav.admin', 'Panel Staf')}
          </Link>
        </div>
      )}
    </header>
  );
}
