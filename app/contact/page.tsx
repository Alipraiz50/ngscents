"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
// 1. ADDED: dynamic import
import dynamic from 'next/dynamic';
import { 
  ShoppingBag, Search, Menu, X, ArrowRight,
  Instagram, Phone, Mail, MapPin, Clock, Filter 
} from 'lucide-react';
import { useStore, Product } from '@/context/StoreContext';

// 2. REMOVED: import { Button, CheckoutDrawer } from '@/components/SharedUI';

// 3. ADDED: Dynamic CheckoutDrawer (Fixes build error)
const CheckoutDrawer = dynamic(
  () => import('@/components/SharedUI').then((mod) => mod.CheckoutDrawer),
  { ssr: false }
);

/* eslint-disable @next/next/no-img-element */

const THEME = {
  fonts: { heading: "font-serif", body: "font-sans" },
  colors: { primary: '#884A54', text: '#1A1A1A' }
};

// 4. ADDED: Local Button Component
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

// --- Reused SearchOverlay ---
const SearchOverlay = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const { products } = useStore();
  const [query, setQuery] = useState('');

  const filteredProducts = useMemo(() => {
    if (!query) return [];
    return products.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase()) || 
      p.category.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, products]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  const SearchResultCard = ({ product }: { product: Product }) => (
    <div className="group text-center">
      <div className="relative aspect-[3/4] bg-[#F9F5F6] overflow-hidden mb-2 rounded-sm">
        <img src={product.image || "/perf.jpg"} alt={product.name} className="object-cover w-full h-full mix-blend-multiply" />
      </div>
      <h3 className="text-sm font-serif truncate">{product.name}</h3>
      <p className="text-xs text-[#884A54] font-bold">₦{product.price.toLocaleString()}</p>
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-white z-[80] overflow-y-auto"
        >
          <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-serif">Search</h2>
              <button onClick={onClose}><X size={24} /></button>
            </div>
            <input 
              type="text" placeholder="Search products..." autoFocus
              className="w-full text-2xl font-serif border-b py-2 mb-8 outline-none"
              value={query} onChange={(e) => setQuery(e.target.value)}
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {filteredProducts.map(p => <SearchResultCard key={p.id} product={p} />)}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Navbar = () => {
  const { cart, setCheckoutOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'bg-white/95 backdrop-blur-md py-3 shadow-sm' : 'bg-transparent py-4 md:py-6'}`}>
        <div className="container mx-auto px-4 md:px-6 lg:px-12 flex justify-between items-center">
          <button className="md:hidden p-2 -ml-2" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="text-[#1A1A1A]" size={24} />
          </button>

          <div className="flex-1 md:flex-none text-center md:text-left">
            <Link href="/">
              <img src="/scents.png" alt="ScentPlusNg Logo" className="h-5 md:h-8 lg:h-10 mx-auto md:mx-0 object-contain cursor-pointer" />
            </Link>
          </div>

          <div className="hidden md:flex gap-10 text-xs font-medium tracking-[0.15em] text-[#1A1A1A] uppercase">
            <Link href="/" className="hover:text-[#884A54] transition-colors">Home</Link>
            <Link href="/#shop" className="hover:text-[#884A54] transition-colors">Shop</Link>
            <Link href="/about" className="hover:text-[#884A54] transition-colors">About</Link>
            <Link href="/contact" className="text-[#884A54] transition-colors">Contact</Link>
            <Link href="/howtoorder" className="text-[#884A54] transition-colors">How To Order</Link>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <Search size={20} className="text-[#1A1A1A] hover:text-[#884A54] cursor-pointer" onClick={() => setSearchOpen(true)} />
            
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

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white z-[60] flex flex-col items-center justify-center space-y-8 p-6"
          >
            <button className="absolute top-6 right-6 p-2" onClick={() => setMobileMenuOpen(false)}><X size={24} /></button>
            <Link href="/" className="text-2xl font-serif text-[#1A1A1A]" onClick={() => setMobileMenuOpen(false)}>Home</Link>
            <Link href="/about" className="text-2xl font-serif text-[#1A1A1A]" onClick={() => setMobileMenuOpen(false)}>About</Link>
            <Link href="/contact" className="text-2xl font-serif text-[#884A54]" onClick={() => setMobileMenuOpen(false)}>Contact</Link>
            <Link href="/howtoorder" className="text-2xl font-serif text-[#884A54]" onClick={() => setMobileMenuOpen(false)}>How To Order</Link>
            <Link href="/shop" className="text-2xl font-serif text-[#884A54]" onClick={() => setMobileMenuOpen(false)}>Shop</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// --- Footer (Matches Main Page) ---
const Footer = () => (
  <footer className="bg-[#1A1A1A] text-white pt-20 md:pt-24 pb-12">
    <div className="container mx-auto px-6 lg:px-12">
      <div className="grid md:grid-cols-12 gap-8 md:gap-12 border-b border-gray-800 pb-16">
        <div className="md:col-span-4 space-y-6 text-center md:text-left">
          <Link href="/"><img src="/scents.png" alt="ScentPlusNg Logo" className="h-8 md:h-10 invert brightness-0 filter mx-auto md:mx-0 cursor-pointer" /></Link>
          <p className="text-gray-500 text-sm leading-relaxed max-w-sm mx-auto md:mx-0">Redefining luxury fragrance in Nigeria. Authentic, curated, and delivered with elegance.</p>
        </div>
        <div className="md:col-span-2 text-center md:text-left">
          <h4 className="font-bold mb-6 uppercase tracking-[0.2em] text-xs text-[#884A54]">Explore</h4>
          <div className="flex flex-col space-y-4 text-sm text-gray-400">
            <Link href="/#shop" className="hover:text-white transition-colors cursor-pointer">Perfumes</Link>
            <Link href="/#shop" className="hover:text-white transition-colors cursor-pointer">Home Scents</Link>
          </div>
        </div>
        <div className="md:col-span-2 text-center md:text-left">
          <h4 className="font-bold mb-6 uppercase tracking-[0.2em] text-xs text-[#884A54]">Company</h4>
          <div className="flex flex-col space-y-4 text-sm text-gray-400">
            <Link href="/about" className="hover:text-white transition-colors cursor-pointer">About</Link>
            <Link href="/contact" className="hover:text-white transition-colors cursor-pointer">Contact</Link>
          </div>
        </div>
        <div className="md:col-span-4 text-center md:text-left">
           <h4 className="font-bold mb-6 uppercase tracking-[0.2em] text-xs text-[#884A54]">Newsletter</h4>
           <div className="flex border-b border-gray-700 pb-2">
             <input type="email" placeholder="Email Address" className="bg-transparent w-full outline-none text-white placeholder-gray-600" />
             <button className="uppercase text-xs font-bold text-white hover:text-[#884A54]">Join</button>
           </div>
        </div>
      </div>
      <div className="pt-12 text-xs text-gray-600 flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-4 md:gap-0">
        <p>&copy; 2024 ScentPlusNg. All rights reserved.</p>
        <Link href="/login">Admin Login</Link>
      </div>
    </div>
  </footer>
);

export default function ContactPage() {
  return (
    <div className={`bg-white min-h-screen text-[#1A1A1A] ${THEME.fonts.body} selection:bg-[#884A54] selection:text-white`}>
      <Navbar />
      <CheckoutDrawer />

      <main>
        {/* --- Hero --- */}
        <section className="pt-32 pb-20 md:pt-48 md:pb-24 px-6 lg:px-12 bg-[#F9F5F6]">
          <div className="container mx-auto text-center max-w-3xl">
            <motion.span 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="text-[#884A54] uppercase tracking-[0.25em] text-xs font-bold"
            >
              Get in Touch
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className={`text-4xl md:text-6xl ${THEME.fonts.heading} mt-6 mb-6 leading-tight`}
            >
              We will love to hear from you.
            </motion.h1>
            <p className="text-gray-500 font-light text-base md:text-lg px-4 md:px-0">Have a question about a product, or just want to say hello? Our team is ready to assist.</p>
          </div>
        </section>

        {/* --- Contact Grid --- */}
        <section className="py-16 md:py-24 px-4 md:px-6 lg:px-12">
          <div className="container mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 md:gap-24">
              
              {/* Contact Info */}
              <div className="space-y-12">
                <div className="text-center md:text-left">
                  <h3 className={`text-2xl ${THEME.fonts.heading} mb-6`}>Contact Information</h3>
                  <p className="text-gray-600 leading-relaxed mb-8">
                    Whether you are looking for a specific scent or need help with your order, we are here to help you every step of the way.
                  </p>
                </div>

                <div className="space-y-8">
                  {/* Info Items */}
                  <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-center md:items-start text-center md:text-left">
                    <div className="w-12 h-12 bg-[#F9F5F6] rounded-full flex items-center justify-center text-[#884A54] shrink-0">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">Our Studio</h4>
                      <p className="text-gray-500 text-sm">12 Admiralty Way, Lekki Phase 1<br />Lagos, Nigeria</p>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-center md:items-start text-center md:text-left">
                    <div className="w-12 h-12 bg-[#F9F5F6] rounded-full flex items-center justify-center text-[#884A54] shrink-0">
                      <Phone size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">Phone & WhatsApp</h4>
                      <p className="text-gray-500 text-sm">+234 800 SCENT NG<br />+234 812 345 6789</p>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-center md:items-start text-center md:text-left">
                    <div className="w-12 h-12 bg-[#F9F5F6] rounded-full flex items-center justify-center text-[#884A54] shrink-0">
                      <Mail size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">Email Us</h4>
                      <p className="text-gray-500 text-sm">hello@scentplus.ng<br />support@scentplus.ng</p>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-center md:items-start text-center md:text-left">
                    <div className="w-12 h-12 bg-[#F9F5F6] rounded-full flex items-center justify-center text-[#884A54] shrink-0">
                      <Clock size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">Opening Hours</h4>
                      <p className="text-gray-500 text-sm">Mon - Fri: 9:00 AM - 6:00 PM<br />Sat: 10:00 AM - 4:00 PM</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="bg-[#F9F5F6] p-6 md:p-12 rounded-2xl">
                <h3 className={`text-2xl ${THEME.fonts.heading} mb-8 text-center md:text-left`}>Send us a message</h3>
                <form className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Name</label>
                      <input type="text" className="w-full p-4 bg-white border-none rounded-lg focus:ring-1 focus:ring-[#884A54] outline-none" placeholder="Your Name" />
                    </div>
                    <div>
                      <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Email</label>
                      <input type="email" className="w-full p-4 bg-white border-none rounded-lg focus:ring-1 focus:ring-[#884A54] outline-none" placeholder="Your Email" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Subject</label>
                    <input type="text" className="w-full p-4 bg-white border-none rounded-lg focus:ring-1 focus:ring-[#884A54] outline-none" placeholder="How can we help?" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Message</label>
                    <textarea rows={5} className="w-full p-4 bg-white border-none rounded-lg focus:ring-1 focus:ring-[#884A54] outline-none" placeholder="Write your message here..."></textarea>
                  </div>
                  <Button className="w-full">Send Message</Button>
                </form>
              </div>

            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}