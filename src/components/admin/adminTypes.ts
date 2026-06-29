/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Order, Product, Review } from '../../types';

export interface SavedDesign {
  id: string;
  garmentType: string;
  color: string;
  frontArtwork?: string;
  backArtwork?: string;
}

export interface Coupon {
  id: string;
  code: string;
  type?: 'percentage' | 'fixed' | 'free_shipping';
  value?: number;
  expirationDate?: string;
  usageLimit: number;
  usageCount?: number;
  customerRestrictions?: string[]; // VIP only, first order etc.
  status?: 'active' | 'expired' | 'disabled';
  
  // Upgraded enterprise features
  discountType: 'percentage' | 'fixed' | 'free_shipping';
  discountValue: number;
  minSpend: number;
  expiryDate: string;
  timesUsed: number;
  isActive: boolean;
}

export interface SupportTicket {
  id: string;
  customerName: string;
  email: string;
  subject: string;
  message?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'pending' | 'resolved' | 'closed';
  category?: 'Billing' | 'Design Support' | 'Shipping' | 'Custom Printing' | 'General';
  assignedTo?: string;
  createdAt?: string;
  tags?: string[];
  internalNotes?: string;
  replies?: Array<{
    id: string;
    sender: 'agent' | 'customer';
    senderName: string;
    message: string;
    timestamp: string;
  }>;
  
  // Interactive Support chat features
  messages?: Array<{
    id: string;
    sender: 'customer' | 'operator';
    content: string;
    timestamp: string;
  }>;
  date: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  type?: 'png' | 'svg' | 'pdf' | 'jpg';
  url: string;
  size?: string;
  folder: string; // e.g. 'mockups', 'logos', 'customer_uploads'
  uploadedAt: string;
  dimensions?: string;

  // Upgraded fields
  fileType: string;
  fileSize: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'Super Admin' | 'Administrator' | 'Manager' | 'Designer' | 'Production' | 'Support' | 'Marketing' | 'Owner' | 'Operator';
  status?: 'active' | 'inactive';
  permissions: any; // Accommodate both original boolean permissions and upgraded string arrays
  lastActive?: string;
}

export interface AdminNotification {
  id: string;
  type?: 'order' | 'refund' | 'stock' | 'support' | 'ai' | 'system';
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  metadata?: any;
}

export interface AuditLog {
  id: string;
  adminName?: string;
  adminEmail?: string;
  role?: string;
  action: string;
  details?: string;
  timestamp: string;
  ipAddress?: string;
  status?: 'success' | 'failed';

  // Upgraded details
  administrator: string;
  metadata?: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  systemInstruction?: string;
  temperature: number;
  lastUpdated?: string;
  author?: string;

  // Upgraded prompt fields
  systemPrompt: string;
  description: string;
  isActive: boolean;
}

export interface SaaSAdminSettings {
  companyName: string;
  logoUrl: string;
  primaryColor?: string;
  secondaryColor?: string;
  smtpServer?: string;
  smtpPort: number;
  smtpUser?: string;
  whatsappNumber?: string;
  googleAnalyticsId?: string;
  metaPixelId?: string;
  seoMetaTitle?: string;
  seoMetaDescription?: string;
  freeShippingThreshold?: number;
  taxRatePercent?: number;

  // Upgraded configuration variables
  supportEmail: string;
  brandColor: string;
  smtpHost: string;
  smtpUsername: string;
  stripeEnabled: boolean;
  paypalEnabled: boolean;
  aiTemperature: number;
  aiModelName: string;
}
