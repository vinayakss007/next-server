'use client';
import Link from 'next/link';
import { useState } from 'react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-luxury-black/90 backdrop-blur-md border-b border-gold-500/10">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-gold rounded-full flex items-center justify-center">
            <span className="text-luxury-black font-bold text-sm">L</span>
          </div>
          <span className="font-serif text-xl font-bold tracking-wider text-white">
            LUXE <span className="luxury-gradient-text">ELITE</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-sm text-gray-300 hover:text-gold-500 transition-colors tracking-wide uppercase">Home</Link>
          <Link href="/services" className="text-sm text-gray-300 hover:text-gold-500 transition-colors tracking-wide uppercase">Services</Link>
          <Link href="/about" className="text-sm text-gray-300 hover:text-gold-500 transition-colors tracking-wide uppercase">About</Link>
          <Link href="/contact" className="text-sm text-gray-300 hover:text-gold-500 transition-colors tracking-wide uppercase">Contact</Link>
          <Link href="/inquiry" className="luxury-button text-xs">Request Service</Link>
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-gold-500">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-luxury-dark border-t border-gold-500/10 px-6 py-4 space-y-4">
          <Link href="/" onClick={() => setIsOpen(false)} className="block text-sm text-gray-300 hover:text-gold-500 tracking-wide uppercase">Home</Link>
          <Link href="/services" onClick={() => setIsOpen(false)} className="block text-sm text-gray-300 hover:text-gold-500 tracking-wide uppercase">Services</Link>
          <Link href="/about" onClick={() => setIsOpen(false)} className="block text-sm text-gray-300 hover:text-gold-500 tracking-wide uppercase">About</Link>
          <Link href="/contact" onClick={() => setIsOpen(false)} className="block text-sm text-gray-300 hover:text-gold-500 tracking-wide uppercase">Contact</Link>
          <Link href="/inquiry" onClick={() => setIsOpen(false)} className="luxury-button inline-block text-xs">Request Service</Link>
        </div>
      )}
    </nav>
  );
}
