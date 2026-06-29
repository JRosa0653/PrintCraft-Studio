/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import { SEO } from './components/SEO';
import { Product, CartItem, Order, SavedDesign } from './types';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { auth, signInWithGoogle, logoutUser } from './lib/firebase.ts';
import { onAuthStateChanged, User } from 'firebase/auth';
import { PRODUCTS } from './data';

// Lazy load non-home views for bundle size optimization and code splitting
const ShopView = React.lazy(() => import('./components/ShopView'));
const DesignerWorkspace = React.lazy(() => import('./components/DesignerWorkspace'));
const CartAndCheckout = React.lazy(() => import('./components/CartAndCheckout'));
const RAGAssistant = React.lazy(() => import('./components/RAGAssistant'));
const AdminDashboard = React.lazy(() => import('./components/AdminDashboard'));
const UserProfile = React.lazy(() => import('./components/UserProfile'));
const FaqView = React.lazy(() => import('./components/FaqView'));
const AboutView = React.lazy(() => import('./components/AboutView'));
const AdminAccessSystem = React.lazy(() => import('./components/AdminAccessSystem'));

function ViewLoadingFallback() {
  return (
    <div className="flex flex-col items-center justify-center py-20 min-h-[50vh] text-center">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-slate-500 font-medium text-sm">Loading Premium Experience...</p>
    </div>
  );
}

export default function App() {
  const [currentTab, setCurrentTab] = useState('home');
  const [dbUser, setDbUser] = useState<{ uid: string; email: string; displayName?: string; photoUrl?: string; isAdmin: boolean } | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  
  // Persistent Shopping Cart via relational Cloud SQL PostgreSQL Database
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [selectedBlankProduct, setSelectedBlankProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState('');

  const getSessionId = (): string => {
    let sid = localStorage.getItem('printcraft_session_id');
    if (!sid) {
      sid = `sess-${Math.random().toString(36).substring(2, 15)}-${Date.now()}`;
      localStorage.setItem('printcraft_session_id', sid);
    }
    return sid;
  };

  // Sync cart changes with the backend database
  const syncCartChangeToDb = async (prev: CartItem[], newItems: CartItem[]) => {
    try {
      const sid = getSessionId();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Session-ID': sid
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // 1. Cleared cart
      if (newItems.length === 0) {
        await fetch(`/api/cart?sessionId=${sid}`, {
          method: 'DELETE',
          headers
        });
        return;
      }

      // 2. Deleted items
      const deleted = prev.filter(oldIt => !newItems.some(newIt => newIt.id === oldIt.id));
      for (const item of deleted) {
        await fetch(`/api/cart/${item.id}`, {
          method: 'DELETE',
          headers
        });
      }

      // 3. Added or Updated items
      const changed = newItems.filter(newIt => {
        const oldIt = prev.find(o => o.id === newIt.id);
        return !oldIt || oldIt.quantity !== newIt.quantity || oldIt.color !== newIt.color || oldIt.size !== newIt.size;
      });

      for (const item of changed) {
        await fetch('/api/cart', {
          method: 'POST',
          headers,
          body: JSON.stringify({ item, sessionId: sid })
        });
      }
    } catch (err) {
      console.error("Failed to synchronize cart with the cloud database:", err);
    }
  };

  const customSetCartItems = (
    value: CartItem[] | ((prev: CartItem[]) => CartItem[])
  ) => {
    setCartItems(prev => {
      let newItems: CartItem[];
      if (typeof value === 'function') {
        newItems = value(prev);
      } else {
        newItems = value;
      }
      syncCartChangeToDb(prev, newItems);
      return newItems;
    });
  };

  // Load persistent cart from database on boot / token change
  useEffect(() => {
    async function loadCart() {
      try {
        const sid = getSessionId();
        const headers: Record<string, string> = {
          'X-Session-ID': sid
        };
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        const res = await fetch(`/api/cart?sessionId=${sid}`, { headers });
        if (res.ok) {
          const dbCart = await res.json();
          setCartItems(dbCart);
        }
      } catch (err) {
        console.error("Error loading persistent cart from database:", err);
      }
    }
    loadCart();
  }, [token]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const idToken = await user.getIdToken(true);
          
          // Merge guest cart with user cart in database before setting token
          const sid = localStorage.getItem('printcraft_session_id');
          if (sid) {
            try {
              await fetch('/api/cart/merge', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${idToken}`
                },
                body: JSON.stringify({ sessionId: sid })
              });
            } catch (err) {
              console.error("Error merging cart on login:", err);
            }
          }

          setToken(idToken);
          
          // Verify or Sync User Profile with PostgreSQL
          const res = await fetch('/api/orders', {
            headers: {
              'Authorization': `Bearer ${idToken}`
            }
          });
          
          if (res.ok) {
            const fetchedOrders = await res.json();
            setOrders(fetchedOrders);
          }
          
          // Fetch user details & saved designs & wishlist
          const designsRes = await fetch('/api/designs', {
            headers: { 'Authorization': `Bearer ${idToken}` }
          });
          if (designsRes.ok) {
            const fetchedDesigns = await designsRes.json();
            setSavedDesigns(fetchedDesigns);
          }

          const wishlistRes = await fetch('/api/wishlist', {
            headers: { 'Authorization': `Bearer ${idToken}` }
          });
          if (wishlistRes.ok) {
            const fetchedWishlist = await wishlistRes.json();
            setWishlist(fetchedWishlist);
          }
        } catch (error) {
          console.error("Error setting up authenticated user session data:", error);
        }
      } else {
        setToken(null);
        setOrders([]);
        setSavedDesigns([]);
        setWishlist([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch product catalog on boot
  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const list = await res.json();
          if (list && list.length > 0) {
            setProducts(list);
          }
        }
      } catch (err) {
        console.warn("Could not connect to catalog backend. Using static fallback.");
      }
    }
    loadProducts();
  }, []);

  const handleLogin = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        showToast(`👋 Welcome back, ${user.displayName || 'Creator'}!`);
      }
    } catch (err: any) {
      console.error("[LOGIN_FAILURE]", err);
      showToast(`❌ ${err.message || 'Google Sign-In failed.'}`);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      showToast("🔒 Logged out of PrintCraft account.");
      setCurrentTab('home');
    } catch (err) {
      showToast("❌ Error signing out.");
    }
  };

  const addToCart = (item: CartItem) => {
    customSetCartItems(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i);
      }
      return [...prev, item];
    });

    // Persistent Design saving to DB
    if (item.customDesign) {
      // Opt-in automatic save if logged in
      if (token) {
        fetch('/api/designs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(item.customDesign)
        }).then(res => {
          if (res.ok) {
            setSavedDesigns(prev => {
              if (prev.some(d => d.id === item.customDesign?.id)) return prev;
              return [item.customDesign!, ...prev];
            });
          }
        }).catch(err => console.error("Could not sync custom design:", err));
      } else {
        // Fallback local memory for guest
        setSavedDesigns(prev => {
          if (prev.some(d => d.id === item.customDesign?.id)) return prev;
          return [item.customDesign!, ...prev];
        });
      }
    }
  };

  const addToWishlist = async (product: Product) => {
    if (!token) {
      showToast("🔑 Please sign in with Google to manage your Wishlist!");
      handleLogin();
      return;
    }

    try {
      const res = await fetch('/api/wishlist/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId: product.id })
      });

      if (res.ok) {
        const status = await res.json();
        if (status.active) {
          setWishlist(prev => [...prev, product]);
          showToast(`💖 Added "${product.name}" to your wishlist!`);
        } else {
          setWishlist(prev => prev.filter(p => p.id !== product.id));
          showToast(`💔 Removed "${product.name}" from your wishlist.`);
        }
      }
    } catch (error) {
      showToast("⚠️ Failed to update wishlist.");
    }
  };

  const addOrder = async (order: Order) => {
    // Send order to PostgreSQL backend
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify(order)
      });

      if (res.ok) {
        // Fetch refreshed orders list
        if (token) {
          const fetchRes = await fetch('/api/orders', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (fetchRes.ok) {
            const list = await fetchRes.json();
            setOrders(list);
          }
        } else {
          setOrders(prev => [order, ...prev]);
        }
      }
    } catch (err) {
      console.error("Error creating live order:", err);
      setOrders(prev => [order, ...prev]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/30 flex flex-col justify-between selection:bg-blue-600 selection:text-white overflow-x-hidden">
      
      {/* Dynamic SEO Metadata, Open Graph, and JSON-LD structured schemas */}
      <SEO tab={currentTab} />

      {/* Toast Alert Feedback Overlay */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-6 bg-gray-950 text-white px-5 py-3.5 rounded-2xl shadow-2xl z-50 flex items-center gap-3 text-xs font-semibold border border-gray-800"
          >
            <Sparkles className="w-4.5 h-4.5 text-amber-300 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Responsive Header Navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          if (tab === 'profile') {
            setCurrentTab('account');
          } else if (tab === 'collections') {
            setCurrentTab('shop');
          } else {
            setCurrentTab(tab);
          }
        }}
        cartCount={cartItems.reduce((acc, it) => acc + it.quantity, 0)}
        wishlistCount={wishlist.length}
        openMiniCart={() => setCurrentTab('cart')}
        user={firebaseUser}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      {/* Primary Dynamic Main Screen Viewports with Suspense and Fallbacks */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Suspense fallback={<ViewLoadingFallback />}>
              {currentTab === 'home' && (
                <HomeView setCurrentTab={setCurrentTab} />
              )}

              {currentTab === 'shop' && (
                <ShopView
                  products={products}
                  addToCart={addToCart}
                  addToWishlist={addToWishlist}
                  setCurrentTab={setCurrentTab}
                  setSelectedBlankProduct={setSelectedBlankProduct}
                />
              )}

              {currentTab === 'designer' && (
                <DesignerWorkspace
                  selectedBlankProduct={selectedBlankProduct}
                  addToCart={addToCart}
                  showToast={showToast}
                  token={token}
                />
              )}

              {currentTab === 'cart' && (
                <CartAndCheckout
                  cartItems={cartItems}
                  setCartItems={customSetCartItems as any}
                  addOrder={addOrder}
                  showToast={showToast}
                  setCurrentTab={setCurrentTab}
                  user={firebaseUser}
                  onLogin={handleLogin}
                />
              )}

              {currentTab === 'admin' && (
                <AdminDashboard
                  orders={orders}
                  setOrders={setOrders}
                  showToast={showToast}
                  token={token}
                  onLogin={handleLogin}
                />
              )}

              {currentTab === 'account' && (
                <UserProfile
                  orders={orders}
                  savedDesigns={savedDesigns}
                  addToCart={addToCart}
                  setSelectedBlankProduct={setSelectedBlankProduct}
                  setCurrentTab={setCurrentTab}
                  showToast={showToast}
                  user={firebaseUser}
                  onLogin={handleLogin}
                  onLogout={handleLogout}
                />
              )}

              {currentTab === 'faq' && (
                <FaqView />
              )}

              {currentTab === 'about' && (
                <AboutView setCurrentTab={setCurrentTab} />
              )}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent floating Customer Support AI chatbot widget */}
      <Suspense fallback={null}>
        <RAGAssistant showToast={showToast} />
      </Suspense>

      {/* Secure Admin Access floating widget and login/session controller */}
      <Suspense fallback={null}>
        <AdminAccessSystem
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          showToast={showToast}
          onAdminStateChange={() => {}}
        />
      </Suspense>

      {/* Main Brand Footer Links and Newsletter */}
      <Footer setCurrentTab={setCurrentTab} />

    </div>
  );
}
