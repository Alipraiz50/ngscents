"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, X, Trash2, CheckCircle, Lock } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { usePaystackPayment } from 'react-paystack';
import { serverTimestamp } from 'firebase/firestore';

/* eslint-disable @next/next/no-img-element */

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'white';
}

// Define the shape of the Paystack success response
interface PaystackSuccessResponse {
  reference: string;
  message: string;
  status: string;
  trans: string;
  transaction: string;
  trxref: string;
}

export const Button = ({ children, variant = 'primary', className = '', ...props }: ButtonProps) => {
  const base = "px-6 py-3 md:px-8 md:py-4 transition-all duration-500 font-medium tracking-[0.15em] text-xs uppercase relative overflow-hidden group";
  const variants: Record<string, string> = {
    primary: `bg-[#884A54] text-white hover:bg-[#6d3b43]`,
    outline: `border border-[#884A54] text-[#884A54] hover:bg-[#884A54] hover:text-white`,
    white: `bg-white text-[#1A1A1A] hover:bg-gray-100`
  };
  return (
    <button className={`${base} ${variants[variant || 'primary']} ${className}`} {...props}>
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </button>
  );
};

export const CheckoutDrawer = () => {
  const { isCheckoutOpen, setCheckoutOpen, cart, removeFromCart, clearCart, createOrder } = useStore();
  const [step, setStep] = useState<'cart' | 'details' | 'success'>('cart');
  
  // Customer Details State
  const [details, setDetails] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: ''
  });

  const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

  // Generate Reference safely
  const [txRef, setTxRef] = useState("");

  useEffect(() => {
    if (isCheckoutOpen) {
      const timer = setTimeout(() => {
        setTxRef(`SCENT-${Date.now()}`);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isCheckoutOpen]);

  // Paystack Configuration
  const config = {
    reference: txRef,
    email: details.email,
    amount: total * 100, // Paystack expects amount in Kobo
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
    metadata: {
      name: details.name,
      phone: details.phone,
      custom_fields: [
        {
          display_name: "Delivery Address",
          variable_name: "delivery_address",
          value: details.address
        }
      ]
    },
  };

  const initializePayment = usePaystackPayment(config);

  // Success Handler with proper type
  const onSuccess = (reference: PaystackSuccessResponse) => {
    // Create Order in Firebase
    createOrder({
      customer: details,
      items: cart,
      total: total,
      status: 'Paid',
      date: serverTimestamp(),
      paymentRef: reference.reference
    });

    // Clear Cart & Show Success UI
    clearCart();
    setStep('success');
  };

  const onClose = () => {
    alert("Payment cancelled.");
  };

  const handlePayment = () => {
    if (!details.name || !details.email || !details.phone || !details.address) {
      alert("Please fill in all delivery details.");
      return;
    }
    
    initializePayment({ onSuccess, onClose });
  };

  const handleCloseDrawer = () => {
    setCheckoutOpen(false);
    if (step === 'success') {
      setTimeout(() => setStep('cart'), 500);
    }
  };

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#1A1A1A] z-60 backdrop-blur-sm" onClick={handleCloseDrawer}
          />
          <motion.div 
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "tween", ease: "circOut", duration: 0.4 }}
            className="fixed top-0 right-0 h-full w-full md:w-[500px] bg-white z-70 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-gray-100 flex justify-between items-center">
              <h2 className={`font-serif text-2xl`}>
                {step === 'cart' && 'Your Bag'}
                {step === 'details' && 'Shipping'}
                {step === 'success' && 'Order Confirmed'}
              </h2>
              <button onClick={handleCloseDrawer}><X size={24} /></button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
              
              {/* --- STEP 1: CART VIEW --- */}
              {step === 'cart' && (
                <>
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                      <ShoppingBag size={48} className="opacity-20 mb-4" />
                      <p>Your collection is empty.</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {cart.map((item) => (
                        <div key={item.cartId} className="flex gap-4">
                          <div className="w-20 h-24 bg-[#F9F5F6] shrink-0 rounded-md overflow-hidden">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover mix-blend-multiply" />
                          </div>
                          <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <h4 className={`text-base font-bold text-gray-900`}>{item.name}</h4>
                              <p className="text-xs text-gray-500 uppercase">{item.size}</p>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-medium text-[#884A54]">₦{item.price.toLocaleString()}</span>
                              <div className="flex items-center gap-4">
                                <span className="text-xs text-gray-500">Qty: {item.qty}</span>
                                <button onClick={() => removeFromCart(item.cartId)} className="text-gray-400 hover:text-red-500">
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* --- STEP 2: SHIPPING DETAILS --- */}
              {step === 'details' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500 mb-4">Please enter your delivery details to proceed to payment.</p>
                  
                  <div>
                    <label className="block text-xs uppercase font-bold text-gray-400 mb-1">Full Name</label>
                    <input type="text" className="w-full p-3 border rounded text-sm outline-none focus:border-[#884A54]" 
                      value={details.name} onChange={e => setDetails({...details, name: e.target.value})} />
                  </div>
                  
                  <div>
                    <label className="block text-xs uppercase font-bold text-gray-400 mb-1">Email Address</label>
                    <input type="email" className="w-full p-3 border rounded text-sm outline-none focus:border-[#884A54]" 
                      value={details.email} onChange={e => setDetails({...details, email: e.target.value})} />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold text-gray-400 mb-1">Phone Number</label>
                    <input type="tel" className="w-full p-3 border rounded text-sm outline-none focus:border-[#884A54]" 
                      value={details.phone} onChange={e => setDetails({...details, phone: e.target.value})} />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold text-gray-400 mb-1">Delivery Address</label>
                    <textarea rows={3} className="w-full p-3 border rounded text-sm outline-none focus:border-[#884A54]" 
                      value={details.address} onChange={e => setDetails({...details, address: e.target.value})} />
                  </div>
                </div>
              )}

              {/* --- STEP 3: SUCCESS VIEW --- */}
              {step === 'success' && (
                <div className="flex flex-col items-center justify-center text-center h-full space-y-6">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                    <CheckCircle size={40} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-serif font-bold text-gray-900">Payment Successful!</h3>
                    <p className="text-gray-500 mt-2">Thank you for your order. We will contact you shortly regarding delivery.</p>
                  </div>
                  <Button onClick={handleCloseDrawer} variant="outline" className="w-full">Continue Shopping</Button>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            {step !== 'success' && (
              <div className="p-6 md:p-8 bg-[#F9F5F6]">
                <div className="flex justify-between items-center mb-6">
                  <span className="uppercase tracking-widest text-xs font-bold text-gray-500">Total</span>
                  <span className={`text-2xl font-serif text-gray-900`}>₦{total.toLocaleString()}</span>
                </div>
                
                {step === 'cart' ? (
                  <Button className="w-full justify-center" onClick={() => setStep('details')} disabled={cart.length === 0}>
                    Proceed to Checkout
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <Button className="w-full justify-center flex items-center gap-2" onClick={handlePayment}>
                      <Lock size={16} /> Pay with Paystack
                    </Button>
                    <button onClick={() => setStep('cart')} className="w-full text-center text-xs text-gray-500 hover:text-black underline">
                      Back to Cart
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};