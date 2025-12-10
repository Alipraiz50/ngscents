"use client";

import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

/* eslint-disable @next/next/no-img-element */

// --- 1. LOCAL BUTTON COMPONENT (Prevents Build Error) ---
// We define this here to avoid importing SharedUI which contains 
// client-side payment libraries that crash the server build.

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'white';
}

const Button = ({ children, variant = 'primary', className = '', ...props }: ButtonProps) => {
  const base = "px-6 py-3 md:px-8 md:py-4 transition-all duration-500 font-medium tracking-[0.15em] text-xs uppercase relative overflow-hidden group rounded-md";
  
  const variants: Record<string, string> = {
    primary: `bg-[#884A54] text-white hover:bg-[#6d3b43] shadow-md hover:shadow-lg`,
    outline: `border border-[#884A54] text-[#884A54] hover:bg-[#884A54] hover:text-white`,
    white: `bg-white text-[#1A1A1A] hover:bg-gray-100`
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </button>
  );
};

// --- 2. MAIN LOGIN PAGE ---

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Redirect to the dashboard sub-route
      router.push('/admin/dashboard'); 
    } catch (err) {
      console.error(err);
      setError('Invalid email or password. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 md:p-12 rounded-xl shadow-2xl w-full max-w-md border border-gray-200"
      >
        <div className="text-center mb-10">
          <img src="/scents.png" alt="Logo" className="h-12 mx-auto mb-4 object-contain" />
          <h1 className="text-2xl font-serif font-bold text-gray-900">Admin Portal</h1>
          <p className="text-gray-500 text-sm mt-2">Please sign in to manage your store.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs uppercase font-bold tracking-widest text-gray-700 mb-2">Email Address</label>
            <input 
              type="email" 
              required
              placeholder="admin@scentplus.ng"
              className="w-full p-4 bg-white border border-gray-300 rounded-lg text-gray-900 font-medium focus:ring-2 focus:ring-[#884A54] focus:border-[#884A54] outline-none transition-all placeholder-gray-400"
              value={email} onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs uppercase font-bold tracking-widest text-gray-700 mb-2">Password</label>
            <input 
              type="password" 
              required
              placeholder="••••••••"
              className="w-full p-4 bg-white border border-gray-300 rounded-lg text-gray-900 font-medium focus:ring-2 focus:ring-[#884A54] focus:border-[#884A54] outline-none transition-all placeholder-gray-400"
              value={password} onChange={e => setPassword(e.target.value)}
            />
          </div>
          
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center font-medium border border-red-100">
              {error}
            </div>
          )}
          
          <Button className="w-full justify-center" disabled={isLoading}>
            {isLoading ? 'Signing In...' : 'Access Dashboard'}
          </Button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-gray-400 text-xs">Protected Area • ScentPlusNg &copy; 2025</p>
        </div>
      </motion.div>
    </div>
  );
}