/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, ArrowRight, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
}

export default function Footer({ setCurrentTab }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setStatus('error');
      setMessage('Please enter a valid email.');
      return;
    }

    setStatus('success');
    setMessage("🎉 Awesome! Check your inbox for 15% off code: 'CRAFT15'");
    setEmail('');
  };

  const columns = [
    {
      title: "Design Studio",
      links: [
        { name: "Design Your Shirt", tab: "designer" },
        { name: "Premium Materials", tab: "home" },
        { name: "FAQ Guidelines", tab: "faq" },
        { name: "Company Mission", tab: "about" }
      ]
    },
    {
      title: "Store Catalog",
      links: [
        { name: "Shop Apparel", tab: "shop" },
        { name: "New Arrivals", tab: "shop" },
        { name: "Signature Collections", tab: "collections" }
      ]
    },
    {
      title: "Company & Support",
      links: [
        { name: "About PrintCraft", tab: "about" },
        { name: "Get Support", tab: "faq" }
      ]
    }
  ];

  const handleDoubleClick = () => {
    const event = new CustomEvent('printcraft_enable_admin_widget');
    window.dispatchEvent(event);
  };

  return (
    <footer id="main-footer" className="bg-gray-950 text-white pt-16 pb-8 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Newsletter Call to action */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-gray-800">
          <div className="lg:col-span-6">
            <h3 className="text-xl font-bold tracking-tight mb-2">Join the Design Club</h3>
            <p className="text-gray-400 text-sm max-w-md leading-relaxed">
              Subscribe to unlock premium custom design templates, early access to seasonal blanks, and exclusive bulk tier rate codes.
            </p>
          </div>
          <div className="lg:col-span-6">
            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-grow">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setStatus('idle'); }}
                    placeholder="Enter your professional email"
                    className="w-full bg-gray-900 border border-gray-800 focus:border-gray-700 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-gray-500 outline-none transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-white text-gray-950 font-medium py-3 px-6 rounded-xl hover:bg-gray-100 transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer text-sm"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {status !== 'idle' && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className={`flex items-center gap-2 text-xs p-3 rounded-lg ${
                      status === 'success' ? 'bg-emerald-950/50 text-emerald-300' : 'bg-red-950/50 text-red-300'
                    }`}
                  >
                    {status === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    <span>{message}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>

        {/* Multi-column grid */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10 py-16">
          <div className="col-span-2 md:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center bg-white text-gray-950 rounded-lg">
                <svg className="w-4.5 h-4.5 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                  <path d="M4 9a1 1 0 011-1h2.2a2 2 0 001.6-.8l1.4-1.9a3 3 0 014.8 0l1.4 1.9a2 2 0 001.6  .8H19a1 1 0 011 1v4a3 3 0 01-3 3h-1.5a1.5 1.5 0 00-1.5 1.5V20a1 1 0 01-1 1h-4a1 1 0 01-1-1v-2.5A1.5 1.5 0 009.5 16H8a3 3 0 01-3-3V9z" />
                </svg>
              </div>
              <span className="font-bold text-lg tracking-tight">PrintCraft Studio</span>
            </div>
            <p className="text-gray-400 text-xs max-w-sm leading-relaxed">
              Premium t-shirt designer studio. We fuse enterprise technology with artisan craftsmanship to deliver apparel that users represent with absolute pride.
            </p>
            <div className="flex gap-3 pt-2">
              {['Instagram', 'Facebook', 'Twitter', 'WhatsApp'].map((s) => (
                <span
                  key={s}
                  className="text-xs text-gray-400 hover:text-white cursor-pointer transition-colors"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="col-span-2 md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {columns.map((col) => (
              <div key={col.title} className="space-y-4">
                <h4 className="text-xs font-mono tracking-wider uppercase text-gray-300 font-bold">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.name}>
                      <button
                        onClick={() => setCurrentTab(link.tab)}
                        className="text-gray-400 hover:text-white text-sm transition-colors cursor-pointer text-left"
                      >
                        {link.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Copy bar */}
        <div className="pt-8 border-t border-gray-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 font-mono">
          <p className="cursor-pointer select-none" onDoubleClick={handleDoubleClick} title="Double-click to enable Admin Access system">© {new Date().getFullYear()} PrintCraft Studio Inc. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="hover:text-gray-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-gray-300 cursor-pointer">Terms of Service</span>
            <span className="hover:text-gray-300 cursor-pointer">Cookie Configuration</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
