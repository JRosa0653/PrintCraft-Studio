/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShoppingBag, Trash2, ArrowRight, Check, CreditCard, Ship, MapPin, ClipboardList, CheckCircle, Percent, AlertCircle, FileText, Download, PhoneCall } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, Order } from '../types';

interface CartAndCheckoutProps {
  cartItems: CartItem[];
  setCartItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
  addOrder: (order: Order) => void;
  showToast: (msg: string) => void;
  setCurrentTab: (tab: string) => void;
  user?: any;
  onLogin?: () => void;
}

export default function CartAndCheckout({
  cartItems,
  setCartItems,
  addOrder,
  showToast,
  setCurrentTab,
  user,
  onLogin
}: CartAndCheckoutProps) {
  // Multi-step Checkout States
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'info' | 'shipping' | 'payment' | 'review' | 'confirmed'>('cart');
  
  // Checkout Fields
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  
  // Card Details
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Promo Code
  const [promoCode, setPromoCode] = useState('');
  const [activeDiscount, setActiveDiscount] = useState(0); // dollar off or percent
  const [discountLabel, setDiscountLabel] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  // Validations Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Confirmed order record
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const calculateSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  };

  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.08; // 8% sales tax
  const shippingCharge = shippingMethod === 'express' ? 14.99 : (subtotal >= 75 ? 0 : 5.99);
  const discount = activeDiscount > 0 ? (activeDiscount < 1 ? subtotal * activeDiscount : activeDiscount) : 0;
  const total = Math.max(0, subtotal + tax + shippingCharge - discount);

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'CRAFT15') {
      setActiveDiscount(0.15);
      setDiscountLabel("CRAFT15 (15% Off Subtotal)");
      showToast("🏷️ Coupon 'CRAFT15' applied! 15% discount loaded.");
    } else if (promoCode.trim().toUpperCase() === 'BULK50') {
      if (subtotal >= 200) {
        setActiveDiscount(50);
        setDiscountLabel("BULK50 ($50 Off)");
        showToast("🏷️ Coupon 'BULK50' applied! $50 discount loaded.");
      } else {
        showToast("⚠️ 'BULK50' requires a minimum subtotal of $200.");
      }
    } else {
      showToast("⚠️ Invalid coupon code.");
    }
    setPromoCode('');
  };

  const handleUpdateQty = (itemId: string, newQty: number) => {
    if (newQty < 1) return;
    setCartItems(prev => prev.map(item => item.id === itemId ? { ...item, quantity: newQty } : item));
  };

  const handleRemoveItem = (itemId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId));
    showToast("🗑️ Item removed from cart.");
  };

  // Step Navigations & Field Validators
  const handleNextStep = () => {
    const errs: Record<string, string> = {};
    if (checkoutStep === 'info') {
      if (!custName) errs.custName = 'Name is required';
      if (!custEmail || !custEmail.includes('@')) errs.custEmail = 'A valid email is required';
      if (!custPhone) errs.custPhone = 'Contact phone number is required';
      
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }
      setErrors({});
      setCheckoutStep('shipping');
    } else if (checkoutStep === 'shipping') {
      if (!address) errs.address = 'Street address is required';
      if (!city) errs.city = 'City is required';
      if (!zipCode) errs.zipCode = 'ZIP / Postal Code is required';
      
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }
      setErrors({});
      setCheckoutStep('payment');
    } else if (checkoutStep === 'payment') {
      if (paymentMethod === 'Credit Card') {
        if (!cardNumber || cardNumber.length < 16) errs.cardNumber = 'Valid 16-digit Card Number is required';
        if (!cardExpiry) errs.cardExpiry = 'Expiry is required';
        if (!cardCvv || cardCvv.length < 3) errs.cardCvv = 'CVV is required';
        
        if (Object.keys(errs).length > 0) {
          setErrors(errs);
          return;
        }
      }
      setErrors({});
      setCheckoutStep('review');
    }
  };

  // Final Order Placed execution
  const handlePlaceOrder = () => {
    const newOrder: Order = {
      id: `ord-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString(),
      customerName: custName,
      email: custEmail,
      phone: custPhone,
      address,
      city,
      zipCode,
      country,
      items: [...cartItems],
      subtotal,
      tax,
      shipping: shippingCharge,
      discount,
      total,
      paymentMethod,
      status: 'Paid',
      trackingNumber: `TRK-${Math.floor(10000000 + Math.random() * 90000000)}`
    };

    addOrder(newOrder);
    setPlacedOrder(newOrder);
    setCartItems([]); // Clear cart
    setCheckoutStep('confirmed');
    showToast("🎉 Order Placed Successfully!");
  };

  // WhatsApp integration order description builder (Part 5)
  const handleWhatsAppRedirect = () => {
    if (!placedOrder) return;
    const messageTemplate = `Hello PrintCraft Studio!
I would like to place/confirm my custom apparel order:

Order Reference: ${placedOrder.id}
Customer Information:
- Name: ${placedOrder.customerName}
- Email: ${placedOrder.email}
- Phone: ${placedOrder.phone}

Order Details:
${placedOrder.items.map(it => `- ${it.quantity}x ${it.customDesign ? it.customDesign.garmentType : (it.product ? it.product.name : 'Apparel')} (${it.color}, Size ${it.size}) [${it.printingMethod}]`).join('\n')}

Shipping Address:
${placedOrder.address}, ${placedOrder.city}, ${placedOrder.zipCode}, ${placedOrder.country}

Order Total: $${placedOrder.total.toFixed(2)}
Payment: ${placedOrder.paymentMethod}
Special Notes: ${orderNotes || 'None'}`;

    const encodedMsg = encodeURIComponent(messageTemplate);
    window.open(`https://wa.me/15557746827?text=${encodedMsg}`, '_blank');
  };

  if (cartItems.length === 0 && checkoutStep !== 'confirmed') {
    return (
      <div className="pt-28 pb-16 max-w-lg mx-auto text-center px-4 font-sans space-y-4">
        <div className="w-16 h-16 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold font-sans text-gray-950">Your Shopping Cart is Empty</h2>
        <p className="text-gray-500 text-xs leading-relaxed max-w-sm mx-auto">
          You haven't added any custom apparel layers or product blanks to your cart yet. Let's design some custom garments!
        </p>
        <button
          onClick={() => setCurrentTab('designer')}
          className="bg-gray-950 hover:bg-gray-800 text-white font-semibold py-3 px-6 rounded-2xl text-xs cursor-pointer shadow-md"
        >
          Go to Interactive Studio
        </button>
      </div>
    );
  }

  return (
    <div id="cart-checkout-container" className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Checkout Progress Stepper */}
      {checkoutStep !== 'confirmed' && (
        <div className="flex items-center justify-center gap-2 mb-10 overflow-x-auto py-2">
          {[
            { id: 'cart', label: 'Cart' },
            { id: 'info', label: 'Info' },
            { id: 'shipping', label: 'Shipping' },
            { id: 'payment', label: 'Payment' },
            { id: 'review', label: 'Review' }
          ].map((st, idx) => {
            const isCompleted = ['cart', 'info', 'shipping', 'payment', 'review'].indexOf(checkoutStep) >= idx;
            return (
              <React.Fragment key={st.id}>
                {idx > 0 && <span className={`w-6 h-0.5 ${isCompleted ? 'bg-blue-600' : 'bg-gray-200'}`} />}
                <button
                  onClick={() => {
                    if (st.id === 'cart') setCheckoutStep('cart');
                  }}
                  className={`flex items-center gap-1.5 text-xs font-mono font-bold uppercase px-3 py-1.5 rounded-full border transition-all ${
                    checkoutStep === st.id
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : isCompleted
                      ? 'border-gray-900 bg-gray-950 text-white'
                      : 'border-gray-100 bg-gray-50 text-gray-400 pointer-events-none'
                  }`}
                >
                  <span>0{idx + 1}</span>
                  <span className="hidden sm:inline">{st.label}</span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side Content - Context Dependent */}
        <div className="lg:col-span-8">
          
          {/* STEP 1: SHOPPING CART */}
          {checkoutStep === 'cart' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-950 font-sans">Shopping Cart Blanks List</h2>
              
              <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden divide-y divide-gray-50 shadow-sm">
                {cartItems.map((item) => {
                  const isCustom = !!item.customDesign;
                  const name = isCustom ? item.customDesign?.name : item.product?.name;
                  const img = isCustom
                    ? (item.customDesign?.images[0]?.src || "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=300&q=80")
                    : item.product?.images[0];

                  return (
                    <div key={item.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      
                      {/* Visual description */}
                      <div className="flex gap-4 items-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center p-2 shrink-0">
                          <img
                            src={img}
                            alt={name}
                            className="h-full object-contain drop-shadow-sm"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                          />
                        </div>
                        <div>
                          {isCustom && (
                            <span className="text-[9px] font-mono font-bold uppercase bg-amber-50 text-amber-700 py-0.5 px-2 rounded-md">
                              AI Studio Original
                            </span>
                          )}
                          <h3 className="font-sans font-bold text-sm text-gray-950 mt-0.5">{name}</h3>
                          <div className="flex flex-wrap gap-1.5 text-[10px] font-mono text-gray-400 mt-1">
                            <span>Color: {item.color}</span>
                            <span>•</span>
                            <span>Size: {item.size}</span>
                            <span>•</span>
                            <span>{item.printingMethod}</span>
                          </div>
                        </div>
                      </div>

                      {/* Controls and prices */}
                      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 w-8 h-8 rounded-lg flex items-center justify-center font-bold"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-xs font-bold font-mono">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 w-8 h-8 rounded-lg flex items-center justify-center font-bold"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs text-gray-400 font-mono block">Subtotal</span>
                          <span className="text-sm font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>

                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-2 text-gray-400 hover:text-red-500 bg-gray-50 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* Order Notes */}
              <div className="bg-white border border-gray-100 p-5 rounded-3xl shadow-sm space-y-2">
                <label className="text-xs font-mono font-bold text-gray-400 uppercase">Special Instructions / Order Notes</label>
                <textarea
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="e.g. Please leave names blank or specific delivery instructions..."
                  rows={2}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl py-2 px-3 text-xs outline-none"
                />
              </div>

            </div>
          )}

          {/* STEP 2: CUSTOMER INFORMATION */}
          {checkoutStep === 'info' && (
            <div className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-gray-950 font-sans flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-gray-400" />
                <span>1. Customer Profile Information</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono text-gray-400 uppercase">Full Name</label>
                  <input
                    type="text"
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none focus:border-blue-500 transition-colors"
                  />
                  {errors.custName && <p className="text-red-500 text-[10px] font-mono">{errors.custName}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-gray-400 uppercase">Professional Email</label>
                  <input
                    type="email"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none focus:border-blue-500 transition-colors"
                  />
                  {errors.custEmail && <p className="text-red-500 text-[10px] font-mono">{errors.custEmail}</p>}
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-mono text-gray-400 uppercase">Phone Number (WhatsApp Ready)</label>
                  <input
                    type="tel"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none focus:border-blue-500 transition-colors"
                  />
                  {errors.custPhone && <p className="text-red-500 text-[10px] font-mono">{errors.custPhone}</p>}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50 flex justify-end">
                <button
                  onClick={handleNextStep}
                  className="bg-gray-950 text-white font-bold py-3 px-6 rounded-2xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <span>Continue to Shipping</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SHIPPING ADDRESS */}
          {checkoutStep === 'shipping' && (
            <div className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-gray-950 font-sans flex items-center gap-2">
                <MapPin className="w-5 h-5 text-gray-400" />
                <span>2. Shipping Address & Freight Method</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1 sm:col-span-3">
                  <label className="text-xs font-mono text-gray-400 uppercase">Street Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Design Lane, Suite 400"
                    className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none focus:border-blue-500 transition-colors"
                  />
                  {errors.address && <p className="text-red-500 text-[10px] font-mono">{errors.address}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-gray-400 uppercase">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none focus:border-blue-500 transition-colors"
                  />
                  {errors.city && <p className="text-red-500 text-[10px] font-mono">{errors.city}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-gray-400 uppercase">ZIP / Postal Code</label>
                  <input
                    type="text"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="10001"
                    className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none focus:border-blue-500 transition-colors"
                  />
                  {errors.zipCode && <p className="text-red-500 text-[10px] font-mono">{errors.zipCode}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-gray-400 uppercase">Country</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none"
                  >
                    <option>United States</option>
                    <option>Canada</option>
                    <option>United Kingdom</option>
                    <option>Dominican Republic</option>
                    <option>France</option>
                  </select>
                </div>
              </div>

              {/* Shipping carrier option selection */}
              <div className="space-y-3 pt-4 border-t border-gray-50">
                <span className="text-xs font-mono text-gray-400 uppercase block">Shipping Method</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  
                  <div
                    onClick={() => setShippingMethod('standard')}
                    className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                      shippingMethod === 'standard' ? 'border-blue-600 bg-blue-50/50' : 'border-gray-100 bg-gray-50'
                    }`}
                  >
                    <div>
                      <span className="block text-xs font-bold text-gray-900">Standard Ground Logistics</span>
                      <span className="text-[10px] text-gray-400 font-mono mt-0.5">Arrives in 5-8 business days</span>
                    </div>
                    <span className="text-xs font-bold text-gray-900">{subtotal >= 75 ? 'FREE' : '$5.99'}</span>
                  </div>

                  <div
                    onClick={() => setShippingMethod('express')}
                    className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                      shippingMethod === 'express' ? 'border-blue-600 bg-blue-50/50' : 'border-gray-100 bg-gray-50'
                    }`}
                  >
                    <div>
                      <span className="block text-xs font-bold text-gray-900">Premium Overnight Shipping</span>
                      <span className="text-[10px] text-gray-400 font-mono mt-0.5">Arrives in 2 business days</span>
                    </div>
                    <span className="text-xs font-bold text-gray-900">$14.99</span>
                  </div>

                </div>
              </div>

              <div className="pt-4 border-t border-gray-50 flex justify-between">
                <button
                  onClick={() => setCheckoutStep('info')}
                  className="text-gray-500 hover:text-gray-900 text-xs font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleNextStep}
                  className="bg-gray-950 text-white font-bold py-3 px-6 rounded-2xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: PAYMENT OPTIONS */}
          {checkoutStep === 'payment' && (
            <div className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-gray-950 font-sans flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-gray-400" />
                <span>3. Secure Payment Simulation</span>
              </h2>

              <div className="space-y-4">
                <div className="flex bg-gray-100 p-1 rounded-2xl gap-1">
                  {['Credit Card', 'Apple Pay / PayPal'].map((pay) => (
                    <button
                      key={pay}
                      onClick={() => setPaymentMethod(pay)}
                      className={`flex-grow text-xs py-2.5 rounded-xl font-semibold cursor-pointer transition-all ${
                        paymentMethod === pay ? 'bg-white text-gray-950 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {pay}
                    </button>
                  ))}
                </div>

                {paymentMethod === 'Credit Card' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1 sm:col-span-3">
                      <label className="text-xs font-mono text-gray-400 uppercase">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').substring(0, 16))}
                        placeholder="4111 2222 3333 4444"
                        className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none focus:border-blue-500 transition-colors"
                      />
                      {errors.cardNumber && <p className="text-red-500 text-[10px] font-mono">{errors.cardNumber}</p>}
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-mono text-gray-400 uppercase">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value.substring(0, 5))}
                        placeholder="12/28"
                        className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none focus:border-blue-500 transition-colors"
                      />
                      {errors.cardExpiry && <p className="text-red-500 text-[10px] font-mono">{errors.cardExpiry}</p>}
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-mono text-gray-400 uppercase">CVV</label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 4))}
                        placeholder="***"
                        className="w-full bg-gray-50 border border-gray-100 py-2.5 px-3 rounded-xl text-xs outline-none focus:border-blue-500 transition-colors"
                      />
                      {errors.cardCvv && <p className="text-red-500 text-[10px] font-mono">{errors.cardCvv}</p>}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 p-6 rounded-2xl text-center space-y-2">
                    <CheckCircle className="w-8 h-8 text-blue-600 mx-auto animate-pulse" />
                    <span className="block text-xs font-bold text-gray-900">Redirect simulated checkout active</span>
                    <span className="text-[10px] text-gray-400 leading-normal block max-w-xs mx-auto">
                      Click place order to automatically compile invoice details ready to finalize.
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-50 flex justify-between">
                <button
                  onClick={() => setCheckoutStep('shipping')}
                  className="text-gray-500 hover:text-gray-900 text-xs font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleNextStep}
                  className="bg-gray-950 text-white font-bold py-3 px-6 rounded-2xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <span>Review Order Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: ORDER REVIEW */}
          {checkoutStep === 'review' && (
            <div className="bg-white border border-gray-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-gray-950 font-sans">Final Order Verification</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="text-xs font-mono text-gray-400 uppercase">Contact Information</h3>
                  <div className="text-xs text-gray-800 space-y-1">
                    <p><strong className="text-gray-900">Name:</strong> {custName}</p>
                    <p><strong className="text-gray-900">Email:</strong> {custEmail}</p>
                    <p><strong className="text-gray-900">Phone:</strong> {custPhone}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-mono text-gray-400 uppercase">Delivery Address</h3>
                  <div className="text-xs text-gray-800 space-y-1">
                    <p>{address}</p>
                    <p>{city}, {zipCode}</p>
                    <p>{country}</p>
                    <p className="text-blue-600 font-medium">Method: {shippingMethod === 'express' ? 'Overnight Express' : 'Standard Ground'}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50 flex justify-between items-center">
                <button
                  onClick={() => setCheckoutStep('payment')}
                  className="text-gray-500 hover:text-gray-900 text-xs font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-8 rounded-2xl text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/10"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-300" />
                  <span>Authorize & Place Order</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: CONFIRMED INVOICE OVERVIEW */}
          {checkoutStep === 'confirmed' && placedOrder && (
            <div className="bg-white border border-gray-100 p-8 rounded-3xl shadow-lg space-y-6 text-center max-w-xl mx-auto">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-8 h-8" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-gray-950 tracking-tight font-sans">Thank you for your Order!</h2>
                <p className="text-xs font-mono text-blue-600 font-bold">Reference: #{placedOrder.id}</p>
                <p className="text-gray-500 text-xs max-w-md mx-auto leading-relaxed">
                  Your custom design has been received and verified by PrintCraft Studio artisans. We will review files, inspect printing layers, and begin production.
                </p>
              </div>

              {/* simulated tracking */}
              <div className="p-4 bg-gray-50 rounded-2xl space-y-2 text-left">
                <span className="text-[9px] font-mono text-gray-400 uppercase block">Logistics Tracker</span>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900">Simulated DHL Tracking Number</span>
                  <span className="text-xs font-mono font-bold text-indigo-600">{placedOrder.trackingNumber}</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-gray-200/50">
                  <span className="text-xs text-gray-500">Est. Arrival Date</span>
                  <span className="text-xs font-bold text-gray-800">
                    {shippingMethod === 'express' ? '2 Business Days' : '5-8 Business Days'}
                  </span>
                </div>
              </div>

              {/* PrintCraft AI WhatsApp Integration Link Trigger */}
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <span className="text-xs font-mono text-gray-400 uppercase block">WhatsApp Automation Integration</span>
                <button
                  onClick={handleWhatsAppRedirect}
                  className="w-full bg-[#25D366] text-white font-bold py-3.5 px-6 rounded-2xl text-xs flex items-center justify-center gap-2 hover:bg-[#20ba56] cursor-pointer shadow-lg shadow-[#25D366]/20 transition-all"
                >
                  <PhoneCall className="w-4.5 h-4.5 text-white shrink-0" />
                  <span>Send Order to WhatsApp</span>
                </button>

                <button
                  onClick={() => {
                    showToast("📄 PDF Invoice receipt saved and compiled to downloads!");
                  }}
                  className="w-full bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 cursor-pointer font-medium"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Download Print Receipt PDF</span>
                </button>

                <button
                  onClick={() => {
                    setCheckoutStep('cart');
                    setCurrentTab('home');
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 block mx-auto pt-2 cursor-pointer"
                >
                  Return to Home Tab
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Right Side Cart Summary - Constant unless confirmed */}
        {checkoutStep !== 'confirmed' && (
          <div className="lg:col-span-4 bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-5">
            <h3 className="font-sans font-bold text-sm text-gray-950 pb-3 border-b border-gray-50">Order Invoice Summary</h3>
            
            {/* Promo code application */}
            {checkoutStep === 'cart' && (
              <div className="space-y-2">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Promo Code / Gift Card</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="e.g. CRAFT15"
                    className="flex-grow bg-gray-50 border border-gray-100 rounded-xl py-2 px-3 text-xs outline-none uppercase font-mono"
                  />
                  <button
                    onClick={handleApplyPromo}
                    className="bg-gray-950 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}

            {/* Calculations lines */}
            <div className="space-y-2.5 text-xs font-mono text-gray-500 pt-2">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span className="font-bold text-gray-800">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Sales Tax (8%):</span>
                <span className="font-bold text-gray-800">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Logistics Delivery Charge:</span>
                <span className="font-bold text-gray-800">${shippingCharge.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 bg-emerald-50 p-2 rounded-lg">
                  <span>Discount Applied:</span>
                  <span className="font-bold">-${discount.toFixed(2)}</span>
                </div>
              )}
              {discountLabel && (
                <span className="block text-[10px] text-emerald-600 text-right font-bold font-mono">{discountLabel}</span>
              )}
              <div className="flex justify-between text-sm font-bold text-gray-950 pt-3 border-t border-gray-100">
                <span>Grand Total:</span>
                <span className="text-blue-600">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* General next triggers based on steps */}
            <div className="pt-2">
              {checkoutStep === 'cart' && (
                <button
                  onClick={() => setCheckoutStep('info')}
                  className="w-full bg-gray-950 hover:bg-gray-800 text-white font-bold py-3 px-6 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-gray-950/10 cursor-pointer"
                >
                  <span>Proceed to Checkout Details</span>
                  <ArrowRight className="w-4 h-4 text-amber-300" />
                </button>
              )}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
