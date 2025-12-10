"use client";

import React, { useEffect, useState, useMemo, ReactNode } from 'react';
import { useStore, Order, Product } from '@/context/StoreContext';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Package, ShoppingBag, LogOut, Plus, Trash2, X, 
  Users, DollarSign, Search, MapPin, Phone, Mail, Filter, Menu, LucideIcon
} from 'lucide-react';

/* eslint-disable @next/next/no-img-element */

// --- 1. TYPES & LOCAL COMPONENTS ---

interface AdminButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit" | "reset";
}

const AdminButton = ({ children, onClick, className = '', type = "button" }: AdminButtonProps) => (
  <button 
    type={type}
    onClick={onClick}
    className={`bg-[#884A54] text-white hover:bg-[#6d3b43] transition-all font-medium tracking-wider text-xs uppercase px-6 py-3 rounded shadow-md ${className}`}
  >
    {children}
  </button>
);

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  bg: string;
}

const MetricCard = ({ title, value, icon: Icon, color, bg }: MetricCardProps) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-between h-full">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-gray-500 text-xs uppercase font-bold tracking-wide mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${bg} ${color}`}>
        <Icon size={20} />
      </div>
    </div>
  </div>
);

// FIX: Changed input type to 'any' to handle Firebase Timestamp/FieldValue/Date formats without strict type conflicts
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const formatDate = (timestamp: any) => {
  if (!timestamp) return 'N/A';
  
  // Check if it's a Firestore Timestamp (has seconds property)
  if (timestamp?.seconds) {
    const date = new Date(timestamp.seconds * 1000);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Handle standard Date object or string
  const date = new Date(timestamp);
  // Check if date is valid
  if (isNaN(date.getTime())) return 'Pending';
  
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// --- 2. MAIN ADMIN PAGE COMPONENT ---

export default function AdminDashboard() {
  const { user, loading, products, orders, deleteProduct, addProduct, logout } = useStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: 'Best Sellers',
    price: '',
    stock: '',
    mood: '',
    image: '/perf.jpg'
  });

  // Route Protection
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // --- Calculations ---
  const stats = useMemo(() => {
    const safeOrders = orders || [];
    const totalRevenue = safeOrders.reduce((acc: number, curr: Order) => acc + (curr.total || 0), 0);
    const totalOrders = safeOrders.length;
    const uniqueCustomers = new Set(safeOrders.map((o: Order) => o.customer.email)).size;
    const lowStockCount = (products || []).filter((p: Product) => p.stock < 5).length;

    return { totalRevenue, totalOrders, uniqueCustomers, lowStockCount };
  }, [orders, products]);

  // --- Handlers ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;

    await addProduct({
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      stock: Number(formData.stock),
      mood: formData.mood || 'Luxury • Scent',
      image: formData.image,
      isFragranceOfMonth: false,
      notes: ['Top Note', 'Heart Note', 'Base Note']
    });

    setFormData({ name: '', category: 'Best Sellers', price: '', stock: '', mood: '', image: '/perf.jpg' });
    setIsModalOpen(false);
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-serif text-[#884A54]">Loading Admin...</div>;

  return (
    <div className="flex min-h-screen bg-[#F3F4F6] relative">
      
      {/* --- MOBILE SIDEBAR OVERLAY --- */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* --- SIDEBAR --- */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-[#111827] text-white flex flex-col p-6 shadow-2xl transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        md:translate-x-0 md:static md:h-screen
      `}>
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#884A54] rounded flex items-center justify-center font-bold font-serif">S</div>
            <span className="font-bold tracking-widest text-lg">ADMIN</span>
          </div>
          <button className="md:hidden text-gray-400" onClick={() => setIsSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 space-y-2">
          <button onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-[#884A54] text-white shadow-lg' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button onClick={() => { setActiveTab('orders'); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'orders' ? 'bg-[#884A54] text-white shadow-lg' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
            <ShoppingBag size={18} /> Orders
          </button>
          <button onClick={() => { setActiveTab('products'); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'products' ? 'bg-[#884A54] text-white shadow-lg' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
            <Package size={18} /> Products
          </button>
          <button onClick={() => { setActiveTab('customers'); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'customers' ? 'bg-[#884A54] text-white shadow-lg' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
            <Users size={18} /> Customers
          </button>
        </nav>
        <button onClick={logout} className="flex items-center gap-3 p-3 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all text-sm">
          <LogOut size={18} /> Logout
        </button>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto h-screen w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
             <button className="md:hidden text-gray-700 bg-white p-2 rounded shadow-sm" onClick={() => setIsSidebarOpen(true)}>
               <Menu size={24} />
             </button>
             <div>
                <h1 className="text-2xl font-bold text-gray-900 capitalize font-serif">{activeTab}</h1>
                <p className="text-gray-500 text-sm hidden md:block">Overview of your store performance.</p>
             </div>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
             <div className="bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200 flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-bold text-gray-600 truncate max-w-[150px]">{user?.email}</span>
             </div>
             {activeTab === 'products' && (
               <AdminButton onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
                 <Plus size={16} /> <span className="hidden md:inline">Add Product</span>
               </AdminButton>
             )}
          </div>
        </div>

        {/* --- DASHBOARD TAB --- */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard title="Total Revenue" value={`₦${stats.totalRevenue.toLocaleString()}`} icon={DollarSign} color="text-green-600" bg="bg-green-100" />
              <MetricCard title="Total Orders" value={stats.totalOrders} icon={ShoppingBag} color="text-blue-600" bg="bg-blue-100" />
              <MetricCard title="Customers" value={stats.uniqueCustomers} icon={Users} color="text-purple-600" bg="bg-purple-100" />
              <MetricCard title="Low Stock Items" value={stats.lowStockCount} icon={Package} color="text-orange-600" bg="bg-orange-100" />
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-bold text-gray-900">Recent Orders</h3>
                  <button onClick={() => setActiveTab('orders')} className="text-[#884A54] text-xs font-bold uppercase hover:underline">View All</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                      <tr>
                        <th className="px-6 py-3 whitespace-nowrap">Customer</th>
                        <th className="px-6 py-3 whitespace-nowrap">Date</th>
                        <th className="px-6 py-3 whitespace-nowrap">Amount</th>
                        <th className="px-6 py-3 whitespace-nowrap">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(orders || []).slice(0, 5).map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{order.customer.name}</td>
                          <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{formatDate(order.date)}</td>
                          <td className="px-6 py-4 font-bold whitespace-nowrap">₦{order.total.toLocaleString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">{order.status}</span>
                          </td>
                        </tr>
                      ))}
                      {(orders || []).length === 0 && (
                        <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-400">No orders yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-6">Store Activity</h3>
                <div className="space-y-6">
                  {(orders || []).slice(0, 3).map((order) => (
                    <div key={order.id} className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-[#884A54]/10 flex items-center justify-center text-[#884A54] shrink-0">
                        <ShoppingBag size={18} />
                      </div>
                      <div>
                        <p className="text-sm text-gray-800 font-medium">New order from {order.customer.name}</p>
                        <p className="text-xs text-gray-500">{formatDate(order.date)} • ₦{order.total.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                  {products.length > 0 && (
                     <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                        <Package size={18} />
                      </div>
                      <div>
                        <p className="text-sm text-gray-800 font-medium">Product Catalog Updated</p>
                        <p className="text-xs text-gray-500">{products.length} active products</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- PRODUCTS TAB --- */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200 font-bold uppercase tracking-wider text-xs">
                  <tr>
                    <th className="px-6 py-4 whitespace-nowrap">Product Name</th>
                    <th className="px-6 py-4 whitespace-nowrap">Category</th>
                    <th className="px-6 py-4 whitespace-nowrap">Price</th>
                    <th className="px-6 py-4 whitespace-nowrap">Stock</th>
                    <th className="px-6 py-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-md overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                          <img src={p.image} className="w-full h-full object-cover" alt={p.name} />
                        </div>
                        <span className="font-bold text-gray-900">{p.name}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium whitespace-nowrap">{p.category}</td>
                      <td className="px-6 py-4 text-gray-900 font-bold whitespace-nowrap">₦{p.price.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${p.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {p.stock > 0 ? `${p.stock} In Stock` : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <button onClick={() => deleteProduct(p.id)} className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition-all">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- ORDERS TAB --- */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
             <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                   <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                   <input type="text" placeholder="Search by customer name or ID..." className="w-full pl-10 pr-4 py-2 border rounded-lg bg-white outline-none focus:border-[#884A54]" />
                </div>
                <button className="bg-white px-4 py-2 border rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-50 justify-center"><Filter size={16}/> Filter</button>
             </div>

             <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-600 border-b border-gray-200 font-bold uppercase tracking-wider text-xs">
                      <tr>
                        <th className="px-6 py-4 whitespace-nowrap">Order Ref</th>
                        <th className="px-6 py-4 whitespace-nowrap">Date</th>
                        <th className="px-6 py-4 whitespace-nowrap">Customer</th>
                        <th className="px-6 py-4 whitespace-nowrap">Total</th>
                        <th className="px-6 py-4 whitespace-nowrap">Payment</th>
                        <th className="px-6 py-4 whitespace-nowrap">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(orders || []).map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-mono text-xs text-gray-500 whitespace-nowrap">{order.paymentRef || order.id.slice(0,8)}</td>
                          <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{formatDate(order.date)}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                             <p className="font-bold text-gray-900">{order.customer.name}</p>
                             <p className="text-xs text-gray-500">{order.customer.email}</p>
                          </td>
                          <td className="px-6 py-4 font-bold text-gray-900 whitespace-nowrap">₦{order.total.toLocaleString()}</td>
                          <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">Flutterwave</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                             <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">{order.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
          </div>
        )}

        {/* --- CUSTOMERS TAB --- */}
        {activeTab === 'customers' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-600 border-b border-gray-200 font-bold uppercase tracking-wider text-xs">
                    <tr>
                      <th className="px-6 py-4 whitespace-nowrap">Customer Name</th>
                      <th className="px-6 py-4 whitespace-nowrap">Contact</th>
                      <th className="px-6 py-4 whitespace-nowrap">Location</th>
                      <th className="px-6 py-4 whitespace-nowrap">Total Orders</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {Array.from(new Set((orders || []).map((o: Order) => o.customer.email))).map((email) => {
                      const emailString = email as string;
                      const customerOrder = orders.find(o => o.customer.email === emailString);
                      const orderCount = orders.filter(o => o.customer.email === emailString).length;
                      
                      if(!customerOrder) return null;

                      return (
                        <tr key={emailString} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-bold text-gray-900 whitespace-nowrap">{customerOrder.customer.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                             <div className="flex flex-col gap-1">
                                <span className="flex items-center gap-2 text-xs text-gray-500"><Mail size={12}/> {emailString}</span>
                                <span className="flex items-center gap-2 text-xs text-gray-500"><Phone size={12}/> {customerOrder.customer.phone}</span>
                             </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600 flex items-center gap-2 whitespace-nowrap">
                             <MapPin size={14} className="text-gray-400" /> {customerOrder.customer.address}
                          </td>
                          <td className="px-6 py-4 font-bold whitespace-nowrap">{orderCount}</td>
                        </tr>
                      );
                    })}
                  </tbody>
               </table>
             </div>
          </div>
        )}

      </div>

      {/* --- ADD PRODUCT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-serif font-bold text-xl text-gray-900">Add New Product</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700"><X size={24} /></button>
            </div>
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Product Name</label>
                <input name="name" type="text" required placeholder="e.g. Royal Oud Intense" className="w-full p-3 bg-white border border-gray-300 rounded-md text-gray-900 focus:ring-1 focus:ring-[#884A54] outline-none" value={formData.name} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Category</label>
                  <select name="category" className="w-full p-3 bg-white border border-gray-300 rounded-md text-gray-900 focus:ring-1 focus:ring-[#884A54] outline-none" value={formData.category} onChange={handleInputChange}>
                    <option>Best Sellers</option>
                    <option>Mens Collection</option>
                    <option>Womens Collection</option>
                    <option>Niche</option>
                    <option>Affordables(under 40k)</option>
                    <option>Body Mists</option>
                    <option>Diffusers</option>
                  </select>
                </div>
                <div>
                   <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Stock Qty</label>
                   <input name="stock" type="number" required placeholder="10" className="w-full p-3 bg-white border border-gray-300 rounded-md text-gray-900 focus:ring-1 focus:ring-[#884A54] outline-none" value={formData.stock} onChange={handleInputChange} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Price (₦)</label>
                   <input name="price" type="number" required placeholder="45000" className="w-full p-3 bg-white border border-gray-300 rounded-md text-gray-900 focus:ring-1 focus:ring-[#884A54] outline-none" value={formData.price} onChange={handleInputChange} />
                </div>
                <div>
                   <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Mood/Tag</label>
                   <input name="mood" type="text" placeholder="e.g. Floral • Fresh" className="w-full p-3 bg-white border border-gray-300 rounded-md text-gray-900 focus:ring-1 focus:ring-[#884A54] outline-none" value={formData.mood} onChange={handleInputChange} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Image Source</label>
                <div className="flex gap-2">
                    <select name="image" className="flex-1 p-3 bg-white border border-gray-300 rounded-md text-gray-900 focus:ring-1 focus:ring-[#884A54] outline-none" value={formData.image} onChange={handleInputChange}>
                        <option value="/perf.jpg">Perfume Bottle 1 (Local)</option>
                        <option value="/perf.jpg">Perfume Bottle 2 (Local)</option>
                        <option value="/perf.jpg">Perfume Bottle 3 (Local)</option>
                        <option value="https://images.unsplash.com/photo-1594035910387-fea4779426e9?auto=format&fit=crop&w=800">Pink Rose Mockup</option>
                    </select>
                    <div className="w-12 h-12 border rounded bg-gray-50 flex items-center justify-center overflow-hidden">
                        <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                </div>
              </div>
              <div className="pt-4">
                <AdminButton className="w-full justify-center" type="submit">Save Product</AdminButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}