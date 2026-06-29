/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Filter, Grid, SlidersHorizontal, Search, Star, Sparkles, Check, ShoppingCart, Heart, FileText, ChevronRight, X, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS, REVIEWS } from '../data';
import { Product, CartItem } from '../types';

interface ShopViewProps {
  products?: Product[];
  addToCart: (item: CartItem) => void;
  addToWishlist: (item: any) => void;
  setCurrentTab: (tab: string) => void;
  setSelectedBlankProduct: (product: Product) => void;
}

export default function ShopView({
  products = PRODUCTS,
  addToCart,
  addToWishlist,
  setCurrentTab,
  setSelectedBlankProduct
}: ShopViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedColor, setSelectedColor] = useState('All');
  const [selectedSize, setSelectedSize] = useState('All');
  const [sortOption, setSortOption] = useState('Featured');
  
  // Dialog state for Product Details
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [chosenColor, setChosenColor] = useState('');
  const [chosenSize, setChosenSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [printingMethod, setPrintingMethod] = useState('DTG Printing');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const categories = ['All', 'Premium T-Shirts', 'Oversized T-Shirts', 'Hoodies', 'Polo Shirts', 'Sweatshirts'];
  const colors = ['All', 'White', 'Black', 'Navy', 'Gray', 'Red', 'Royal Blue', 'Pink', 'Green', 'Yellow', 'Purple'];
  const sizes = ['All', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchColor = selectedColor === 'All' || p.colors.includes(selectedColor);
    const matchSize = selectedSize === 'All' || p.sizes.includes(selectedSize);
    return matchSearch && matchCategory && matchColor && matchSize;
  }).sort((a, b) => {
    if (sortOption === 'Price Low to High') return a.price - b.price;
    if (sortOption === 'Price High to Low') return b.price - a.price;
    if (sortOption === 'Highest Rated') return b.rating - a.rating;
    return 0; // Default featured sort
  });

  const openDetails = (prod: Product) => {
    setActiveProduct(prod);
    setChosenColor(prod.colors[0]);
    setChosenSize(prod.sizes[1] || 'M');
    setQuantity(1);
    setPrintingMethod('DTG Printing');
    setSpecialInstructions('');
  };

  const handleAddToCart = () => {
    if (!activeProduct) return;
    const item: CartItem = {
      id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      product: activeProduct,
      color: chosenColor,
      size: chosenSize,
      quantity,
      price: activeProduct.price,
      printingMethod,
      specialInstructions
    };
    addToCart(item);
    showToast(`🛒 Added ${quantity}x ${activeProduct.name} to your Cart!`);
    setActiveProduct(null);
  };

  const handleCustomizeInStudio = (prod: Product) => {
    setSelectedBlankProduct(prod);
    setCurrentTab('designer');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  return (
    <div id="shop-view-container" className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Toast Alert Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-6 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl z-50 flex items-center gap-3 text-xs font-semibold border border-gray-800"
          >
            <Sparkles className="w-4.5 h-4.5 text-amber-300 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Filter Sidebar Panel */}
        <aside className="w-full md:w-64 space-y-6 shrink-0 bg-white border border-gray-100 p-6 rounded-3xl shadow-sm h-fit">
          <div className="flex items-center justify-between pb-4 border-b border-gray-50">
            <span className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-gray-400" />
              <span>Catalog Filters</span>
            </span>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedColor('All');
                setSelectedSize('All');
                setSearchTerm('');
              }}
              className="text-xs font-mono font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Reset
            </button>
          </div>

          {/* Search bar */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-gray-400 uppercase">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search catalog..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 focus:border-gray-300 rounded-xl py-2 pl-9 pr-3 text-xs outline-none transition-all"
              />
            </div>
          </div>

          {/* Categories select list */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-gray-400 uppercase">Blanks Category</label>
            <div className="flex flex-col gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-left text-xs py-2 px-3 rounded-lg transition-colors cursor-pointer flex items-center justify-between ${
                    selectedCategory === cat
                      ? 'bg-blue-50 text-blue-700 font-bold'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <span>{cat}</span>
                  {selectedCategory === cat && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Colors Filter */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-gray-400 uppercase">Colors</label>
            <div className="flex flex-wrap gap-1.5">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    selectedColor === c
                      ? 'border-gray-950 bg-gray-950 text-white font-semibold'
                      : 'border-gray-100 bg-white text-gray-600 hover:border-gray-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Sizes Filter */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-gray-400 uppercase">Sizes</label>
            <div className="flex flex-wrap gap-1.5">
              {sizes.map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSelectedSize(sz)}
                  className={`text-xs w-9 h-9 flex items-center justify-center rounded-lg border transition-all cursor-pointer ${
                    selectedSize === sz
                      ? 'border-gray-950 bg-gray-950 text-white font-semibold'
                      : 'border-gray-100 bg-white text-gray-600 hover:border-gray-200'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Product Grid Area */}
        <main className="flex-grow space-y-6">
          
          {/* Header Controls bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-gray-100 p-4 rounded-3xl shadow-sm">
            <div>
              <h2 className="font-sans font-bold text-lg text-gray-950">Apparel Blanks Catalog</h2>
              <p className="text-xs text-gray-500 font-mono mt-0.5">Showing {filteredProducts.length} premium templates ready for customization</p>
            </div>
            
            {/* Sorting menu */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-gray-400 uppercase">Sort By:</span>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="bg-gray-50 border border-gray-100 text-xs font-medium py-1.5 px-3 rounded-lg outline-none cursor-pointer hover:border-gray-200 transition-colors"
              >
                <option>Featured</option>
                <option>Price Low to High</option>
                <option>Price High to Low</option>
                <option>Highest Rated</option>
              </select>
            </div>
          </div>

          {/* No results fallback */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-gray-100 p-12 rounded-3xl text-center space-y-4">
              <div className="w-12 h-12 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-sans font-bold text-base text-gray-900">No matching apparel found</h3>
              <p className="text-gray-500 text-xs max-w-sm mx-auto leading-relaxed">
                We couldn't find any premium blank options matching your selected combination. Try resetting filters.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedColor('All');
                  setSelectedSize('All');
                  setSearchTerm('');
                }}
                className="bg-gray-950 text-white font-semibold py-2 px-5 rounded-xl text-xs cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            /* Standard Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md hover:border-gray-200/60 transition-all flex flex-col justify-between group"
                >
                  <div className="relative aspect-square bg-gray-50 p-4 flex items-center justify-center">
                    
                    {/* Visual Badges overlay */}
                    {p.isBestSeller && (
                      <span className="absolute top-3 left-3 bg-amber-500 text-white text-[9px] font-mono font-bold uppercase py-1 px-2.5 rounded-lg shadow-sm">
                        Best Seller
                      </span>
                    )}
                    {p.isNewArrival && (
                      <span className="absolute top-3 left-3 bg-[#2563EB] text-white text-[9px] font-mono font-bold uppercase py-1 px-2.5 rounded-lg shadow-sm">
                        New
                      </span>
                    )}

                    {/* Quick wishlist action */}
                    <button
                      onClick={() => {
                        addToWishlist(p);
                        showToast(`❤️ Added ${p.name} to your Wishlist!`);
                      }}
                      className="absolute top-3 right-3 p-2 bg-white/85 hover:bg-white rounded-full shadow-sm text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                    >
                      <Heart className="w-4 h-4" />
                    </button>

                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-44 object-contain rounded-2xl group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />
                  </div>

                  <div className="p-5 flex-grow space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase font-bold text-gray-400">{p.category}</span>
                        <div className="flex items-center text-amber-500 gap-0.5">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span className="text-xs font-bold text-gray-700">{p.rating}</span>
                        </div>
                      </div>

                      <h3 className="font-sans font-bold text-sm text-gray-950 mt-1">{p.name}</h3>
                      <p className="text-gray-500 text-xs mt-1.5 leading-relaxed line-clamp-2">{p.description}</p>
                    </div>

                    <div className="pt-2 border-t border-gray-50 flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-gray-400 block leading-none">Starting from</span>
                          <span className="text-base font-bold text-gray-900">${p.price.toFixed(2)}</span>
                        </div>
                        {/* Quick colors preview dots */}
                        <div className="flex gap-1">
                          {p.colors.slice(0, 4).map((c) => (
                            <span
                              key={c}
                              className="w-2.5 h-2.5 rounded-full border border-gray-200"
                              style={{
                                backgroundColor:
                                  c === 'White' ? '#FFFFFF' :
                                  c === 'Black' ? '#111111' :
                                  c === 'Navy' ? '#1E3A8A' :
                                  c === 'Gray' ? '#9CA3AF' :
                                  c === 'Red' ? '#EF4444' :
                                  c === 'Royal Blue' ? '#2563EB' : '#D1D5DB'
                              }}
                              title={c}
                            />
                          ))}
                          {p.colors.length > 4 && (
                            <span className="text-[8px] font-mono font-bold text-gray-400">+{p.colors.length - 4}</span>
                          )}
                        </div>
                      </div>

                      {/* Action Triggers */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => openDetails(p)}
                          className="bg-gray-50 hover:bg-gray-100 text-gray-800 font-semibold py-2 px-3 rounded-xl text-xs transition-colors cursor-pointer"
                        >
                          Details & Buy
                        </button>
                        <button
                          onClick={() => handleCustomizeInStudio(p)}
                          className="bg-[#2563EB] hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Customize</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </main>
      </div>

      {/* MODAL VIEW: PRODUCT DETAILS DIALOG */}
      <AnimatePresence>
        {activeProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveProduct(null)}
              className="absolute inset-0 bg-gray-950/40 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative bg-white max-w-3xl w-full rounded-3xl overflow-hidden shadow-2xl border border-gray-100 grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto z-10"
            >
              <button
                onClick={() => setActiveProduct(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 bg-gray-50 rounded-full z-20 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left Image Showcase Column */}
              <div className="md:col-span-5 bg-gray-50/70 p-8 flex flex-col justify-between items-center relative border-r border-gray-100">
                <span className="text-[10px] font-mono font-bold uppercase bg-white py-1 px-3.5 rounded-lg text-gray-500 shadow-sm self-start">
                  {activeProduct.category}
                </span>

                <img
                  src={activeProduct.images[0]}
                  alt={activeProduct.name}
                  className="h-56 object-contain drop-shadow-lg py-4"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />

                <div className="w-full text-center space-y-1">
                  <span className="text-[10px] font-mono text-gray-400 uppercase">Fabric Specification</span>
                  <span className="block text-xs font-semibold text-gray-700">{activeProduct.material}</span>
                </div>
              </div>

              {/* Right Configuration panel */}
              <div className="md:col-span-7 p-8 space-y-5">
                <div>
                  <h3 className="text-xl font-bold font-sans text-gray-950">{activeProduct.name}</h3>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-lg font-black text-blue-600">${activeProduct.price.toFixed(2)}</span>
                    <div className="flex items-center text-amber-500 gap-0.5 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{activeProduct.rating}</span>
                      <span className="text-gray-400 font-normal">({activeProduct.reviewsCount} verified reviews)</span>
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 text-xs leading-normal">{activeProduct.description}</p>

                {/* Color Selector */}
                <div className="space-y-2">
                  <span className="text-xs font-mono font-bold text-gray-400 uppercase">Select Apparel Color</span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeProduct.colors.map((c) => (
                      <button
                        key={c}
                        onClick={() => setChosenColor(c)}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition-all cursor-pointer flex items-center gap-2 ${
                          chosenColor === c
                            ? 'border-gray-950 bg-gray-950 text-white font-semibold'
                            : 'border-gray-100 bg-gray-50 text-gray-700 hover:border-gray-200'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-gray-200"
                          style={{
                            backgroundColor:
                              c === 'White' ? '#FFFFFF' :
                              c === 'Black' ? '#111111' :
                              c === 'Navy' ? '#1E3A8A' :
                              c === 'Gray' ? '#9CA3AF' :
                              c === 'Red' ? '#EF4444' :
                              c === 'Royal Blue' ? '#2563EB' : '#D1D5DB'
                          }}
                        />
                        <span>{c}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sizing selection */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-bold text-gray-400 uppercase">Select Size</span>
                    <span className="text-[10px] font-mono text-gray-400 underline cursor-pointer">Sizing Guide</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeProduct.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setChosenSize(s)}
                        className={`text-xs w-9 h-9 flex items-center justify-center rounded-lg border transition-all cursor-pointer ${
                          chosenSize === s
                            ? 'border-gray-950 bg-gray-950 text-white font-semibold'
                            : 'border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Production Method selection */}
                <div className="space-y-2">
                  <span className="text-xs font-mono font-bold text-gray-400 uppercase">Printing Method</span>
                  <select
                    value={printingMethod}
                    onChange={(e) => setPrintingMethod(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 py-2 px-3 rounded-xl text-xs outline-none cursor-pointer"
                  >
                    <option>DTG Printing (Recommended for gradients)</option>
                    <option>Screen Printing (Best for bulk orders)</option>
                    <option>DTF Printing (Optimal for jackets/polyester)</option>
                    <option>Artisan Embroidery (Premium stitched logo)</option>
                  </select>
                </div>

                {/* Quantities & Special Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-xs font-mono font-bold text-gray-400 uppercase">Quantity</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 w-9 h-9 rounded-lg flex items-center justify-center font-bold font-mono cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-12 text-center text-sm font-bold">{quantity}</span>
                      <button
                        onClick={() => setQuantity(prev => prev + 1)}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 w-9 h-9 rounded-lg flex items-center justify-center font-bold font-mono cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-mono font-bold text-gray-400 uppercase">Special Instructions</span>
                    <input
                      type="text"
                      placeholder="e.g. Leave name blank, wrap separately"
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl py-2 px-3 text-xs outline-none"
                    />
                  </div>
                </div>

                {/* Checkout Add to Cart button */}
                <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="bg-gray-950 hover:bg-gray-800 text-white font-semibold py-3 px-6 rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-gray-950/10"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Shopping Cart</span>
                  </button>
                  <button
                    onClick={() => {
                      if (activeProduct) handleCustomizeInStudio(activeProduct);
                    }}
                    className="bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold py-3 px-6 rounded-2xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <span>Customize in AI Studio</span>
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
