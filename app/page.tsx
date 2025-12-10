"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
// 1. dynamic import
import dynamic from 'next/dynamic';
import { 
  ShoppingBag, Search, Star, Instagram, Phone, Mail, 
  Menu, X, Sparkles, Filter, ArrowRight, 
  Truck, CreditCard, MousePointer 
} from 'lucide-react';
import { useStore, Product } from '@/context/StoreContext';

// 2. Dynamic CheckoutDrawer
const CheckoutDrawer = dynamic(
  () => import('@/components/SharedUI').then((mod) => mod.CheckoutDrawer),
  { ssr: false }
);

/* eslint-disable @next/next/no-img-element */

const THEME = {
  fonts: {
    heading: "font-serif", 
    body: "font-sans"
  }
};

const CATEGORIES = [
  { id: 'c1', name: "Best Sellers", image: "/perf.jpg", desc: "Our top rated scents." },
  { id: 'c2', name: "Mens Collection", image: "/perf.jpg", desc: "Bold & masculine." },
  { id: 'c3', name: "Womens Collection", image: "/perf.jpg", desc: "Elegant & feminine." },
  { id: 'c4', name: "Niche", image: "/perf.jpg", desc: "Exclusive & unique." },
  { id: 'c5', name: "Affordables", image: "/perf.jpg", desc: "Budget friendly luxury." },
  { id: 'c6', name: "Body Mists", image: "/perf.jpg", desc: "Everyday freshness." },
  { id: 'c7', name: "Diffusers", image: "/perf.jpg", desc: "Home ambience." },
];

// 3. Local Button Component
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

// --- Page Components ---

const ProductCard = ({ product }: { product: Product }) => {
  const { addToCart } = useStore();
  
  return (
    <div className="group">
      <div className="relative aspect-[3/4] bg-[#F9F5F6] overflow-hidden mb-3 md:mb-6 rounded-sm">
        <img 
          src={product.image || "/perf.jpg"} 
          alt={product.name} 
          className="object-cover w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-700" 
        />
        
        <div className="absolute inset-x-0 bottom-0 p-2 md:p-4 md:translate-y-full md:group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-white/90 to-transparent">
          <Button onClick={() => addToCart(product, "50ml", 1)} className="w-full text-[10px] md:text-xs py-2 md:py-4 h-auto md:h-auto">
            Add
          </Button>
        </div>

        {product.isFragranceOfMonth && (
          <span className="absolute top-0 left-0 bg-[#884A54] text-white text-[9px] md:text-[10px] font-bold uppercase tracking-widest px-2 py-1 md:px-3 md:py-1.5">
            Featured
          </span>
        )}
      </div>

      <div className="text-center space-y-1">
        <p className="text-[9px] md:text-[10px] text-gray-500 uppercase tracking-[0.15em] truncate">{product.category}</p>
        <h3 className={`text-sm md:text-lg text-[#1A1A1A] truncate font-serif`}>{product.name}</h3>
        <p className="text-[#884A54] font-medium text-xs md:text-sm">₦{product.price.toLocaleString()}</p>
      </div>
    </div>
  );
};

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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-white z-[80] overflow-y-auto"
        >
          <div className="container mx-auto px-4 md:px-6 lg:px-12 py-8">
            <div className="flex justify-between items-center mb-8 md:mb-12">
              <h2 className={`text-xl md:text-2xl ${THEME.fonts.heading} text-[#1A1A1A]`}>Search</h2>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="relative max-w-3xl mx-auto mb-10 md:mb-16">
              <input 
                type="text" 
                placeholder="Search..." 
                autoFocus
                className="w-full text-2xl md:text-5xl font-serif text-[#1A1A1A] placeholder-gray-300 outline-none border-b border-gray-200 py-2 md:py-4"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="max-w-6xl mx-auto">
              {query && filteredProducts.length === 0 && (
                <div className="text-center text-gray-400 py-12">
                  <p>No products found matching &quot;{query}&quot;</p>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-16">
                {filteredProducts.map(p => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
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
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'bg-white/90 backdrop-blur-md py-3 shadow-sm' : 'bg-transparent py-4 md:py-6'}`}>
      <div className="container mx-auto px-4 md:px-6 lg:px-12 flex justify-between items-center">
        
        <button className="md:hidden p-2 -ml-2" onClick={() => setMobileMenuOpen(true)}>
          <Menu className="text-[#1A1A1A]" size={24} />
        </button>

        <div className="flex-1 md:flex-none text-center md:text-left">
          <Link href="/">
            <img src="/scents.png" alt="ScentPlusNg Logo" className="h-6 md:h-8 lg:h-10 mx-auto md:mx-0 object-contain cursor-pointer" />
          </Link>
        </div>

        <div className="hidden md:flex gap-6 lg:gap-10 text-xs font-medium tracking-[0.15em] text-[#1A1A1A] uppercase">
          <Link href="/shop" className="hover:text-[#884A54] transition-colors relative group">Shop</Link>
          <Link href="/about" className="hover:text-[#884A54] transition-colors relative group">About</Link>
          <Link href="/#howtoorder" className="hover:text-[#884A54] transition-colors relative group">How to Order</Link>
          <Link href="/contact" className="hover:text-[#884A54] transition-colors relative group">Contact</Link>
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          <Search 
            size={20} 
            className="text-[#1A1A1A] hover:text-[#884A54] cursor-pointer transition-colors" 
            onClick={() => setSearchOpen(true)}
          />
          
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
          
          <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-serif text-[#1A1A1A] hover:text-[#884A54]">Home</Link>
          <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-serif text-[#1A1A1A] hover:text-[#884A54]">Shop</Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-serif text-[#1A1A1A] hover:text-[#884A54]">About</Link>
          <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-serif text-[#1A1A1A] hover:text-[#884A54]">Contact</Link>
          <Link href="/#howtoorder" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-serif text-[#1A1A1A] hover:text-[#884A54]">How To Order</Link>
          
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
};

const SectionHeading = ({ title, subtitle, light = false }: { title: string, subtitle?: string, light?: boolean }) => (
  <div className="mb-10 md:mb-16 space-y-3 md:space-y-4 text-center px-4">
    <motion.span 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      className={`text-[10px] md:text-xs font-bold tracking-[0.25em] uppercase ${light ? 'text-gray-300' : 'text-[#884A54]'}`}
    >
      {subtitle}
    </motion.span>
    <motion.h2 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className={`text-3xl md:text-4xl lg:text-5xl ${THEME.fonts.heading} ${light ? 'text-white' : 'text-[#1A1A1A]'} font-medium leading-tight`}
    >
      {title}
    </motion.h2>
  </div>
);

const HeroSection = () => {
  return (
    <section className="relative min-h-[90vh] md:min-h-screen flex items-center pt-24 md:pt-20 overflow-hidden bg-[#F9F5F6]">
      <div className="absolute top-0 right-0 w-[200px] md:w-[500px] h-[200px] md:h-[500px] bg-[#884A54]/5 rounded-full blur-[60px] md:blur-[100px]" />
      <div className="absolute bottom-0 left-0 w-[200px] md:w-[500px] h-[200px] md:h-[500px] bg-orange-100/40 rounded-full blur-[60px] md:blur-[100px]" />

      <div className="container mx-auto px-4 md:px-6 lg:px-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          
          <motion.div 
            initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
            className="space-y-6 md:space-y-8 text-center lg:text-left pt-8 lg:pt-0"
          >
            <div className="inline-flex items-center gap-2 border border-[#884A54]/20 px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-white/50 backdrop-blur">
              <Sparkles size={12} className="text-[#884A54]" />
              <span className="text-[9px] md:text-[10px] font-bold tracking-widest uppercase text-[#884A54]">New Collection 2024</span>
            </div>

            <h1 className={`text-4xl md:text-6xl lg:text-[5.5rem] leading-[1.1] lg:leading-[0.9] ${THEME.fonts.heading} text-[#1A1A1A]`}>
              Scent is the <br className="hidden md:block" />
              <span className="italic font-light text-[#884A54] lg:ml-4">first layer</span> <br className="hidden md:block" />
              of dressing.
            </h1>
            
            <p className="text-sm md:text-lg text-gray-500 max-w-md mx-auto lg:mx-0 font-light leading-relaxed">
              Discover our curated collection of artisanal fragrances, designed to leave an unforgettable impression.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-2 md:pt-4">
              <Link href="/shop">
                <Button>Shop Collection</Button>
              </Link>
              <Link href="/about">
                <Button variant="outline">Discover Story</Button>
              </Link>
            </div>

            <div className="flex justify-center lg:justify-start items-center gap-6 md:gap-8 pt-6 md:pt-8 border-t border-[#884A54]/10">
               <div>
                  <h4 className="text-lg md:text-2xl font-serif font-bold">15k+</h4>
                  <p className="text-[9px] md:text-xs uppercase tracking-wider text-gray-400">Happy Customers</p>
               </div>
               <div>
                  <h4 className="text-lg md:text-2xl font-serif font-bold">100%</h4>
                  <p className="text-[9px] md:text-xs uppercase tracking-wider text-gray-400">Authentic</p>
               </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: "easeOut" }}
            className="relative h-[350px] md:h-[600px] lg:h-[750px] w-full mt-8 lg:mt-0"
          >
             <div className="absolute inset-0 rounded-t-[150px] md:rounded-t-[300px] overflow-hidden shadow-2xl bg-gray-200">
               <img src="/perf.jpg" alt="Hero Perfume" className="object-cover w-full h-full hover:scale-105 transition-transform duration-[2s]" />
             </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const HowToOrderSection = () => {
  const steps = [
    { id: 1, title: "Discover", desc: "Browse our exclusive catalog.", icon: MousePointer },
    { id: 2, title: "Select", desc: "Choose your favorite size.", icon: ShoppingBag },
    { id: 3, title: "Checkout", desc: "Secure payment details.", icon: CreditCard },
    { id: 4, title: "Receive", desc: "Delivery to your doorstep.", icon: Truck },
  ];

  return (
    <section id="howtoorder" className="py-16 md:py-24 bg-white relative">
      <div className="container mx-auto px-4 md:px-6 lg:px-12">
        <SectionHeading title="Experience Seamless Luxury" subtitle="How to Order" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          <div className="hidden lg:block absolute top-12 left-0 w-full h-px bg-gray-100 -z-10" />
          {steps.map((step, idx) => (
            <motion.div 
              key={step.id}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
              className="bg-white p-6 relative group border md:border-none rounded-lg md:rounded-none text-center md:text-left"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 bg-[#F9F5F6] text-[#884A54] rounded-full flex items-center justify-center mb-4 md:mb-6 group-hover:bg-[#884A54] group-hover:text-white transition-colors duration-500 shadow-sm mx-auto md:mx-0">
                <step.icon size={24} />
              </div>
              <div>
                <span className="text-3xl md:text-4xl font-serif text-gray-100 absolute top-4 right-4 font-bold select-none -z-10 group-hover:text-gray-50 transition-colors">0{step.id}</span>
                <h3 className={`text-lg md:text-xl ${THEME.fonts.heading} font-bold mb-2 md:mb-3`}>{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="mt-12 md:mt-16 text-center">
          <Link href="/shop">
            <Button variant="outline">Start Shopping</Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

const CategoryGrid = () => {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4 md:px-6 lg:px-12">
        <SectionHeading title="Olfactive Families" subtitle="Browse by Category" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((cat, idx) => (
            <Link key={cat.id} href="/shop" className="block group relative h-[200px] md:h-[350px] overflow-hidden cursor-pointer rounded-sm">
              <motion.div 
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                className="w-full h-full"
              >
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center p-4">
                  <h3 className={`text-xl md:text-2xl ${THEME.fonts.heading} italic mb-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-500 text-center`}>{cat.name}</h3>
                  <p className="text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-y-4 group-hover:translate-y-0 delay-75">{cat.desc}</p>
                  <div className="mt-6 w-8 h-8 rounded-full border border-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 hover:bg-white hover:text-black"><ArrowRight size={14} /></div>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

const FragranceOfTheMonth = () => {
  const { addToCart } = useStore();
  const product: Product = {
    id: 'fotm-1', name: "Midnight Driftwood", category: "Perfumes", mood: "Woody • Intense • Mystery",
    price: 65000, image: "/perf.jpg", notes: ["Sandalwood", "Amber", "Dark Musk"], isFragranceOfMonth: true, stock: 50
  };

  return (
    <section className="py-16 md:py-24 bg-[#1A1A1A] text-white overflow-hidden relative">
      <div className="absolute top-0 right-0 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-[#884A54]/20 rounded-full blur-[120px]" />
      <div className="container mx-auto px-4 md:px-6 lg:px-12 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <div className="order-2 md:order-1 relative">
             <div className="aspect-square bg-white/5 rounded-full absolute -top-10 -left-10 w-full h-full blur-2xl" />
             <img src={product.image} alt="Featured Fragrance" className="relative z-10 w-full max-w-xs md:max-w-md mx-auto shadow-2xl rounded-sm" />
          </div>
          <div className="order-1 md:order-2 space-y-6 md:space-y-8 text-center md:text-left">
            <span className="text-[#884A54] uppercase tracking-[0.3em] text-[10px] md:text-xs font-bold border border-[#884A54] px-4 py-2 rounded-full">Fragrance of the Month</span>
            <h2 className={`text-3xl md:text-5xl lg:text-6xl ${THEME.fonts.heading} leading-none`}>{product.name}</h2>
            <p className="text-gray-400 text-sm md:text-lg leading-relaxed max-w-lg mx-auto md:mx-0">A limited edition masterpiece. {product.mood}. Created for those who dare to stand out.</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 md:gap-4">
               {product.notes?.map(note => (
                 <span key={note} className="bg-white/10 px-3 py-1.5 md:px-4 md:py-2 text-[10px] md:text-xs uppercase tracking-wider text-gray-300">{note}</span>
               ))}
            </div>
            <div className="pt-4 md:pt-8 flex flex-col sm:flex-row items-center justify-center md:justify-start gap-6 md:gap-8">
               <span className="text-2xl md:text-3xl text-white font-serif">₦{product.price.toLocaleString()}</span>
               <Button variant="white" onClick={() => addToCart(product, "50ml", 1)}>Purchase Now</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const ProductGrid = () => {
  const { products } = useStore();

  return (
    <section id="shop" className="py-20 md:py-32 bg-white">
      <div className="container mx-auto px-4 md:px-6 lg:px-12">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 md:mb-16 gap-4">
          <div className="max-w-xl text-center md:text-left mx-auto md:mx-0">
             <h2 className={`text-3xl md:text-4xl ${THEME.fonts.heading} mb-2 md:mb-4`}>The Collection</h2>
             <p className="text-gray-500 text-sm md:text-base">Explore our full range of artisanal scents.</p>
          </div>
          <Link href="/shop" className="hidden md:flex items-center gap-2 text-xs uppercase tracking-widest font-bold hover:text-[#884A54]"><Filter size={16} /> View All</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6 lg:gap-8">
          {products.length > 0 ? (
            products.map(p => <ProductCard key={p.id} product={p} />)
          ) : (
             <div className="col-span-full text-center text-gray-400 py-12 flex flex-col items-center">
               <p className="mb-4">Connecting to ScentPlusNg Database...</p>
               <div className="w-6 h-6 border-2 border-[#884A54] border-t-transparent rounded-full animate-spin"></div>
             </div>
          )}
        </div>
        <div className="mt-16 md:mt-20 text-center">
          <Link href="/shop">
            <Button variant="outline">Load More Scents</Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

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
            <Link href="/shop" className="hover:text-white transition-colors cursor-pointer">Perfumes</Link>
            <Link href="/shop" className="hover:text-white transition-colors cursor-pointer">Home Scents</Link>
            <Link href="/shop" className="hover:text-white transition-colors cursor-pointer">Body Mists</Link>
          </div>
        </div>
        <div className="md:col-span-2 text-center md:text-left">
          <h4 className="font-bold mb-6 uppercase tracking-[0.2em] text-xs text-[#884A54]">Company</h4>
          <div className="flex flex-col space-y-4 text-sm text-gray-400">
            <Link href="/about" className="hover:text-white transition-colors cursor-pointer">About</Link>
            <Link href="/#howtoorder" className="hover:text-white transition-colors cursor-pointer">How to Order</Link>
            <Link href="/contact" className="hover:text-white transition-colors cursor-pointer">Contact</Link>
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
      <div className="pt-12 flex flex-col md:flex-row justify-between items-center text-xs text-gray-600 text-center md:text-left gap-4 md:gap-0">
        <p>&copy; 2025 ScentPlusNg. All rights reserved.</p>
        <div className="flex gap-6 justify-center md:justify-end">
          
           <span>Privacy Policy</span>
           <span>Terms of Service</span>
        </div>
      </div>
    </div>
  </footer>
);

export default function PublicPage() {
  return (
    <div className={`bg-white min-h-screen text-[#1A1A1A] ${THEME.fonts.body} selection:bg-[#884A54] selection:text-white`}>
      <Navbar />
      <CheckoutDrawer />
      <main>
        <HeroSection />
        <CategoryGrid />
        <FragranceOfTheMonth />
        <ProductGrid />
        <HowToOrderSection />
        
        <section className="py-16 md:py-24 bg-[#F9F5F6]">
           <div className="container mx-auto px-6 text-center">
             <SectionHeading title="Why ScentPlusNg?" />
             <div className="grid md:grid-cols-3 gap-12 mt-8 md:mt-12">
               {[{ title: "Curated Excellence", text: "Hand-picked for longevity and sillage." }, { title: "Accessible Luxury", text: "Premium essences without the markup." }, { title: "Swift Delivery", text: "From our shelf to your vanity, fast." }].map((item, idx) => (
                 <div key={idx} className="space-y-3 md:space-y-4 px-4 md:px-6">
                   <div className="w-14 h-14 md:w-16 md:h-16 mx-auto bg-white rounded-full flex items-center justify-center text-[#884A54] shadow-sm"><Star size={24} /></div>
                   <h4 className={`text-lg md:text-xl ${THEME.fonts.heading}`}>{item.title}</h4>
                   <p className="text-gray-500 text-sm leading-relaxed">{item.text}</p>
                 </div>
               ))}
             </div>
           </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}