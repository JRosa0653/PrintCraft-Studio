/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  DollarSign, ShoppingBag, FolderGit, Star, ShieldAlert, CheckCircle, Package, 
  Truck, UserCheck, Plus, Trash2, ArrowUpRight, TrendingUp, LayoutDashboard, 
  Layers, RefreshCw, Bot, Ticket, MessageSquare, Image as ImageIcon, Users, 
  FileText, Settings, Search, Menu, X, Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order, Product, Review } from '../types';
import { PRODUCTS, REVIEWS } from '../data';

// Import upgraded modular sub-components
import ExecutiveDashboard from './admin/ExecutiveDashboard';
import OrdersManagement from './admin/OrdersManagement';
import ProductManagement from './admin/ProductManagement';
import InventoryManagement from './admin/InventoryManagement';
import PrintingQueue from './admin/PrintingQueue';
import AIManager from './admin/AIManager';
import MarketingCoupons from './admin/MarketingCoupons';
import ReviewsManager from './admin/ReviewsManager';
import MediaManager from './admin/MediaManager';
import CustomerSupport from './admin/CustomerSupport';
import EmployeeManagement from './admin/EmployeeManagement';
import AuditLogCenter from './admin/AuditLogCenter';
import SaaSSettings from './admin/SaaSSettings';

interface AdminDashboardProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  showToast: (msg: string) => void;
  token?: string | null;
  onLogin?: () => void;
}

export default function AdminDashboard({
  orders,
  setOrders,
  showToast,
  token,
  onLogin
}: AdminDashboardProps) {
  // Navigation sidebar tab state
  const [activeAdminTab, setActiveAdminTab] = useState<string>('dashboard');
  
  // Sidebar responsive toggle
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Global Search Ctrl + K command center overlay state
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');

  // Notifications bell mock list
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState([
    { id: 'n1', title: 'Critical Stock Alert', desc: 'Combed ring-spun White (M) dropped below 20 blanks.', time: '2 mins ago' },
    { id: 'n2', title: 'New Custom Design', desc: 'Sarah Jenkins created and saved a vintage dual-sleeved overlay.', time: '1 hour ago' }
  ]);

  // Command palette hotkey event listener (Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Menu items config list
  const menuItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Fulfillment Orders', icon: ShoppingBag, badge: orders.length || undefined },
    { id: 'blanks', label: 'Apparel Templates', icon: FolderGit },
    { id: 'inventory', label: 'Stock & Inventory', icon: Package },
    { id: 'printing', label: 'Printing Queue', icon: RefreshCw },
    { id: 'ai', label: 'AI Prompt Manager', icon: Bot },
    { id: 'coupons', label: 'Campaign Coupons', icon: Ticket },
    { id: 'reviews', label: 'Review Moderation', icon: Star },
    { id: 'media', label: 'Asset Drive Manager', icon: ImageIcon },
    { id: 'support', label: 'Client Support Inbox', icon: MessageSquare },
    { id: 'team', label: 'Teammates & Access', icon: Users },
    { id: 'audit', label: 'Operational Audits', icon: FileText },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  // Helper search matching
  const searchResults = () => {
    if (!globalQuery) return [];
    const q = globalQuery.toLowerCase();
    const results: Array<{ type: string; title: string; subtitle: string; actionTab: string }> = [];

    // Search Orders
    orders.forEach(o => {
      if (o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)) {
        results.push({
          type: 'Order',
          title: `Order #${o.id} - ${o.customerName}`,
          subtitle: `Fulfillment status: ${o.status} | Total: $${o.total}`,
          actionTab: 'orders'
        });
      }
    });

    // Search Blanks Products
    PRODUCTS.forEach(p => {
      if (p.name.toLowerCase().includes(q)) {
        results.push({
          type: 'Garment Template',
          title: p.name,
          subtitle: `${p.category} - Base Cost: $${p.price}`,
          actionTab: 'blanks'
        });
      }
    });

    return results;
  };

  const handleSelectSearchResult = (res: { actionTab: string }) => {
    setActiveAdminTab(res.actionTab);
    setSearchOpen(false);
    setGlobalQuery('');
    showToast(`🎯 Switched layout tab view to ${res.actionTab}`);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pt-20 flex relative font-sans">
      
      {/* 1. Global Command Palette CTRL + K Overlay Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[10vh] bg-slate-950/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-lg bg-white border border-slate-100 rounded-3xl shadow-2xl overflow-hidden relative"
            >
              <button 
                onClick={() => setSearchOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 font-mono font-bold text-xs"
              >
                [ESC]
              </button>

              <div className="p-5 border-b border-slate-50 flex items-center gap-3">
                <Search className="w-5 h-5 text-indigo-600 shrink-0" />
                <input 
                  type="text" 
                  autoFocus
                  placeholder="Global search orders, blanks, or campaign settings..."
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  className="w-full bg-transparent text-slate-900 placeholder-slate-400 font-medium text-sm outline-none"
                />
              </div>

              <div className="p-4 max-h-72 overflow-y-auto divide-y divide-slate-50">
                {searchResults().map((res, idx) => (
                  <div 
                    key={idx}
                    onClick={() => handleSelectSearchResult(res)}
                    className="py-3 px-2 hover:bg-slate-50 rounded-xl cursor-pointer flex justify-between items-center transition-all text-xs"
                  >
                    <div>
                      <span className="text-[10px] text-indigo-600 font-mono font-bold uppercase block">{res.type}</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{res.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{res.subtitle}</span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-300" />
                  </div>
                ))}
                
                {globalQuery && searchResults().length === 0 && (
                  <p className="text-center py-6 text-xs text-slate-400 font-mono">No matching records found in system indexing.</p>
                )}

                {!globalQuery && (
                  <div className="text-center py-8 space-y-2 text-slate-400 text-xs font-mono">
                    <p>Start typing to search global system directories.</p>
                    <p className="text-[10px] opacity-70">Shortcut: Press <kbd className="bg-slate-100 px-1 rounded text-[9px] border">Ctrl + K</kbd> to toggle command bar</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Responsive Side Navigation drawer */}
      <aside className={`fixed lg:static top-20 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Navigation list menu */}
        <div className="p-4 space-y-6 flex-grow overflow-y-auto">
          
          <div className="space-y-1">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-widest block pl-3">Administrative Desk</span>
            
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeAdminTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveAdminTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                      isActive 
                        ? 'bg-indigo-600 text-white' 
                        : 'hover:bg-slate-800 hover:text-white text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="bg-red-500 text-white text-[9px] font-mono font-black py-0.5 px-1.5 rounded-full">{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Bottom footer bar inside sidebar */}
        <div className="p-4 border-t border-slate-800 flex items-center gap-2 text-xs">
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white shrink-0">
            A
          </div>
          <div className="min-w-0">
            <span className="font-bold text-white block truncate leading-tight">Alexander (Owner)</span>
            <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Admin Account active</span>
          </div>
        </div>
      </aside>

      {/* 3. Main Body Container layout */}
      <main className="flex-grow min-w-0 flex flex-col">
        
        {/* Sub-header Controls bar */}
        <header className="bg-white border-b border-slate-100 py-3.5 px-6 flex items-center justify-between sticky top-20 z-35">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(prev => !prev)}
              className="lg:hidden p-2 hover:bg-slate-50 rounded-xl text-slate-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Quick search button */}
            <button 
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2.5 text-xs text-slate-400 bg-slate-50 border border-slate-100 hover:bg-slate-100 rounded-xl px-4 py-2 text-left w-48 sm:w-64 transition-all"
            >
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Global Search...</span>
              <kbd className="ml-auto bg-white border border-slate-200/80 rounded px-1 text-[9px] font-mono shadow-sm hidden sm:inline-block">Ctrl+K</kbd>
            </button>
          </div>

          {/* Right actions: Notifications Bell */}
          <div className="flex items-center gap-4 relative">
            <button 
              onClick={() => setNotificationsOpen(prev => !prev)}
              className="p-2 hover:bg-slate-50 rounded-xl text-slate-500 relative cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              )}
            </button>

            {/* Notifications overlay card */}
            <AnimatePresence>
              {notificationsOpen && (
                <div className="absolute right-0 top-12 w-80 bg-white border border-slate-150 rounded-3xl p-4 shadow-2xl z-50 space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                    <span className="text-xs font-bold text-slate-950">Fulfillment Alerts</span>
                    <button 
                      onClick={() => { setUnreadNotifications([]); setNotificationsOpen(false); showToast('🔔 Notification board cleared.'); }}
                      className="text-[9px] font-mono text-slate-400 hover:text-slate-900 font-bold"
                    >
                      CLEAR ALL
                    </button>
                  </div>

                  <div className="space-y-2.5 max-h-60 overflow-y-auto">
                    {unreadNotifications.map((notif) => (
                      <div key={notif.id} className="text-xs space-y-0.5">
                        <span className="font-bold text-slate-900 block leading-tight">{notif.title}</span>
                        <p className="text-slate-500 text-[10px] leading-relaxed">{notif.desc}</p>
                        <span className="text-[9px] text-slate-400 font-mono block pt-0.5">{notif.time}</span>
                      </div>
                    ))}
                    {unreadNotifications.length === 0 && (
                      <p className="text-center py-6 text-xs text-slate-400 font-mono">No new warnings active.</p>
                    )}
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Scrollable layout for tabs */}
        <div className="p-6 sm:p-8 space-y-6 flex-grow overflow-y-auto max-w-7xl w-full mx-auto pb-24">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeAdminTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              
              {activeAdminTab === 'dashboard' && (
                <ExecutiveDashboard 
                  orders={orders} 
                  onTabChange={(tab) => setActiveAdminTab(tab)} 
                />
              )}

              {activeAdminTab === 'orders' && (
                <OrdersManagement 
                  orders={orders} 
                  setOrders={setOrders} 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'blanks' && (
                <ProductManagement 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'inventory' && (
                <InventoryManagement 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'printing' && (
                <PrintingQueue 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'ai' && (
                <AIManager 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'coupons' && (
                <MarketingCoupons 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'reviews' && (
                <ReviewsManager 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'media' && (
                <MediaManager 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'support' && (
                <CustomerSupport 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'team' && (
                <EmployeeManagement 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'audit' && (
                <AuditLogCenter 
                  showToast={showToast} 
                />
              )}

              {activeAdminTab === 'settings' && (
                <SaaSSettings 
                  showToast={showToast} 
                />
              )}

            </motion.div>
          </AnimatePresence>

        </div>

      </main>

    </div>
  );
}
