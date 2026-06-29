/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Heart, Leaf, Sparkles, Printer, ShieldCheck, Users, ArrowRight } from 'lucide-react';

export default function AboutView({ setCurrentTab }: { setCurrentTab: (tab: string) => void }) {
  const brandPillars = [
    {
      id: 'pillar-quality',
      icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
      title: 'Premium Garment Guarantee',
      desc: 'We source only premium retail-fit lightweight crewnecks and drop-shoulder streetwear hoodies. Double-needle stitching and ring-spun cotton form the core of every garment.'
    },
    {
      id: 'pillar-ai',
      icon: <Sparkles className="w-6 h-6 text-amber-500 animate-pulse" />,
      title: 'AI-Guided Design Workspace',
      desc: 'By integrating state-of-the-art server-side generative AI, we bridge the gap between description and high-fidelity vector prints. PrintCraft powers your imagination seamlessly.'
    },
    {
      id: 'pillar-eco',
      icon: <Leaf className="w-6 h-6 text-[#2563EB]" />,
      title: 'Eco-Conscious On-Demand Production',
      desc: 'We use premium, water-based, non-toxic biodegradable inks. By printing strictly on-demand, we eliminate excessive warehouse inventory and help minimize environmental landfill waste.'
    }
  ];

  const craftSteps = [
    {
      id: 'step-1',
      num: '01',
      title: 'The Blanks curation',
      desc: 'Only pre-shrunk, soft combed yarns are chosen. We select fabrics that hold fine-detail digital prints and high-density embroidery perfectly.'
    },
    {
      id: 'step-2',
      num: '02',
      title: 'Precision Pre-treatment',
      desc: 'A protective, natural foundation coating is laid down to lock digital print fibers together, ensuring bright whites and deep contrast.'
    },
    {
      id: 'step-3',
      num: '03',
      title: 'Fidelity Print & Cure',
      desc: 'Garments undergo digital direct printing or custom machine stitching, then pass through high-velocity thermal dryers to set permanently.'
    },
    {
      id: 'step-4',
      num: '04',
      title: 'Visual Double-Inspection',
      desc: 'Every item is manually inspected for alignment, seam strength, and ink fidelity, before being folded and packed into sustainable mailers.'
    }
  ];

  return (
    <div id="about-view-root" className="pt-24 pb-16 min-h-screen">
      
      {/* Hero Header Section */}
      <section id="about-hero" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 mb-20">
        <div id="about-tag" className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-[#2563EB] rounded-full text-xs font-bold tracking-wide uppercase select-none">
          <Heart className="w-3.5 h-3.5 fill-current" />
          Our Mission
        </div>
        <h1 id="about-title" className="text-4xl sm:text-6xl font-extrabold tracking-tighter text-[#111111] font-sans max-w-3xl mx-auto leading-tight">
          We exist to turn your custom ideas into wearable art.
        </h1>
        <p id="about-subtitle" className="text-gray-500 max-w-xl mx-auto text-base sm:text-lg leading-relaxed">
          PrintCraft was founded in 2024 to make premium apparel customization accessible, sustainable, and powered by modern artificial intelligence.
        </p>
      </section>

      {/* Brand Pillars Grid */}
      <section id="about-pillars" className="bg-white border-y border-gray-100 py-16 px-4 sm:px-6 lg:px-8 mb-20">
        <div id="about-pillars-container" className="max-w-7xl mx-auto">
          <div id="pillars-header" className="text-center mb-12 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] font-sans">Our Core Principles</h2>
            <p className="text-sm text-gray-400 max-w-md mx-auto">What sets us apart from ordinary mass-production shops.</p>
          </div>
          <div id="pillars-grid" className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {brandPillars.map((pillar) => (
              <div
                key={pillar.id}
                id={`pillar-card-${pillar.id}`}
                className="p-8 border border-gray-100 rounded-2xl hover:border-gray-200 hover:shadow-md transition-all group duration-300"
              >
                <div className="p-3 bg-slate-50 inline-block rounded-xl mb-6 group-hover:scale-105 transition-transform">
                  {pillar.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3 font-sans">{pillar.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Craftsmanship Journey */}
      <section id="about-craft" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div id="craft-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div id="craft-left" className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 text-gray-800 rounded-full text-xs font-bold tracking-wide uppercase select-none">
              <Printer className="w-3.5 h-3.5" />
              The Craft Process
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] font-sans leading-tight">
              Behind the prints: our high-fidelity process.
            </h2>
            <p className="text-sm sm:text-base text-gray-500 leading-relaxed">
              Every custom order travels through an expertly tuned production pipeline. We treat each t-shirt not just as generic blanks, but as canvas prints.
            </p>
            <div className="pt-4">
              <button
                id="about-cta-start"
                onClick={() => setCurrentTab('designer')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#111111] hover:bg-[#2563EB] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
              >
                Try the Designer Workspace
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div id="craft-right" className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {craftSteps.map((step) => (
              <div
                key={step.id}
                id={`craft-step-card-${step.id}`}
                className="p-6 bg-white border border-gray-100 rounded-2xl relative overflow-hidden"
              >
                <span className="absolute top-4 right-6 text-4xl font-extrabold font-mono text-slate-100/80 select-none">
                  {step.num}
                </span>
                <h3 className="text-sm font-bold text-gray-900 mb-2 font-sans relative pr-8">
                  {step.title}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Brand statistics block */}
      <section id="about-stats" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div id="stats-wrapper" className="bg-gray-950 text-white rounded-3xl p-10 md:p-16 relative overflow-hidden border border-gray-800 shadow-2xl">
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
            <div className="grid grid-cols-12 h-full w-full">
              {Array.from({ length: 48 }).map((_, i) => (
                <div key={i} className="border-r border-b border-white"></div>
              ))}
            </div>
          </div>
          <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-12 text-center items-center">
            <div className="space-y-2">
              <span className="block text-4xl md:text-5xl font-extrabold font-sans text-white">500,000+</span>
              <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">Custom Shirts Cured</span>
            </div>
            <div className="space-y-2 border-y sm:border-y-0 sm:border-x border-gray-800 py-6 sm:py-0">
              <span className="block text-4xl md:text-5xl font-extrabold font-sans text-white">4.9/5 Stars</span>
              <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">Customer Satisfaction</span>
            </div>
            <div className="space-y-2">
              <span className="block text-4xl md:text-5xl font-extrabold font-sans text-white">100%</span>
              <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">On-Demand Quality Promise</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
