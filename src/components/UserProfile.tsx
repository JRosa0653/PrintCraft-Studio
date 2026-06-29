/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserCheck, FolderHeart, Calendar, History, ClipboardCheck, ArrowUpRight, Copy, Check } from 'lucide-react';
import { Order, SavedDesign, CartItem, Product } from '../types';
import { PRODUCTS } from '../data';

interface UserProfileProps {
  orders: Order[];
  savedDesigns: SavedDesign[];
  addToCart: (item: CartItem) => void;
  setSelectedBlankProduct: (product: Product) => void;
  setCurrentTab: (tab: string) => void;
  showToast: (msg: string) => void;
  user?: any;
  onLogin?: () => void;
  onLogout?: () => void;
}

export default function UserProfile({
  orders,
  savedDesigns,
  addToCart,
  setSelectedBlankProduct,
  setCurrentTab,
  showToast,
  user,
  onLogin,
  onLogout
}: UserProfileProps) {

  const handleCopyTracking = (trackNo: string) => {
    navigator.clipboard.writeText(trackNo);
    showToast("📋 DHL Tracking Number copied to clipboard!");
  };

  const handleLoadDesignIntoStudio = (design: SavedDesign) => {
    const parentGarment = PRODUCTS.find(p => p.name === design.garmentType) || PRODUCTS[0];
    setSelectedBlankProduct(parentGarment);
    setCurrentTab('designer');
    showToast(`🎨 Loaded saved design "${design.name}" into Custom Studio.`);
  };

  const handleReorderDesign = (design: SavedDesign) => {
    const parentGarment = PRODUCTS.find(p => p.name === design.garmentType) || PRODUCTS[0];
    const cartItem: CartItem = {
      id: `cart-reorder-${Date.now()}`,
      customDesign: design,
      color: design.color,
      size: design.size,
      quantity: 1,
      price: design.price,
      printingMethod: 'DTG Printing',
      specialInstructions: "Reordered saved design from Vault profile."
    };
    addToCart(cartItem);
    showToast(`🛒 Re-ordered custom design "${design.name}". Added 1x to Cart!`);
  };

  if (!user) {
    return (
      <div id="user-profile-login-container" className="pt-32 pb-24 max-w-md mx-auto px-4 font-sans text-center">
        <div className="bg-white border border-gray-100 p-8 rounded-3xl shadow-xl space-y-6">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <UserCheck className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Access Your Creator Account</h1>
            <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
              Sign in securely using Google OAuth to access your persistent Wishlist, Saved Designs Vault, and live Order History tracking.
            </p>
          </div>
          
          <button
            onClick={onLogin}
            className="w-full bg-gray-950 hover:bg-gray-800 text-white font-bold py-3.5 px-6 rounded-2xl text-xs transition-all flex items-center justify-center gap-3 cursor-pointer shadow-md"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="user-profile-container" className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans space-y-10">
      
      {/* Profile summary header */}
      <div className="bg-white border border-gray-100 p-8 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || "Avatar"}
              className="w-16 h-16 rounded-full object-cover border border-blue-100"
              referrerPolicy="no-referrer"
              loading="lazy"
            />
          ) : (
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xl font-sans">
              {(user.displayName || user.email || 'PC').substring(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-xl font-sans font-black text-gray-950">{user.displayName || "PrintCraft Creator"}</h1>
            <p className="text-xs text-gray-400 font-mono mt-0.5">{user.email || "Design Club Member"} • Registered 2026</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 py-0.5 px-2 rounded-md">
                15% discount active
              </span>
              <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 py-0.5 px-2 rounded-md">
                Verified Creator
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 text-center divide-x divide-gray-100">
          <div className="px-4">
            <span className="block text-2xl font-black text-gray-900">{orders.length}</span>
            <span className="text-[10px] font-mono text-gray-400 uppercase">Total Orders</span>
          </div>
          <div className="px-4">
            <span className="block text-2xl font-black text-gray-900">{savedDesigns.length}</span>
            <span className="text-[10px] font-mono text-gray-400 uppercase">Saved Designs</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Session Saved Designs Vault */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-gray-50">
            <h2 className="font-sans font-bold text-base text-gray-900 flex items-center gap-2">
              <FolderHeart className="w-5 h-5 text-red-500" />
              <span>Saved Designs Vault</span>
            </h2>
            <span className="text-xs text-gray-400 font-mono">My original creations</span>
          </div>

          {savedDesigns.length === 0 ? (
            <div className="bg-white border border-gray-100 p-8 rounded-3xl text-center space-y-3">
              <span className="block text-xs font-bold text-gray-900">Your design vault is empty</span>
              <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
                Start customized design session, and add them to your cart to save layouts securely inside your session vault.
              </p>
              <button
                onClick={() => setCurrentTab('designer')}
                className="bg-gray-950 text-white font-semibold py-2 px-4 rounded-xl text-xs cursor-pointer"
              >
                Go to Interactive Studio
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {savedDesigns.map((design) => (
                <div
                  key={design.id}
                  className="bg-white border border-gray-100 p-5 rounded-3xl shadow-sm flex gap-4 items-center justify-between hover:border-gray-200 transition-colors"
                >
                  <div className="flex gap-3 items-center">
                    <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center p-1 border border-gray-100">
                      <img
                        src={design.images[0]?.src || "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=300&q=80"}
                        alt={design.name}
                        className="h-full object-contain"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                    </div>
                    <div>
                      <h3 className="font-sans font-bold text-sm text-gray-900">{design.name}</h3>
                      <span className="text-[10px] text-gray-400 font-mono block mt-0.5">
                        {design.garmentType} • {design.color} • Size {design.size}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 text-right shrink-0">
                    <span className="text-xs font-bold text-blue-600 block">${design.price.toFixed(2)}</span>
                    <button
                      onClick={() => handleLoadDesignIntoStudio(design)}
                      className="text-[10px] font-mono text-gray-500 hover:text-gray-900 font-bold underline cursor-pointer"
                    >
                      Reload Layout
                    </button>
                    <button
                      onClick={() => handleReorderDesign(design)}
                      className="bg-gray-950 hover:bg-gray-800 text-white font-semibold py-1 px-2.5 rounded-lg text-[9px] cursor-pointer"
                    >
                      Add 1x to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Right Side: Order history */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-gray-50">
            <h2 className="font-sans font-bold text-base text-gray-900 flex items-center gap-2">
              <History className="w-5 h-5 text-blue-500" />
              <span>Order History & Dispatch Tracking</span>
            </h2>
            <span className="text-xs text-gray-400 font-mono">Fulfilled order invoices</span>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white border border-gray-100 p-8 rounded-3xl text-center space-y-3">
              <span className="block text-xs font-bold text-gray-900">No transactions recorded</span>
              <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
                Simulate checkout by completing shopping sessions to view live status updates, print details, and trackers.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-3 hover:border-gray-200 transition-all"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                    <div>
                      <span className="text-xs font-mono font-bold text-gray-900 block">Ref: #{ord.id}</span>
                      <span className="text-[9px] text-gray-400 font-mono block mt-0.5">{ord.date}</span>
                    </div>

                    <span className={`text-[9px] font-mono font-bold uppercase py-1 px-2 rounded-md ${
                      ord.status === 'Paid' ? 'bg-amber-50 text-amber-700' :
                      ord.status === 'Printing' ? 'bg-indigo-50 text-indigo-700 animate-pulse' :
                      ord.status === 'Shipped' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {ord.status}
                    </span>
                  </div>

                  {/* items summary line */}
                  <div className="space-y-1.5 text-xs text-gray-600">
                    {ord.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{item.quantity}x {item.customDesign ? item.customDesign.garmentType : item.product?.name} ({item.color})</span>
                        <span className="font-bold text-gray-800">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* tracking info */}
                  <div className="p-3 bg-gray-50 rounded-xl flex items-center justify-between text-[10px] font-mono">
                    <div>
                      <span className="text-gray-400 block uppercase text-[8px]">DHL Express Delivery code</span>
                      <span className="text-gray-800 font-bold">{ord.trackingNumber}</span>
                    </div>
                    <button
                      onClick={() => handleCopyTracking(ord.trackingNumber)}
                      className="p-1.5 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-500 cursor-pointer"
                      title="Copy Tracker"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <span className="text-xs font-black text-gray-950">Grand Total: ${ord.total.toFixed(2)}</span>
                    <button
                      onClick={() => {
                        ord.items.forEach(it => addToCart({ ...it, id: `cart-reorder-${Date.now()}-${Math.random()}` }));
                        showToast("🛒 All items from Order re-added to your Cart!");
                      }}
                      className="text-xs font-mono font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      Re-order All Items
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
