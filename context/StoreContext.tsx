"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { db, auth } from '@/lib/firebase';
// 1. Added FieldValue to imports
import { collection, onSnapshot, addDoc, deleteDoc, doc, orderBy, query, Timestamp, FieldValue } from 'firebase/firestore';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  mood: string;
  isFragranceOfMonth: boolean;
  stock: number;
  notes?: string[];
}

export interface CartItem extends Product {
  cartId: number;
  size: string;
  qty: number;
}

export interface Order {
  id: string;
  customer: { name: string; email: string; phone: string; address: string };
  items: CartItem[];
  total: number;
  status: 'Pending' | 'Paid' | 'Delivered';
  // 2. FIXED: defined specific types for Read (Timestamp) and Write (FieldValue)
  date: Timestamp | FieldValue; 
  paymentRef: string;
}

interface StoreContextType {
  user: User | null;
  loading: boolean;
  products: Product[];
  orders: Order[];
  cart: CartItem[];
  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, qty: number) => void;
  removeFromCart: (cartId: number) => void;
  clearCart: () => void;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  createOrder: (order: Omit<Order, 'id'>) => Promise<void>;
  logout: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]); 
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const router = useRouter();

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Fetch Products
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "products"), (snapshot) => {
      const prods = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      setProducts(prods);
    });
    return () => unsubscribe();
  }, []);

  // 3. Fetch Orders
  useEffect(() => {
    const q = query(collection(db, "orders"), orderBy("date", "desc")); 
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ords = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Order[];
      setOrders(ords);
    }, (error) => {
        // Fallback if index is missing
        console.log("Order sort error (likely missing index):", error);
        onSnapshot(collection(db, "orders"), (snap) => {
            const ords = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[];
            setOrders(ords);
        });
    });
    return () => unsubscribe();
  }, []);

  const addToCart = (product: Product, size: string, qty: number) => {
    setCart([...cart, { ...product, size, qty, cartId: Date.now() }]);
    setCheckoutOpen(true);
  };

  const removeFromCart = (cartId: number) => {
    setCart(cart.filter(item => item.cartId !== cartId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const addProduct = async (product: Omit<Product, 'id'>) => {
    await addDoc(collection(db, "products"), product);
  };

  const deleteProduct = async (id: string) => {
    await deleteDoc(doc(db, "products", id));
  };

  const createOrder = async (order: Omit<Order, 'id'>) => {
    await addDoc(collection(db, "orders"), order);
  };

  const logout = async () => {
    await signOut(auth);
    router.push('/admin/login');
  };

  return (
    <StoreContext.Provider value={{
      user, loading, products, orders, cart, isCheckoutOpen, 
      setCheckoutOpen, addToCart, removeFromCart, clearCart, 
      addProduct, deleteProduct, createOrder, logout
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
};