import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { CartProvider } from '@/context/CartContext';
import NorenCurtain from '@/components/ui/NorenCurtain';
import NavbarWrapper from '@/components/layout/NavbarWrapper';
import Footer from '@/components/layout/Footer';
import MobileStickyBar from '@/components/layout/MobileStickyBar';
import CartDrawer from '@/components/cart/CartDrawer';

export const metadata: Metadata = {
  title: 'Oishi Restaurant (美味しい) — Restoran Jepang Tradisional Halal',
  description: 'Pengalaman bersantap Jepang tradisional otentik berakar pada konsep Ma. Nikmati ramen, sushi, donburi halal, reservasi meja, dan pesan antar mandiri.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col bg-washi text-sumi antialiased selection:bg-kogane/20 selection:text-sumi">
        <LanguageProvider>
          <CartProvider>
            {/* Noren entrance curtain on initial entry */}
            <NorenCurtain />

            {/* Navigation Bar with Cart Badge */}
            <NavbarWrapper />

            {/* Main Page Content */}
            <main className="flex-1">{children}</main>

            {/* Slide-over Cart Drawer */}
            <CartDrawer />

            {/* Traditional Footer */}
            <Footer />

            {/* Sticky Quick Action Bar on Mobile Viewports */}
            <MobileStickyBar />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
