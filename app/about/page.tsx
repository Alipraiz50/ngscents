"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
// 1. Keep dynamic import
import dynamic from 'next/dynamic';
import { 
  ShoppingBag, Menu, X, ArrowRight, Star, Heart, Globe, 
  Instagram, Phone, Mail 
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

// 2. REMOVED: import { Button } from '@/components/SharedUI';
// We removed the static import to stop the build from crashing.

// 3. Keep CheckoutDrawer Dynamic (Safe)
const CheckoutDrawer = dynamic(
  () => import('@/components/SharedUI').then((mod) => mod.CheckoutDrawer),
  { ssr: false }
);

/* eslint-disable @next/next/no-img-element */

const THEME = {
  fonts: { heading: "font-serif", body: "font-sans" },
  colors: { primary: '#884A54', text: '#1A1A1A' }
};

// --- 4. ADDED: Local Button Component (Safe from Payment Libs) ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'white';
}

const Button = ({ children, variant = 'primary', className = '', ...props }: ButtonProps) => {
  const base = "px-6 py-3 md:px-8 md:py-4 transition-all duration-500 font-medium tracking-[0.15em] text-xs uppercase relative overflow-hidden group";
  const variants: Record<string, string> = {
    primary: `bg-[#884A54] text-white hover:bg-[#6d3b43]`,
    outline: `border border-[#884A54] text-[#884A54] hover:bg-[#884A54] hover:text-white`,
    white: `bg-white text-[#1A1A1A] hover:bg-gray-100`
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </button>
  );
};

// --- Reused Navbar ---
const Navbar = () => {
  const { cart, setCheckoutOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'bg-white/95 backdrop-blur-md py-3 shadow-sm' : 'bg-transparent py-4 md:py-6'}`}>
        <div className="container mx-auto px-6 lg:px-12 flex justify-between items-center">
          <button className="md:hidden" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="text-[#1A1A1A]" />
          </button>

          <div className="flex-1 md:flex-none text-center md:text-left">
            <Link href="/">
              <img src="/scents.png" alt="ScentPlusNg Logo" className="h-6 md:h-10 mx-auto md:mx-0 object-contain cursor-pointer" />
            </Link>
          </div>

          <div className="hidden md:flex gap-10 text-xs font-medium tracking-[0.15em] text-[#1A1A1A] uppercase">
            <Link href="/" className="hover:text-[#884A54] transition-colors">Home</Link>
            <Link href="/#shop" className="hover:text-[#884A54] transition-colors">Shop</Link>
            <Link href="/about" className="text-[#884A54] transition-colors">About</Link>
            <Link href="/#howtoorder" className="hover:text-[#884A54] transition-colors">How to Order</Link>
            <Link href="/#contact" className="hover:text-[#884A54] transition-colors">Contact</Link>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <div className="relative cursor-pointer group" onClick={() => setCheckoutOpen(true)}>
              <ShoppingBag size={20} className="text-[#1A1A1A] group-hover:text-[#884A54] transition-colors" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#884A54] text-white text-[9px] w-3.5 h-3.5 flex items-center justify-center rounded-full">
                  {cart.length}
                </span>
              )}
            </div>
            
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white z-[60] flex flex-col items-center justify-center space-y-8"
          >
            <button className="absolute top-6 right-6" onClick={() => setMobileMenuOpen(false)}><X size={24} /></button>
            <Link href="/" className="text-2xl font-serif text-[#1A1A1A]" onClick={() => setMobileMenuOpen(false)}>Home</Link>
            <Link href="/about" className="text-2xl font-serif text-[#884A54]" onClick={() => setMobileMenuOpen(false)}>About</Link>
             <Link href="/#shop" className="text-2xl font-serif text-[#1A1A1A]" onClick={() => setMobileMenuOpen(false)}>Shop</Link>
            <Link href="/#contact" className="text-2xl font-serif text-[#884A54]" onClick={() => setMobileMenuOpen(false)}>Contact</Link>
            <Link href="/#howtoorder" className="text-2xl font-serif text-[#884A54]" onClick={() => setMobileMenuOpen(false)}>How To Order</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// --- Reused Footer ---
const Footer = () => (
  <footer className="bg-[#1A1A1A] text-white pt-24 pb-12">
    <div className="container mx-auto px-6 lg:px-12">
      <div className="grid md:grid-cols-12 gap-12 border-b border-gray-800 pb-16">
        
        <div className="md:col-span-4 space-y-6 text-center md:text-left">
          <Link href="/">
             <img src="/scents.png" alt="ScentPlusNg Logo" className="h-10 invert brightness-0 filter mx-auto md:mx-0 cursor-pointer" />
          </Link>
          <p className="text-gray-500 text-sm leading-relaxed max-w-sm mx-auto md:mx-0">
            Redefining luxury fragrance in Nigeria. Authentic, curated, and delivered with elegance.
          </p>
        </div>

        <div className="md:col-span-2 text-center md:text-left">
          <h4 className="font-bold mb-6 uppercase tracking-[0.2em] text-xs text-[#884A54]">Explore</h4>
          <div className="flex flex-col space-y-4 text-sm text-gray-400">
            <Link href="/#shop" className="hover:text-white transition-colors cursor-pointer">Perfumes</Link>
            <Link href="/#shop" className="hover:text-white transition-colors cursor-pointer">Home Scents</Link>
            <Link href="/#shop" className="hover:text-white transition-colors cursor-pointer">Body Mists</Link>
          </div>
        </div>
        
        <div className="md:col-span-2 text-center md:text-left">
          <h4 className="font-bold mb-6 uppercase tracking-[0.2em] text-xs text-[#884A54]">Company</h4>
          <div className="flex flex-col space-y-4 text-sm text-gray-400">
            <Link href="/about" className="hover:text-white transition-colors cursor-pointer">About</Link>
            <Link href="/#howtoorder" className="hover:text-white transition-colors cursor-pointer">How to Order</Link>
            
          </div>
        </div>

        <div className="md:col-span-4 text-center md:text-left">
           <h4 className="font-bold mb-6 uppercase tracking-[0.2em] text-xs text-[#884A54]">Newsletter</h4>
           <p className="text-gray-500 text-sm mb-4">Subscribe for exclusive offers and scent notes.</p>
           <div className="flex border-b border-gray-700 pb-2">
             <input type="email" placeholder="Email Address" className="bg-transparent w-full outline-none text-white placeholder-gray-600" />
             <button className="uppercase text-xs font-bold text-white hover:text-[#884A54]">Join</button>
           </div>
           <div className="flex gap-6 mt-8 justify-center md:justify-start">
              <Instagram className="text-gray-400 hover:text-white transition-colors" size={20} />
              <Phone className="text-gray-400 hover:text-white transition-colors" size={20} />
              <Mail className="text-gray-400 hover:text-white transition-colors" size={20} />
           </div>
        </div>
      </div>
      <div className="pt-12 flex flex-col md:flex-row justify-between items-center text-xs text-gray-600 text-center md:text-left">
        <p>&copy; 2025 ScentPlusNg. All rights reserved.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
           
           <span>Privacy Policy</span>
           <span>Terms of Service</span>
        </div>
      </div>
    </div>
  </footer>
);

export default function AboutPage() {
  return (
    <div className={`bg-white min-h-screen text-[#1A1A1A] ${THEME.fonts.body} selection:bg-[#884A54] selection:text-white`}>
      <Navbar />
      <CheckoutDrawer />

      <main>
        {/* --- Header Section --- */}
        <section className="pt-32 pb-16 md:pt-48 md:pb-32 px-6 lg:px-12 bg-[#F9F5F6]">
          <div className="container mx-auto text-center max-w-4xl">
            <motion.span 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="text-[#884A54] uppercase tracking-[0.25em] text-xs font-bold"
            >
              Since 2020
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className={`text-4xl md:text-6xl lg:text-7xl ${THEME.fonts.heading} mt-6 mb-8 leading-tight text-gray-900`}
            >
              We believe scent is the ultimate <span className="italic text-[#884A54]">signature.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="text-base md:text-lg text-gray-500 font-light leading-relaxed px-4 md:px-0"
            >
              ScentPlusNg was born from a passion for storytelling through fragrance. 
              We bridge the gap between global luxury perfumery and the Nigerian enthusiast, 
              curating scents that leave a lasting impression.
            </motion.p>
          </div>
        </section>

        {/* --- Split Image/Text Section --- */}
        <section className="py-16 md:py-24 px-6 lg:px-12">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center">
              {/* Image Column */}
              <div className="relative h-[400px] md:h-[600px] overflow-hidden rounded-t-[150px] md:rounded-t-[200px] bg-gray-100 shadow-xl">
                <img src="/perf.jpg" alt="Our Founder" className="w-full h-full object-cover hover:scale-105 transition-transform duration-[2s]" />
              </div>
              
              {/* Text Column */}
              <div className="space-y-6 md:space-y-8 text-center md:text-left">
                <h2 className={`text-3xl md:text-4xl ${THEME.fonts.heading}`}>The Curator&apos;s Touch</h2>
                <div className="w-12 h-1 bg-[#884A54] mx-auto md:mx-0" />
                <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                  &quot;I started ScentPlusNg because I was tired of uncertain quality and overpriced bottles. 
                  I wanted to create a destination where Nigerians could shop with absolute confidence.&quot;
                </p>
                <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                  Every bottle in our collection is hand-selected. We check batch codes, verify supply chains, 
                  and ensure that what you spray is exactly what the perfumer intended. It&apos;s not just business; it&apos;s personal.
                </p>
                <div>
                   <p className={`text-lg md:text-xl ${THEME.fonts.heading} font-bold`}>Amina Ali</p>
                   <p className="text-xs uppercase tracking-widest text-gray-500 mt-1">Founder & Creative Director</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- Values Grid --- */}
        <section className="py-16 md:py-24 bg-[#1A1A1A] text-white">
          <div className="container mx-auto px-6 lg:px-12">
            <div className="text-center mb-12 md:mb-16">
               <h2 className={`text-2xl md:text-3xl ${THEME.fonts.heading}`}>Our Core Values</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
              <div className="text-center space-y-4 p-6 md:p-8 border border-white/10 hover:border-[#884A54] transition-colors duration-500 rounded-lg">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto text-[#884A54]">
                  <Star size={24} />
                </div>
                <h3 className="text-lg md:text-xl font-serif">Authenticity First</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  We have a zero-tolerance policy for fakes. Every product is 100% original, sourced directly from manufacturers or authorized distributors.
                </p>
              </div>
              <div className="text-center space-y-4 p-6 md:p-8 border border-white/10 hover:border-[#884A54] transition-colors duration-500 rounded-lg">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto text-[#884A54]">
                  <Globe size={24} />
                </div>
                <h3 className="text-lg md:text-xl font-serif">Global Access</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  From Paris to Dubai, we bring the world&apos;s most coveted scents to your doorstep in Lagos, Abuja, and Port Harcourt.
                </p>
              </div>
              <div className="text-center space-y-4 p-6 md:p-8 border border-white/10 hover:border-[#884A54] transition-colors duration-500 rounded-lg">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto text-[#884A54]">
                  <Heart size={24} />
                </div>
                <h3 className="text-lg md:text-xl font-serif">Customer Love</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  We believe in building relationships, not just sales. Our support team is dedicated to helping you find your signature scent.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* --- CTA Section --- */}
        <section className="py-24 md:py-32 container mx-auto px-6 text-center">
           <h2 className={`text-3xl md:text-5xl ${THEME.fonts.heading} mb-8 text-gray-900`}>Ready to find your scent?</h2>
           <Link href="/#shop">
             <Button>Explore The Collection <ArrowRight size={16} /></Button>
           </Link>
        </section>

      </main>

      <Footer />
    </div>
  );
}