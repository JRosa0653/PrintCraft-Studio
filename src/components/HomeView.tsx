/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, Wand2, ShieldCheck, Truck, ThumbsUp, RefreshCw, Zap, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { REVIEWS } from '../data';

interface HomeViewProps {
  setCurrentTab: (tab: string) => void;
}

export default function HomeView({ setCurrentTab }: HomeViewProps) {
  const [shirtsPrinted, setShirtsPrinted] = useState(512400);

  useEffect(() => {
    // Increment count live to represent a bustling real platform
    const interval = setInterval(() => {
      setShirtsPrinted(prev => prev + Math.floor(Math.random() * 3) + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const trustIndicators = [
    { icon: <Truck className="w-5 h-5 text-blue-600" />, title: "Express Logistics", desc: "Standard free delivery over $75" },
    { icon: <ShieldCheck className="w-5 h-5 text-emerald-600" />, title: "Premium Guarantee", desc: "Defect-free alignment promise" },
    { icon: <ThumbsUp className="w-5 h-5 text-orange-600" />, title: "Satisfied Customers", desc: "Rated 4.9/5 by 12,000+ creators" },
    { icon: <RefreshCw className="w-5 h-5 text-indigo-600" />, title: "Bulk Scaling Tiers", desc: "Up to 45% discount on custom blanks" }
  ];

  const steps = [
    { num: "01", title: "Select Your Blank", desc: "Choose from retail-fit lightweight crewnecks, heavy streetwear drop-shoulders, or corporate polos." },
    { num: "02", title: "Apply Visual Elements", desc: "Upload detailed team vectors, add custom letterings, or prompt our server-side PrintCraft Gemini AI." },
    { num: "03", title: "Specify Production Method", desc: "Select high-gradient DTG, long-life Screen Printing, heavy-duty DTF, or rich embroidered stitching." },
    { num: "04", title: "Get Custom Apparel Shipped", desc: "Your apparel goes through visual file verification, high-fidelity printing, and double quality inspection." }
  ];

  return (
    <div id="home-view-container" className="pt-24 space-y-16">
      
      {/* Premium Hero Banner Section */}
      <section className="relative overflow-hidden bg-white py-16 md:py-24 px-4 sm:px-6 lg:px-8 border-b border-gray-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          
          <div className="lg:col-span-6 space-y-8 flex flex-col justify-center">
            
            {/* Tagline emblem */}
            <div className="self-start inline-flex items-center gap-2 px-3.5 py-1 bg-blue-50 text-[#2563EB] rounded-full text-xs font-bold tracking-wide uppercase select-none">
              <span className="flex h-2 w-2 rounded-full bg-[#2563EB] animate-pulse"></span>
              Enterprise Ready
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-[72px] leading-[0.95] font-bold tracking-tighter text-[#111111] mb-2 font-sans">
              Design.<br/>Print.<br/>Wear.
            </h1>

            <p className="text-lg text-gray-500 max-w-[480px] leading-relaxed">
              Premium custom apparel with professional printing, AI-powered design tools, and worldwide shipping. Create gorgeous customized items right from your browser.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => setCurrentTab('designer')}
                className="px-8 py-4 bg-[#111111] text-white rounded-xl font-semibold text-base shadow-xl shadow-gray-200 hover:bg-[#2563EB] transition-colors active:scale-98 cursor-pointer"
              >
                Start Designing
              </button>
              <button
                onClick={() => setCurrentTab('shop')}
                className="px-8 py-4 bg-white border border-gray-200 text-[#111111] rounded-xl font-semibold text-base hover:bg-gray-50 transition-colors active:scale-98 cursor-pointer"
              >
                Browse Collections
              </button>
            </div>

            {/* Statistics */}
            <div className="mt-8 flex items-center gap-12 border-t border-gray-100 pt-8">
              <div>
                <span className="block text-2xl font-bold font-sans text-[#111111]">{shirtsPrinted.toLocaleString()}</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Shirts Printed</span>
              </div>
              <div>
                <span className="block text-2xl font-bold font-sans text-[#111111]">120k+</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Happy Clients</span>
              </div>
              <div>
                <span className="block text-2xl font-bold font-sans text-[#111111]">4.9/5</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Avg. Rating</span>
              </div>
            </div>

          </div>

          {/* Right Hero Image Column */}
          <div className="lg:col-span-6 bg-[#F9FAFB] border border-gray-100 rounded-3xl relative p-8 sm:p-12 flex items-center justify-center overflow-hidden min-h-[480px]">
            {/* Studio Background Graphics */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
              <div className="grid grid-cols-12 h-full w-full">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="border-r border-black h-full"></div>
                ))}
              </div>
            </div>

            {/* Interactive Designer Card */}
            <div className="w-full max-w-[380px] bg-white rounded-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.12)] border border-gray-100 overflow-hidden relative z-10">
              <div className="h-12 bg-gray-50 border-b border-gray-100 px-6 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Design Canvas</span>
                <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                  <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                  <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                </div>
              </div>
              
              <div className="p-6 flex flex-col items-center">
                <div className="relative w-full aspect-square bg-gray-50 rounded-2xl flex items-center justify-center border border-dashed border-gray-200">
                  {/* T-Shirt Mockup SVG */}
                  <svg className="w-48 h-48 text-[#111111]/90" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 2L2 4v3a2 2 0 002 2h1a1 1 0 011 1v11a1 1 0 001 1h10a1 1 0 001-1V10a1 1 0 011-1h1a2 2 0 002-2V4l-5-2h-3a2 2 0 00-4 0H7z" />
                  </svg>
                  {/* AI Overlay Design */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <div className="w-20 h-20 bg-[#111111] rounded-full border-2 border-white flex items-center justify-center opacity-90 shadow-lg">
                      <span className="text-white font-serif italic text-[10px] tracking-tighter">PREMIUM</span>
                    </div>
                    <div className="mt-3 bg-black/80 px-2 py-1 rounded backdrop-blur text-[8px] text-white font-mono uppercase">AI Generated: Minimalist Logo</div>
                  </div>
                </div>
                
                {/* Tool Sidebar */}
                <div className="mt-4 w-full grid grid-cols-4 gap-2.5">
                  <div className="aspect-square bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center text-[#2563EB]">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                      <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                  </div>
                  <div className="aspect-square bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                  </div>
                  <div className="aspect-square bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                    </svg>
                  </div>
                  <div className="aspect-square bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 font-bold text-[10px]">AI</div>
                </div>
              </div>

              {/* Floating Tooltip */}
              <div className="absolute bottom-12 -right-4 bg-[#F97316] text-white p-3 rounded-2xl shadow-xl flex items-center gap-2.5 z-20">
                <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                  <svg className="w-4.5 h-4.5" fill="white" viewBox="0 0 24 24">
                    <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/>
                  </svg>
                </div>
                <div>
                  <div className="text-[8px] font-bold uppercase tracking-widest opacity-80 leading-none">Design Score</div>
                  <div className="text-sm font-bold mt-0.5">98% Quality</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* Bottom Bar: Trusted By Enterprise Partners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="bg-white border border-gray-100 rounded-3xl p-6 px-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Enterprise Partners</span>
            <div className="flex flex-wrap items-center gap-8 sm:gap-10 opacity-30 grayscale select-none">
              <div className="text-lg font-black tracking-tighter">TECHFLOW</div>
              <div className="text-lg font-black tracking-tighter">AVALON</div>
              <div className="text-lg font-black tracking-tighter">NEXUS</div>
              <div className="text-lg font-black tracking-tighter">CORE.HQ</div>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="text-gray-400">Ready to order bulk?</span>
            <button 
              onClick={() => setCurrentTab('shop')} 
              className="text-[#2563EB] flex items-center gap-1 hover:underline cursor-pointer"
            >
              Get a Quote 
              <svg className="w-3.5 h-3.5 stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* Trust Indicators bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-white border border-gray-100 p-8 rounded-3xl shadow-sm">
          {trustIndicators.map((item, index) => (
            <div key={index} className="flex gap-4 items-start">
              <div className="p-3 bg-gray-50 rounded-2xl">
                {item.icon}
              </div>
              <div>
                <h4 className="font-sans font-bold text-sm text-gray-900">{item.title}</h4>
                <p className="text-gray-500 text-xs mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Materials Comparison & Quality showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-3xl font-sans font-black text-gray-950 tracking-tight leading-tight">
              Only the Finest Blanks. <br />
              No Cheap Plastic Fibers.
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              We understand that the canvas defines the artwork. All of our custom apparel is crafted using combed, ring-spun long staple cottons. They undergo compact singeing and pre-shrinking to guarantee they feel incredibly luxurious and retain their fits through endless laundry cycles.
            </p>
            
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2"></div>
                <div>
                  <span className="block font-bold text-sm text-gray-900">4.3 oz Ringspun Cotton</span>
                  <span className="text-xs text-gray-500 leading-normal block">Feather-light but incredibly dense stitch matrix, optimal for detail DTG gradient artwork.</span>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full mt-2"></div>
                <div>
                  <span className="block font-bold text-sm text-gray-900">7.5 oz Heavyweight Carded Jersey</span>
                  <span className="text-xs text-gray-500 leading-normal block">Rugged streetwear texture, premium mock-neck collar, extremely durable for multi-spot screen printing.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-2xl space-y-3">
              <img
                src="https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=80"
                alt="Embroidery printing detail close up"
                className="w-full h-48 object-cover rounded-xl shadow-sm"
                referrerPolicy="no-referrer"
                loading="lazy"
              />
              <span className="text-xs font-mono font-bold text-indigo-600 uppercase">Textured Stitching</span>
              <h3 className="font-bold text-base text-gray-950">Artisan Embroidery</h3>
              <p className="text-gray-500 text-xs">High thread density, thick satin stitching, perfect for adding timeless luxury to corporate logos.</p>
            </div>

            <div className="bg-gray-50 p-6 rounded-2xl space-y-3">
              <img
                src="https://images.unsplash.com/photo-1562157873-818bc0726f68?w=500&q=80"
                alt="Direct to garment custom print process close up"
                className="w-full h-48 object-cover rounded-xl shadow-sm"
                referrerPolicy="no-referrer"
                loading="lazy"
              />
              <span className="text-xs font-mono font-bold text-amber-600 uppercase">High Definition Inks</span>
              <h3 className="font-bold text-base text-gray-950">Direct-to-Garment Line</h3>
              <p className="text-gray-500 text-xs">Aqueous eco-friendly inks sink straight into fibers. Delivers photorealistic 300 DPI outputs.</p>
            </div>
          </div>

        </div>
      </section>

      {/* How It Works process roadmap */}
      <section className="bg-gray-50/50 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center space-y-3 mb-12">
            <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-widest">Seamless Merchandising</span>
            <h2 className="text-3xl font-sans font-black text-gray-900 tracking-tight">The PrintCraft Design Timeline</h2>
            <p className="text-gray-500 text-sm max-w-xl mx-auto">
              We have condensed custom apparel creation down to four effortless phases. From ideation to shipping.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="bg-white p-6 rounded-3xl shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                <span className="absolute -top-4 -right-2 font-mono font-black text-6xl text-gray-100 select-none group-hover:text-gray-200 transition-colors">
                  {step.num}
                </span>
                <div className="space-y-3 z-10 relative">
                  <h3 className="font-sans font-bold text-base text-gray-900 pt-4">{step.title}</h3>
                  <p className="text-gray-500 text-xs leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Reviews & Social Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="text-center space-y-2 mb-12">
          <span className="text-xs font-mono font-bold text-indigo-600 uppercase tracking-widest">Approved by Creators</span>
          <h2 className="text-3xl font-sans font-black text-gray-900 tracking-tight">What the Design Club is Saying</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {REVIEWS.map((review) => (
            <div key={review.id} className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={review.avatar}
                  alt={review.userName}
                  className="w-10 h-10 rounded-full object-cover shadow-sm"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                <div>
                  <span className="block font-bold text-sm text-gray-900">{review.userName}</span>
                  <span className="text-[10px] text-gray-400 font-mono">{review.date}</span>
                </div>
              </div>

              <div className="flex text-amber-400 gap-0.5">
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>

              <p className="text-gray-600 text-xs leading-relaxed italic">
                "{review.comment}"
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase bg-emerald-50 px-2 py-0.5 rounded">Verified Creator</span>
                <span className="text-[10px] font-mono text-gray-400">{review.helpfulVotes} helpful votes</span>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
