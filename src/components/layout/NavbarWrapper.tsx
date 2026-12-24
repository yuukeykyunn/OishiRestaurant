'use client';

import React from 'react';
import Navbar from './Navbar';
import { useCart } from '@/context/CartContext';

export default function NavbarWrapper() {
  const { itemCount, setIsCartOpen } = useCart();

  return (
    <Navbar
      cartCount={itemCount}
      onOpenCart={() => setIsCartOpen(true)}
    />
  );
}
