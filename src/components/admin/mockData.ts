/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Coupon, SupportTicket, MediaAsset, TeamMember, AdminNotification, AuditLog, PromptTemplate, SaaSAdminSettings } from './adminTypes';

export const MOCK_COUPONS: Coupon[] = [
  {
    id: 'cpn-1',
    code: 'CRAFT20',
    discountType: 'percentage',
    discountValue: 20,
    minSpend: 0,
    expiryDate: '2026-12-31',
    usageLimit: 500,
    timesUsed: 142,
    isActive: true
  },
  {
    id: 'cpn-2',
    code: 'BULK45',
    discountType: 'percentage',
    discountValue: 45,
    minSpend: 250,
    expiryDate: '2026-09-30',
    usageLimit: 100,
    timesUsed: 28,
    isActive: true
  },
  {
    id: 'cpn-3',
    code: 'FREESHIP75',
    discountType: 'free_shipping',
    discountValue: 0,
    minSpend: 75,
    expiryDate: '2026-11-15',
    usageLimit: 1000,
    timesUsed: 421,
    isActive: true
  }
];

export const MOCK_TICKETS: SupportTicket[] = [
  {
    id: 't-101',
    customerName: 'Sarah Jenkins',
    email: 'sarah.j@gmail.com',
    subject: 'Vector artwork sizing alignment issue',
    messages: [
      {
        id: 'msg-1',
        sender: 'customer',
        content: 'Hello, I uploaded my custom logo SVG for the back print but the preview 3D model looks slightly offset. Can a designer review this before it prints?',
        timestamp: '2026-06-28 09:15'
      }
    ],
    priority: 'high',
    status: 'open',
    date: '2026-06-28'
  },
  {
    id: 't-102',
    customerName: 'Apex Design Corp',
    email: 'ops@apexdesign.com',
    subject: 'Requesting wholesale pricing quote for 250 heavy hoodies',
    messages: [
      {
        id: 'msg-2',
        sender: 'customer',
        content: 'We are planning a regional launch and require 250 premium piqué oversized hoodies with dual-sleeve printing. Can you provide custom invoice calculations?',
        timestamp: '2026-06-27 14:20'
      }
    ],
    priority: 'medium',
    status: 'pending',
    date: '2026-06-27'
  },
  {
    id: 't-103',
    customerName: 'David Miller',
    email: 'dave.miller@yahoo.com',
    subject: 'Shipment delayed by Oakland courier hub',
    messages: [
      {
        id: 'msg-3',
        sender: 'customer',
        content: 'My order #order-1718293 shows shipped, but the transit number has been stuck in Oakland for 4 days. Please look into this.',
        timestamp: '2026-06-28 11:02'
      }
    ],
    priority: 'high',
    status: 'open',
    date: '2026-06-28'
  }
];

export const MOCK_MEDIA: MediaAsset[] = [
  {
    id: 'm-1',
    name: 'printcraft_primary_logo.png',
    fileType: 'png',
    url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=300&q=80',
    fileSize: '124 KB',
    folder: 'branding_logos',
    uploadedAt: '2026-01-10 08:30',
    dimensions: '600 x 600 px'
  },
  {
    id: 'm-2',
    name: 'cyberpunk_back_vector.svg',
    fileType: 'svg',
    url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&q=80',
    fileSize: '42 KB',
    folder: 'customer_artwork',
    uploadedAt: '2026-06-28 10:45',
    dimensions: 'Vector layer'
  },
  {
    id: 'm-3',
    name: 'oversized_heavyweight_mockup.jpg',
    fileType: 'jpg',
    url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=1000&q=80',
    fileSize: '1.2 MB',
    folder: 'blank_templates',
    uploadedAt: '2026-05-14 12:00',
    dimensions: '2000 x 2000 px'
  }
];

export const MOCK_TEAM: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Evelyn Winters',
    email: 'evelyn.ceo@printcraftstudio.com',
    role: 'Owner',
    permissions: ['all'],
    lastActive: 'Just now'
  },
  {
    id: 'tm-2',
    name: 'Marcus Vance',
    email: 'marcus.v@printcraftstudio.com',
    role: 'Administrator',
    permissions: ['read_orders', 'write_orders', 'read_inventory', 'write_inventory'],
    lastActive: '5 mins ago'
  },
  {
    id: 'tm-3',
    name: 'Claire Dubois',
    email: 'claire.d@printcraftstudio.com',
    role: 'Support',
    permissions: ['read_support', 'write_support'],
    lastActive: '2 mins ago'
  },
  {
    id: 'tm-4',
    name: 'Fulfillment Lead Diaz',
    email: 'diaz.print@printcraftstudio.com',
    role: 'Operator',
    permissions: ['read_orders', 'read_inventory', 'write_inventory'],
    lastActive: 'Active 10m ago'
  }
];

export const MOCK_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'n-1',
    title: 'New High-Value Order #8928',
    message: 'Customer Apex Design placed a custom bulk order worth $1,420.00.',
    time: '3 mins ago',
    isRead: false
  },
  {
    id: 'n-2',
    title: 'Low Stock Alert: Organic Cotton Black S',
    message: 'Warehouse level dropped below limit of 15 items (Current: 8).',
    time: '25 mins ago',
    isRead: false
  }
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    administrator: 'Alexander Owner',
    action: 'Administrator Auth Session',
    metadata: 'MFA verified securely on host 192.168.1.104',
    timestamp: '2026-06-28 13:02'
  },
  {
    id: 'log-2',
    administrator: 'Evelyn Winters',
    action: 'Modify Free Shipping Threshold',
    metadata: 'Changed default limit bounds to $75.00',
    timestamp: '2026-06-28 13:05'
  },
  {
    id: 'log-3',
    administrator: 'Marcus Vance',
    action: 'Duplicate Garment Template',
    metadata: 'Copied signature boxy heavy tee profile',
    timestamp: '2026-06-28 11:42'
  }
];

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'p-1',
    name: 'Primary Chatbot Grounding',
    systemPrompt: 'You are the official PrintCraft Studio RAG assistant. You help customers choose the finest custom garments, understand print processes (DTG, DTF, screen printing, embroidery), calculate shipping, explain size charts, and suggest premium font matches. Be concise, luxurious, and supportive.',
    description: 'Main user assist system context',
    temperature: 0.2,
    isActive: true
  },
  {
    id: 'p-2',
    name: 'Creative Graphic Assistant',
    systemPrompt: 'You are a visual styling assistant. Generate high descriptive and unique graphic text quotes for DTG apparel canvases.',
    description: 'Helps users think of stylish text overlays',
    temperature: 0.7,
    isActive: true
  }
];

export const MOCK_KNOWLEDGE_BASE = [
  {
    id: 'kb-1',
    title: 'Combed Ring-Spun Cotton Premium Blanks',
    content: 'We use premium ring-spun combed cotton. Weight parameters range from 5.3 oz to 7.5 oz heavyweight. Print surfaces are pre-treated to ensure ink adhesion with DTG digital inkjet heads.',
    lastUpdated: '2026-06-28'
  },
  {
    id: 'kb-2',
    title: 'Direct-to-Garment Washing Instructions',
    content: 'Washing must be done inside-out in cold water. Tumble dry on low heat settings. Avoid direct heat ironing over cured ink prints.',
    lastUpdated: '2026-06-25'
  }
];

export const MOCK_SETTINGS: SaaSAdminSettings = {
  companyName: 'PrintCraft Studio Inc.',
  supportEmail: 'support@printcraftstudio.com',
  brandColor: '#4f46e5', // indigo-600
  logoUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=300&q=80',
  smtpHost: 'smtp.sendgrid.net',
  smtpPort: 465,
  smtpUsername: 'apikey',
  stripeEnabled: true,
  paypalEnabled: true,
  aiTemperature: 0.25,
  aiModelName: 'gemini-2.5-flash'
};
