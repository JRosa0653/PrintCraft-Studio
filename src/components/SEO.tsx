import { useEffect } from 'react';

interface SEOProps {
  tab: string;
}

export function SEO({ tab }: SEOProps) {
  useEffect(() => {
    // Determine metadata based on active tab
    let title = "PrintCraft Studio - Premium Custom Apparel & T-Shirt Printing";
    let description = "Design, print, and wear premium custom t-shirts, oversized heavyweights, and luxury hoodies. Try our Interactive 3D Designer with bulk enterprise tier discounts.";
    let keywords = "custom t-shirt, custom printing, custom apparel, 3D designer, oversized t-shirt, custom hoodies, screen printing, direct-to-garment";
    let url = window.location.origin + window.location.pathname;
    if (tab && tab !== 'home') {
      url += `?tab=${tab}`;
    }
    
    let noindex = false;
    let schemaType = "WebSite";
    let schemaData: any = null;

    // Organization details from Knowledge Base
    const orgSchema = {
      "@type": "Organization",
      "name": "PrintCraft Studio",
      "url": window.location.origin,
      "logo": "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=300&q=80",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+1-800-PRINT-NOW",
        "contactType": "customer service",
        "email": "support@printcraftstudio.com"
      }
    };

    switch (tab) {
      case 'home':
        title = "PrintCraft Studio | Premium Custom Apparel & T-Shirt Printing";
        description = "Design, print, and wear premium custom t-shirts, oversized heavyweights, and luxury hoodies. Try our Interactive 3D Designer with bulk enterprise tier discounts up to 45% off.";
        schemaType = "WebSite";
        schemaData = {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "PrintCraft Studio",
          "url": window.location.origin,
          "description": description,
          "publisher": orgSchema
        };
        break;
      case 'shop':
        title = "Custom Apparel Catalog | PrintCraft Studio Shop";
        description = "Browse our signature premium cotton tees, urban heavyweight oversized tees, luxury elite hoodies, and custom piqué polo shirts. Highest quality direct-to-garment (DTG) apparel.";
        keywords = "custom hoodies shop, design t-shirts online, organic cotton sweatshirt, custom pique polo";
        schemaType = "Store";
        schemaData = {
          "@context": "https://schema.org",
          "@type": "Store",
          "name": "PrintCraft Studio Catalog",
          "url": url,
          "description": description,
          "parentOrganization": orgSchema,
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Custom Printing Garments",
            "itemListElement": [
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Product",
                  "name": "Signature Premium Cotton Tee",
                  "price": "24.99",
                  "priceCurrency": "USD"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Product",
                  "name": "Urban Oversized Heavyweight Tee",
                  "price": "29.99",
                  "priceCurrency": "USD"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Product",
                  "name": "Elite Heavyweight Hoodie",
                  "price": "49.99",
                  "priceCurrency": "USD"
                }
              }
            ]
          }
        };
        break;
      case 'designer':
        title = "Interactive 3D Apparel Customizer | PrintCraft Studio";
        description = "Upload custom graphics, add stylized fonts, choose premium print locations, and instantly visualize your bespoke custom apparel in realistic 3D mockup environments.";
        keywords = "online shirt maker, 3d t-shirt customizer, upload logo t-shirt, bespoke sweatshirt builder";
        schemaType = "WebApplication";
        schemaData = {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": "PrintCraft 3D Designer Workspace",
          "url": url,
          "description": description,
          "applicationCategory": "DesignApplication",
          "operatingSystem": "All"
        };
        break;
      case 'cart':
        title = "Your Shopping Cart & Checkout | PrintCraft Studio";
        description = "Review custom designed garments, view auto-applied bulk tier discounts up to 45% off, and complete secure customer checkout with express shipping.";
        noindex = true; // Shopping carts should be noindexed
        break;
      case 'faq':
        title = "Printing Methods & Shipping FAQs | PrintCraft Studio Help";
        description = "Learn more about Direct-to-Garment (DTG), Screen Printing, Direct-to-Film (DTF), and Embroidery setups. Read shipping schedules and clear refund policies.";
        keywords = "printing method help, dtf print vs dtg, embroidery setup times, garment shipping rates";
        schemaType = "FAQPage";
        schemaData = {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "What custom printing methods do you support?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "We support Direct to Garment (DTG) for photographic graphics, Screen Printing for bulk volume runs of 24+ units, Direct to Film (DTF) for hoodies and heavy outerwear, and premium Embroidery."
              }
            },
            {
              "@type": "Question",
              "name": "What are your bulk discounts?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Our bulk discounts are automatically applied: 15% off for 12+ items, 25% off for 24+ items, 35% off for 50+ items, and 45% off for 100+ items."
              }
            },
            {
              "@type": "Question",
              "name": "What are the shipping rates and production times?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Standard Shipping is $5.99 globally (Free for orders over $75). Custom printed items take 3-5 business days to construct plus standard transit."
              }
            }
          ]
        };
        break;
      case 'about':
        title = "Our Story, Values & Materials | PrintCraft Studio";
        description = "Discover our zero-waste digital print lines, eco-friendly water-based inks, custom compostable packaging, and commitment to carbon-neutral production.";
        keywords = "sustainable custom printing, organic t-shirt printers, compostable shirt bags, zero-waste apparel";
        schemaType = "AboutPage";
        schemaData = {
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "name": "About PrintCraft Studio",
          "url": url,
          "description": description,
          "mainEntity": orgSchema
        };
        break;
      case 'account':
        title = "Your Personal Dashboard & Orders | PrintCraft Studio";
        description = "Track shipped garments, review prior custom designs, re-order your favorite prints, and manage premium security profile credentials.";
        noindex = true;
        break;
      case 'admin':
        title = "System Management Console | PrintCraft Studio Panel";
        description = "Control panel for tracking customer metrics, orders, custom designs, and system inventory.";
        noindex = true;
        break;
    }

    // Update document title
    document.title = title;

    // Helper to get or create a tag
    const updateOrCreateMeta = (attrName: string, attrVal: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${attrVal}"]` : `meta[name="${attrVal}"]`;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (isProperty) {
          el.setAttribute('property', attrVal);
        } else {
          el.setAttribute('name', attrVal);
        }
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Update Meta tags
    updateOrCreateMeta('name', 'description', description);
    updateOrCreateMeta('name', 'keywords', keywords);
    
    // Robots (noindex/index)
    updateOrCreateMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    // Canonical link
    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', url);

    // Open Graph
    updateOrCreateMeta('property', 'og:title', title, true);
    updateOrCreateMeta('property', 'og:description', description, true);
    updateOrCreateMeta('property', 'og:url', url, true);
    updateOrCreateMeta('property', 'og:type', 'website', true);
    updateOrCreateMeta('property', 'og:image', 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=1200&h=630&fit=crop&q=80', true);

    // Twitter
    updateOrCreateMeta('name', 'twitter:card', 'summary_large_image');
    updateOrCreateMeta('name', 'twitter:title', title);
    updateOrCreateMeta('name', 'twitter:description', description);
    updateOrCreateMeta('name', 'twitter:image', 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=1200&h=630&fit=crop&q=80');

    // JSON-LD Schema
    let schemaScript = document.getElementById('json-ld-schema');
    if (schemaScript) {
      schemaScript.remove();
    }
    if (schemaData) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'json-ld-schema';
      schemaScript.setAttribute('type', 'application/ld+json');
      schemaScript.innerHTML = JSON.stringify(schemaData);
      document.head.appendChild(schemaScript);
    }
  }, [tab]);

  return null; // SEO component does not render any visual UI elements
}
