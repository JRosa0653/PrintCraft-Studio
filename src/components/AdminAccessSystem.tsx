/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Lock, Shield, X, Eye, EyeOff, Loader2, LogOut, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminAccessSystemProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  showToast: (msg: string) => void;
  onAdminStateChange: (isActive: boolean) => void;
}

export default function AdminAccessSystem({
  currentTab,
  setCurrentTab,
  showToast,
  onAdminStateChange,
}: AdminAccessSystemProps) {
  const [isWidgetEnabled, setIsWidgetEnabled] = useState(() => {
    try {
      return localStorage.getItem('printcraft_admin_widget') === 'true';
    } catch {
      return false;
    }
  });

  const [isOpen, setIsOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [failedAttemptsCount, setFailedAttemptsCount] = useState(0);

  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityTimeRef = useRef<number>(Date.now());

  // 1. Detect explicit enablement via URL parameter (?admin=true)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
      setIsWidgetEnabled(true);
      localStorage.setItem('printcraft_admin_widget', 'true');
      showToast('🔒 Secure Admin Access Widget is now visible in the bottom-left corner!');
      // Clean query parameter from URL bar without refreshing
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, []);

  // 2. Secret double-click listener on footer copyright text
  useEffect(() => {
    const handleFooterSecretTrigger = (e: CustomEvent) => {
      setIsWidgetEnabled(true);
      localStorage.setItem('printcraft_admin_widget', 'true');
      showToast('🛡️ Admin Access System Widget explicitly enabled!');
    };

    window.addEventListener('printcraft_enable_admin_widget' as any, handleFooterSecretTrigger);
    return () => {
      window.removeEventListener('printcraft_enable_admin_widget' as any, handleFooterSecretTrigger);
    };
  }, []);

  // 3. Verify active session with custom HTTP-only cookies on startup
  const checkActiveSession = async () => {
    try {
      const res = await fetch('/api/admin/check-session');
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setIsAdminLoggedIn(true);
          onAdminStateChange(true);
          return true;
        }
      }
    } catch (err) {
      console.warn('Could not verify secure admin session on startup');
    }
    setIsAdminLoggedIn(false);
    onAdminStateChange(false);
    return false;
  };

  useEffect(() => {
    checkActiveSession();
  }, []);

  // 4. Inactivity Timer (Automatic expiration after 15 minutes)
  const resetInactivityTimer = () => {
    lastActivityTimeRef.current = Date.now();
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }

    if (isAdminLoggedIn) {
      inactivityTimerRef.current = setTimeout(() => {
        handleAutoLogout();
      }, 15 * 60 * 1000); // 15 minutes of inactivity
    }
  };

  const handleAutoLogout = async () => {
    if (!isAdminLoggedIn) return;
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch (err) {
      console.error('Error logging out during session timeout:', err);
    }
    setIsAdminLoggedIn(false);
    onAdminStateChange(false);
    showToast('⏳ Admin session expired automatically due to inactivity.');
    if (currentTab === 'admin') {
      setCurrentTab('home');
    }
  };

  useEffect(() => {
    if (isAdminLoggedIn) {
      resetInactivityTimer();

      const events = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll', 'click'];
      const eventHandler = () => resetInactivityTimer();

      events.forEach((event) => {
        window.addEventListener(event, eventHandler);
      });

      return () => {
        if (inactivityTimerRef.current) {
          clearTimeout(inactivityTimerRef.current);
        }
        events.forEach((event) => {
          window.removeEventListener(event, eventHandler);
        });
      };
    }
  }, [isAdminLoggedIn, currentTab]);

  // 5. Intercept unauthenticated entries to the Admin Dashboard
  useEffect(() => {
    if (currentTab === 'admin' && !isAdminLoggedIn) {
      // Check again to ensure no race condition
      checkActiveSession().then((authenticated) => {
        if (!authenticated) {
          setCurrentTab('home');
          setIsOpen(true);
          showToast('🔑 Please sign in with administrator credentials first.');
        }
      });
    }
  }, [currentTab, isAdminLoggedIn]);

  // 6. Submit secure login form
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setErrorMsg('Please supply both username and password.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        setIsAdminLoggedIn(true);
        onAdminStateChange(true);
        setIsOpen(false);
        setPassword('');
        setFailedAttemptsCount(0);
        showToast('🔓 Administrator access authenticated successfully!');
        setCurrentTab('admin');
      } else {
        const errorData = await res.json();
        setErrorMsg(errorData.error || 'Authentication rejected. Invalid credentials.');
        setFailedAttemptsCount((prev) => prev + 1);
        if (res.status === 429) {
          setErrorMsg('Too many failed login attempts. This IP has been rate-limited.');
        }
      }
    } catch (err) {
      setErrorMsg('Failed to establish a secure link with the authenticator server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoutClick = async () => {
    try {
      const res = await fetch('/api/admin/logout', { method: 'POST' });
      if (res.ok) {
        setIsAdminLoggedIn(false);
        onAdminStateChange(false);
        showToast('🔒 Admin session terminated securely.');
        if (currentTab === 'admin') {
          setCurrentTab('home');
        }
      }
    } catch (err) {
      showToast('⚠️ Session logout call encountered a networking error.');
    }
  };

  return (
    <>
      {/* 1. Small, Discreet Floating Admin Access Widget */}
      {isWidgetEnabled && (
        <div className="fixed bottom-6 left-6 z-40 flex flex-col gap-2">
          {isAdminLoggedIn ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentTab('admin')}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-full shadow-lg border text-xs font-bold transition-all cursor-pointer ${
                  currentTab === 'admin'
                    ? 'bg-red-600 text-white border-red-700'
                    : 'bg-gray-900 text-white border-gray-800 hover:bg-gray-800'
                }`}
                title="Open Admin Panel"
              >
                <Activity className="w-3.5 h-3.5 animate-pulse text-red-400" />
                <span>Admin SaaS</span>
              </button>

              <button
                onClick={handleLogoutClick}
                className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 p-2.5 rounded-full shadow-lg transition-all cursor-pointer flex items-center justify-center"
                title="Logout Custom Admin"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsOpen(true)}
              className="bg-white/40 hover:bg-white text-gray-400 hover:text-gray-900 border border-gray-100 p-2.5 rounded-full shadow-sm transition-all cursor-pointer backdrop-blur-sm flex items-center justify-center hover:scale-105 active:scale-95"
              title="Administrator Secure Hub"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* 2. Secure Login Modal Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-white border border-gray-100 rounded-3xl shadow-2xl p-7 space-y-6 relative overflow-hidden"
            >
              {/* Modal close */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 p-1.5 text-gray-400 hover:bg-gray-50 hover:text-gray-900 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <Shield className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-black text-gray-950 font-sans tracking-tight">Admin Authentication</h2>
                <p className="text-[11px] text-gray-500 font-sans max-w-xs mx-auto leading-relaxed">
                  Provide credentials for local administrator access. Authentication is verified through cryptographic hashing and HTTP-only cookies.
                </p>
              </div>

              {errorMsg && (
                <div className="bg-red-50 text-red-700 text-xs py-2.5 px-3.5 rounded-xl border border-red-100 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0" />
                  <span className="leading-tight font-medium">{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 block">Username</label>
                  <input
                    type="text"
                    required
                    disabled={isLoading}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin"
                    className="w-full bg-gray-50 border border-gray-100 focus:border-red-500 focus:bg-white text-xs py-3 px-4 rounded-2xl transition-all outline-none text-gray-900 font-sans shadow-sm"
                  />
                </div>

                <div className="space-y-1.5 relative">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 block">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      disabled={isLoading}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-gray-50 border border-gray-100 focus:border-red-500 focus:bg-white text-xs py-3 pl-4 pr-10 rounded-2xl transition-all outline-none text-gray-900 font-sans shadow-sm"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute top-1/2 right-3.5 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-900 rounded-lg transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-red-600 hover:bg-red-500 disabled:bg-gray-300 text-white font-bold py-3.5 rounded-2xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-red-100 mt-2 hover:translate-y-[-1px] active:translate-y-0"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <span>Access Admin SaaS</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
