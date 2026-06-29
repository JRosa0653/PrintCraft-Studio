/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  reviewsCount: number;
  images: string[];
  colors: string[];
  sizes: string[];
  material: string;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
  avatar?: string;
  helpfulVotes: number;
}

export interface SavedDesign {
  id: string;
  name: string;
  garmentType: string;
  color: string;
  size: string;
  printAreas: {
    front?: string;
    back?: string;
    sleeve?: string;
  };
  texts: DesignText[];
  images: DesignImage[];
  price: number;
  date: string;
}

export interface DesignText {
  id: string;
  text: string;
  font: string;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  letterSpacing: number;
  lineHeight: number;
  x: number;
  y: number;
  rotation: number;
  printArea: string; // 'front' | 'back' | 'sleeve'
}

export interface DesignImage {
  id: string;
  src: string;
  name: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
  printArea: string; // 'front' | 'back' | 'sleeve'
}

export interface CartItem {
  id: string;
  product?: Product;
  customDesign?: SavedDesign;
  color: string;
  size: string;
  quantity: number;
  price: number;
  printingMethod: string;
  specialInstructions?: string;
}

export interface Order {
  id: string;
  date: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  country: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  paymentMethod: string;
  status: 'Pending' | 'Paid' | 'Artwork Review' | 'Approved' | 'Printing' | 'Quality Control' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';
  trackingNumber?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
}
