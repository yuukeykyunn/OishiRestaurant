import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import NorenCurtain from '@/components/ui/NorenCurtain';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MobileStickyBar from '@/components/layout/MobileStickyBar';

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
          {/* Noren entrance curtain on initial entry */}
          <NorenCurtain />

          {/* Navigation Bar */}
          <Navbar />

          {/* Main Page Content */}
          <main className="flex-1">{children}</main>

          {/* Traditional Footer */}
          <Footer />

          {/* Sticky Quick Action Bar on Mobile Viewports */}
          <MobileStickyBar />
        </LanguageProvider>
      </body>
    </html>
  );
}
