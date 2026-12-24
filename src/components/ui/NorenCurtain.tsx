'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function NorenCurtain() {
  const [isOpen, setIsOpen] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    // Check if user already saw the curtain in this session
    const seen = sessionStorage.getItem('oishi_noren_seen');
    if (!seen) {
      setShouldRender(true);
      // Auto open curtain after 600ms, total duration <= 1.5s
      const timer = setTimeout(() => {
        handleOpen();
      }, 700);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleOpen = () => {
    setIsOpen(true);
    sessionStorage.setItem('oishi_noren_seen', 'true');
    setTimeout(() => {
      setShouldRender(false);
    }, 800);
  };

  if (!shouldRender) return null;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="fixed inset-0 z-50 flex pointer-events-auto"
        >
          {/* Skip Button */}
          <button
            onClick={handleOpen}
            className="absolute top-6 right-6 z-50 bg-washi/90 hover:bg-washi text-sumi text-xs px-3 py-1.5 rounded-full border border-sumi/20 shadow-md backdrop-blur transition-all flex items-center gap-1.5"
          >
            <span>Lewati / Skip</span>
            <span className="text-[10px] opacity-60">✕</span>
          </button>

          {/* Left Curtain Panel */}
          <motion.div
            initial={{ x: 0 }}
            animate={isOpen ? { x: '-100%' } : { x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="w-1/2 h-full bg-[#1E3352] text-washi flex flex-col justify-center items-end pr-6 border-r border-[#15253C] relative shadow-2xl"
          >
            {/* Traditional slit slit rope header */}
            <div className="absolute top-0 left-0 right-0 h-8 bg-[#15253C] flex justify-around items-center px-4">
              <div className="w-8 h-2 bg-[#C5A059] rounded-sm opacity-60"></div>
              <div className="w-8 h-2 bg-[#C5A059] rounded-sm opacity-60"></div>
            </div>
            <div className="text-right tracking-widest select-none">
              <div className="text-5xl md:text-7xl font-serif text-[#F4EFE4] font-bold">美</div>
              <div className="text-xs uppercase tracking-widest text-[#C5A059] mt-2">Oishi</div>
            </div>
          </motion.div>

          {/* Right Curtain Panel */}
          <motion.div
            initial={{ x: 0 }}
            animate={isOpen ? { x: '100%' } : { x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="w-1/2 h-full bg-[#1E3352] text-washi flex flex-col justify-center items-start pl-6 border-l border-[#15253C] relative shadow-2xl"
          >
            <div className="absolute top-0 left-0 right-0 h-8 bg-[#15253C] flex justify-around items-center px-4">
              <div className="w-8 h-2 bg-[#C5A059] rounded-sm opacity-60"></div>
              <div className="w-8 h-2 bg-[#C5A059] rounded-sm opacity-60"></div>
            </div>
            <div className="text-left tracking-widest select-none">
              <div className="text-5xl md:text-7xl font-serif text-[#F4EFE4] font-bold">味</div>
              <div className="text-xs uppercase tracking-widest text-[#C5A059] mt-2">Restaurant</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
