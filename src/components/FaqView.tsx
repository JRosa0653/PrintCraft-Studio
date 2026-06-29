/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ChevronDown, HelpCircle, Truck, Palette, Sparkles, ShieldCheck, Ruler } from 'lucide-react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'general' | 'printing' | 'shipping' | 'sizing';
}

const FAQ_DATA: FAQItem[] = [
  {
    id: 'faq-1',
    category: 'printing',
    question: 'What is the difference between DTG, DTF, Screen Printing, and Embroidery?',
    answer: 'Direct-to-Garment (DTG) is perfect for high-detail, multi-color digital designs on soft cotton blanks. Direct-to-Film (DTF) offers vibrant, flexible heat transfers suitable for polyester or cotton. Screen Printing is ideal for bulk orders with bold, solid colors. Embroidery provides a premium, rich stitched feel for logos and outerwear.'
  },
  {
    id: 'faq-2',
    category: 'general',
    question: 'How does the Gemini AI Design assistant work?',
    answer: 'Our integrated PrintCraft Gemini AI assistant helps you craft perfect apparel descriptions, brainstorm high-concept vector prompts, choose matching layout colors, and estimate perfect print placement directly in the Designer Workspace. Just describe your ideas, and let the AI generate ready-to-print aesthetics!'
  },
  {
    id: 'faq-3',
    category: 'shipping',
    question: 'How fast will my custom apparel order ship?',
    answer: 'Standard production takes 3 to 5 business days, followed by shipping (standard is 3-7 days, expedited is 1-3 days). All orders over $75 qualify for standard free shipping!'
  },
  {
    id: 'faq-4',
    category: 'sizing',
    question: 'Are your premium blanks true to size?',
    answer: 'Yes! Our Premium Cotton Crewnecks offer a slightly relaxed, standard retail fit. Our Oversized Streetwear Tee features drop-shoulders and a heavier drape—we recommend ordering your regular size for a relaxed boxy look, or sizing down for a closer fit.'
  },
  {
    id: 'faq-5',
    category: 'printing',
    question: 'Do you have a minimum order quantity (MOQ)?',
    answer: 'No! There are absolutely no minimums for custom digital prints (DTG/DTF) or embroidery. You can design and order a single customized custom t-shirt! For traditional high-volume Screen Printing, we recommend a minimum of 24 units to unlock the best pricing tiers.'
  },
  {
    id: 'faq-6',
    category: 'general',
    question: 'Can I upload custom high-resolution SVG or PNG artwork?',
    answer: 'Absolutely! Our Designer Workspace supports transparent PNGs, high-fidelity JPGs, and vector SVGs. For optimal print quality, we highly recommend uploading files with a resolution of 300 DPI or vector format.'
  },
  {
    id: 'faq-7',
    category: 'shipping',
    question: 'What is the Premium Quality Guarantee?',
    answer: 'We want you to love your print! If your garment arrives with a manufacturing defect, print misalignment, or shipping damage, simply file a ticket with our support or live AI assistant within 14 days, and we will send a direct replacement or issue a full refund immediately.'
  },
  {
    id: 'faq-8',
    category: 'sizing',
    question: 'Do you offer custom mockups or size charts before order placement?',
    answer: 'Yes, both size charts and dynamic, real-time 3D canvas mockups are visible directly in the workspace. You can switch sizes, rotate the model, and see how your graphics line up relative to collars and seams.'
  }
];

export default function FaqView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'general' | 'printing' | 'shipping' | 'sizing'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'All Questions', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'general', label: 'General & AI', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'printing', label: 'Print Methods', icon: <Palette className="w-4 h-4" /> },
    { id: 'shipping', label: 'Shipping & Delivery', icon: <Truck className="w-4 h-4" /> },
    { id: 'sizing', label: 'Sizing & Blanks', icon: <Ruler className="w-4 h-4" /> }
  ];

  const filteredFAQs = FAQ_DATA.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  return (
    <div id="faq-view-root" className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto min-h-screen">
      {/* Header section with modern design */}
      <div id="faq-header" className="text-center space-y-4 mb-12">
        <div id="faq-tag" className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-[#2563EB] rounded-full text-xs font-bold tracking-wide uppercase select-none">
          <HelpCircle className="w-3.5 h-3.5" />
          Help Center
        </div>
        <h1 id="faq-title" className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111111] font-sans">
          Frequently Asked Questions
        </h1>
        <p id="faq-subtitle" className="text-gray-500 max-w-xl mx-auto text-sm leading-relaxed">
          Everything you need to know about custom apparel crafting, premium print methods, shipping schedules, and sizes.
        </p>
      </div>

      {/* Advanced search and filter controls */}
      <div id="faq-controls" className="space-y-6 mb-10">
        <div id="faq-search-wrapper" className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            id="faq-search-input"
            type="text"
            placeholder="Search FAQs (e.g. DTG, sizing, shipping schedule)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all shadow-sm"
          />
        </div>

        {/* Category Pill Filters */}
        <div id="faq-categories" className="flex flex-wrap gap-2 justify-center">
          {categories.map((cat) => (
            <button
              key={cat.id}
              id={`faq-cat-btn-${cat.id}`}
              onClick={() => setSelectedCategory(cat.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all border cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#111111] text-white border-transparent shadow-md'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {cat.icon}
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Accordion container */}
      <div id="faq-accordion-container" className="bg-white border border-gray-100 rounded-2xl shadow-sm divide-y divide-gray-100 overflow-hidden">
        <AnimatePresence initial={false}>
          {filteredFAQs.length > 0 ? (
            filteredFAQs.map((faq) => {
              const isExpanded = expandedId === faq.id;
              return (
                <div key={faq.id} id={`faq-card-${faq.id}`} className="transition-all hover:bg-slate-50/40">
                  <button
                    id={`faq-trigger-${faq.id}`}
                    onClick={() => toggleExpand(faq.id)}
                    className="w-full flex items-center justify-between px-6 py-5 text-left focus:outline-none cursor-pointer"
                    aria-expanded={isExpanded}
                  >
                    <span className="text-sm sm:text-base font-semibold text-gray-900 pr-4">
                      {faq.question}
                    </span>
                    <span className={`p-1 bg-gray-50 rounded-lg text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-blue-600 bg-blue-50' : ''}`}>
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={`faq-content-wrapper-${faq.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                        className="overflow-hidden bg-slate-50/50"
                      >
                        <div id={`faq-answer-text-${faq.id}`} className="px-6 pb-6 text-sm text-gray-500 leading-relaxed pt-1">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          ) : (
            <div id="faq-no-results" className="p-12 text-center text-gray-400 text-sm">
              <p className="font-semibold mb-1">No matching questions found.</p>
              <p className="text-xs text-gray-400">Try searching with a different term or clear the filter.</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Contact box at the bottom */}
      <div id="faq-contact-card" className="mt-12 bg-blue-50/50 border border-blue-100 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div id="faq-contact-info" className="space-y-1 text-center sm:text-left">
          <h3 className="font-bold text-gray-900 text-base flex items-center justify-center sm:justify-start gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            Still have questions?
          </h3>
          <p className="text-xs text-gray-500 max-w-md">
            Our live Customer Support chatbot is available 24/7! Use the floating AI bubble on the bottom right or send us an email.
          </p>
        </div>
        <div id="faq-contact-action" className="flex gap-3">
          <a
            id="faq-contact-email-btn"
            href="mailto:support@printcraft.com"
            className="px-5 py-2.5 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 font-semibold rounded-xl text-xs transition-colors shadow-sm"
          >
            Email Support
          </a>
        </div>
      </div>
    </div>
  );
}
