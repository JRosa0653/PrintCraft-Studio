/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Review, BlogPost } from './types';

export const PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Signature Premium Cotton Tee",
    description: "Crafted from 100% long-staple combed cotton, our signature tee offers an ultra-soft feel, tailored retail fit, and exceptional durability. Pre-shrunk and double-needle stitched.",
    category: "Premium T-Shirts",
    price: 24.99,
    rating: 4.9,
    reviewsCount: 142,
    images: [
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80"
    ],
    colors: ["White", "Black", "Navy", "Gray", "Red", "Royal Blue"],
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    material: "100% Combed Ring-Spun Cotton (4.3 oz/yd²)",
    isBestSeller: true
  },
  {
    id: "prod-2",
    name: "Urban Oversized Heavyweight Tee",
    description: "Heavyweight drop-shoulder street t-shirt designed for a vintage boxy look. Thick mock neck collar, premium dense fabric, perfect for modern bold screen prints.",
    category: "Oversized T-Shirts",
    price: 29.99,
    rating: 4.8,
    reviewsCount: 98,
    images: [
      "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800&q=80",
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=80"
    ],
    colors: ["Black", "Gray", "Brown", "Purple", "White"],
    sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
    material: "100% Cotton Heavyweight Carded Jersey (7.5 oz/yd²)",
    isNewArrival: true
  },
  {
    id: "prod-3",
    name: "Elite Heavyweight Hoodie",
    description: "Maximum comfort luxury pullover hoodie featuring a double-lined hood, thick flat drawcords, and a spacious kangaroo pocket. Heavy brushed fleece interior holds shape beautifully.",
    category: "Hoodies",
    price: 49.99,
    rating: 4.9,
    reviewsCount: 215,
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&q=80"
    ],
    colors: ["Black", "Navy", "Gray", "Pink", "Green"],
    sizes: ["S", "M", "L", "XL", "2XL", "3XL", "4XL"],
    material: "80% Cotton, 20% Polyester Heavyweight Fleece (10.0 oz/yd²)",
    isBestSeller: true
  },
  {
    id: "prod-4",
    name: "Classic Piqué Polo Shirt",
    description: "Clean-cut athletic polo featuring flat knit collar and cuffs, three-button placket, and side vents. Offers standard retail structure, ideal for premium corporate chest embroidery.",
    category: "Polo Shirts",
    price: 32.50,
    rating: 4.7,
    reviewsCount: 64,
    images: [
      "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&q=80"
    ],
    colors: ["Navy", "White", "Black", "Red", "Royal Blue"],
    sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
    material: "100% Ring-Spun Cotton Piqué (6.5 oz/yd²)"
  },
  {
    id: "prod-5",
    name: "Casual Eco Sweatshirt",
    description: "Classic crewneck sweatshirt engineered with recycled eco-fibers and soft combed organic cotton. Flatlock seams and ribbed details at collar, waist, and cuffs.",
    category: "Sweatshirts",
    price: 39.99,
    rating: 4.6,
    reviewsCount: 43,
    images: [
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&q=80"
    ],
    colors: ["Gray", "Black", "Navy", "Yellow"],
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    material: "70% Organic Cotton, 30% Recycled Polyester (8.5 oz/yd²)",
    isNewArrival: true
  },
  {
    id: "prod-6",
    name: "Classic Low-Profile Dad Hat",
    description: "Unstructured 6-panel low-profile baseball cap with a curved visor, sewn eyelets, and adjustable tri-glide metal buckle closure. Premium soft-washed pigment-dyed cotton twill provides unmatched comfort and style.",
    category: "Caps",
    price: 19.99,
    rating: 4.8,
    reviewsCount: 78,
    images: [
      "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80"
    ],
    colors: ["Black", "Navy", "Gray", "Red", "Green", "Brown"],
    sizes: ["One Size"],
    material: "100% Chino Cotton Twill",
    isBestSeller: true
  },
  {
    id: "prod-7",
    name: "Heavyweight Organic Canvas Tote",
    description: "Eco-friendly, ultra-durable shopper tote featuring heavy-duty dual handles with reinforced cross-stitching and a spacious flat-bottom gusset. Offers a huge flat surface area perfectly suited for bold artistic screen prints.",
    category: "Tote Bags",
    price: 14.99,
    rating: 4.9,
    reviewsCount: 112,
    images: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80"
    ],
    colors: ["White", "Black", "Navy", "Brown"],
    sizes: ["Standard"],
    material: "100% Organic Cotton Canvas (12.0 oz/yd²)",
    isBestSeller: true
  },
  {
    id: "prod-8",
    name: "Premium Glossy Ceramic Mug",
    description: "Classic high-grade ceramic custom mug with a highly reflective exterior gloss finish and comfortable C-shaped heat-resistant grip handle. Specifically engineered for vibrant, scratch-resistant sublimation print wraps.",
    category: "Mugs",
    price: 12.50,
    rating: 4.7,
    reviewsCount: 56,
    images: [
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80"
    ],
    colors: ["White", "Black", "Royal Blue", "Red", "Yellow"],
    sizes: ["11oz", "15oz"],
    material: "100% Durable High-Grade Ceramic",
    isNewArrival: true
  }
];

export const REVIEWS: Review[] = [
  {
    id: "rev-1",
    userName: "Alexander K.",
    rating: 5,
    comment: "The print quality is outstanding! I uploaded my team's logo and went with the DTG process. It's incredibly sharp, doesn't crack, and survived multiple hot wash cycles.",
    date: "June 14, 2026",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80",
    helpfulVotes: 24
  },
  {
    id: "rev-2",
    userName: "Sarah M.",
    rating: 5,
    comment: "PrintCraft Studio has completely streamlined our custom merchandise pipeline. Sizing is true to standard retail fit, and their bulk ordering discounts are unrivaled.",
    date: "May 29, 2026",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
    helpfulVotes: 18
  },
  {
    id: "rev-3",
    userName: "David L.",
    rating: 5,
    comment: "I used the AI Designer to generate a steampunk motorcycle design, and it turned out spectacular. It saved me hours of illustrator editing. Highly recommend trying the prompt builder!",
    date: "June 20, 2026",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
    helpfulVotes: 32
  }
];

export const BLOGS: BlogPost[] = [
  {
    id: "blog-1",
    title: "How to Choose the Right Custom Printing Method for Your Brand",
    excerpt: "Deciding between Screen Printing, Direct-to-Garment (DTG), Direct-to-Film (DTF), and Embroidery? We break down costs, setups, and style results.",
    content: `Choosing the perfect printing method is critical for custom apparel. Here's a brief breakdown:
- **DTG (Direct-to-Garment)** is best for complex multi-colored photographic graphics and small orders. It prints directly into the fabric fibers.
- **Screen Printing** is optimal for massive volume orders (24+ units) using solid spot colors. Extremely rich, vibrant, and cost-effective at scale.
- **DTF (Direct-to-Film)** provides excellent vibrant colors on heavy synthetics, hoodies, and jackets. Highly durable.
- **Embroidery** offers a textured, high-end professional feel, perfect for corporate polo chest logos, caps, and outerwear.`,
    category: "Printing Tips",
    author: "Jessica Carter, Master Printer",
    date: "June 10, 2026",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80"
  },
  {
    id: "blog-2",
    title: "5 Streetwear Design Trends Dominating Custom Merchandise",
    excerpt: "From heavy boxy t-shirts to bold metallic back-prints, discover what's currently catching attention in custom streetwear fashion.",
    content: `Streetwear styles are changing fast. Here is what is currently dominating:
1. **Oversized Boxy Silhouettes**: Dropped shoulders and tight mock necks (like our Urban Oversized Heavyweight Tee).
2. **Bold Back Prints**: Minimal branding on the front chest paired with an expansive, detailed design spanning the entire back.
3. **Cyberpunk & Anime Graphics**: High-contrast neon vectors and futuristic motifs.
4. **Vintage Distressed Aesthetics**: Subdued, low-saturation pastel t-shirt colors with slightly faded retro typography.`,
    category: "Design Inspiration",
    author: "Marcus Vance, Lead UI/UX Stylist",
    date: "June 18, 2026",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=800&q=80"
  }
];

// Comprehensive Knowledge Base for the RAG AI Sales Assistant
export const KNOWLEDGE_BASE = {
  company: {
    name: "PrintCraft Studio",
    tagline: "Design. Print. Wear.",
    backstory: "PrintCraft Studio was established with a focus on premium, retail-grade custom apparel. Instead of cheap promotional garments, we source premium cottons, utilize heavyweight mock neck templates, and deploy state-of-the-art DTG and DTF printing lines.",
    mission: "To empower businesses, creators, and teams by making premium custom apparel simple, accessible, and high-fidelity.",
    hours: "Monday through Friday: 8:00 AM to 7:00 PM EST. Saturday: 10:00 AM to 4:00 PM EST.",
    contact: "Email: support@printcraftstudio.com | WhatsApp: +1 (555) 774-6827 | Phone: +1-800-PRINT-NOW"
  },
  products: {
    "Classic T-Shirt": "$24.99 base price. Combed ring-spun cotton. Sizes XS-3XL.",
    "Premium T-Shirt": "$24.99 base price. 100% fine jersey retail cotton. Elegant fit.",
    "Oversized T-Shirt": "$29.99 heavyweight boxy jersey. Drop shoulders. Sizes S-3XL.",
    "Elite Hoodie": "$49.99 base. 10 oz heavyweight fleece, standard fit.",
    "Classic Polo": "$32.50 base. Pique knit, great for corporate branding chest embroidery."
  },
  shipping: {
    rates: "Standard Shipping is $5.99 globally (Free for orders over $75). Express 2-day delivery is $14.99.",
    productionTime: "Custom printed items go through artwork review (24h), production (3-5 business days), and quality check (1 business day). Shipped in discrete premium compostable packaging.",
    returns: "Because all items are custom-printed, returns are accepted in cases of fabric defects, sizing mismatches against charts, or printing mistakes on our end within 14 days of receipt."
  },
  printingMethods: [
    {
      name: "DTG (Direct to Garment)",
      bestFor: "Full-color gradients, high-detail photo uploads, individual or custom test prints."
    },
    {
      name: "Screen Printing",
      bestFor: "Bulk orders of 24 units or more. Provides long-lasting prints with rich solid spots."
    },
    {
      name: "DTF (Direct to Film)",
      bestFor: "Hoodies, performance jackets, polyester blends, and dynamic sleeve print locations."
    },
    {
      name: "Embroidery",
      bestFor: "Textured, classy polo chest logos, beanies, caps, and outerwear uniforms."
    }
  ],
  bulkTiers: [
    { minQty: 1, discount: 0, label: "Retail Standard" },
    { minQty: 12, discount: 15, label: "Team Tier (15% Off)" },
    { minQty: 24, discount: 25, label: "Business Tier (25% Off)" },
    { minQty: 50, discount: 35, label: "Bulk Tier (35% Off)" },
    { minQty: 100, discount: 45, label: "Enterprise Tier (45% Off)" }
  ]
};
