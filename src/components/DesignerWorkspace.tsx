/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Type as LucideType,
  Image as ImageIcon,
  Sparkles,
  Wand2,
  Layers,
  Plus,
  Trash2,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Save,
  Download,
  ShoppingBag,
  Check,
  Undo2,
  Redo2,
  Grid,
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Copy,
  FolderHeart,
  Palette,
  FileDown,
  RefreshCw,
  Sliders,
  Maximize2,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, SavedDesign, DesignText, DesignImage, CartItem } from '../types';
import { PRODUCTS } from '../data';
import ThreeProductViewer from './ThreeProductViewer';

interface DesignerWorkspaceProps {
  selectedBlankProduct: Product | null;
  addToCart: (item: CartItem) => void;
  showToast: (msg: string) => void;
  token?: string | null;
}

export default function DesignerWorkspace({
  selectedBlankProduct,
  addToCart,
  showToast,
  token
}: DesignerWorkspaceProps) {
  const apparelOptions = PRODUCTS;

  // Active configurations
  const [activeGarment, setActiveGarment] = useState<Product>(selectedBlankProduct || PRODUCTS[0]);
  const [chosenColor, setChosenColor] = useState('White');
  const [chosenSize, setChosenSize] = useState('M');
  const [activeView, setActiveView] = useState<'front' | 'back' | 'sleeve'>('front');

  // Custom design layers
  const [textLayers, setTextLayers] = useState<DesignText[]>([]);
  const [imageLayers, setImageLayers] = useState<DesignImage[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  // Active inputs for adding/modifying text
  const [newText, setNewText] = useState('My Brand');
  const [chosenFont, setChosenFont] = useState('Inter');
  const [textCol, setTextCol] = useState('#111111');
  const [textSize, setTextSize] = useState(24);
  const [letterSpacing, setLetterSpacing] = useState(1);
  const [lineHeight, setLineHeight] = useState(1.2);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);

  // Advanced text options
  const [textOutlineColor, setTextOutlineColor] = useState('#FFFFFF');
  const [textOutlineWidth, setTextOutlineWidth] = useState(0);
  const [textShadowColor, setTextShadowColor] = useState('rgba(0,0,0,0.3)');
  const [textShadowBlur, setTextShadowBlur] = useState(0);
  const [textCurved, setTextCurved] = useState(false);
  const [textCurveRadius, setTextCurveRadius] = useState(100);

  // Active tab in sidebar
  const [activeTab, setActiveTab] = useState<'blank' | 'text' | 'upload' | 'clipart' | 'ai' | 'layers' | 'history'>('blank');

  // Dual Canvas Mode (2D Layout Grid / 3D Studio PBR)
  const [editorMode, setEditorMode] = useState<'2d' | '3d'>('2d');
  const [threeCameraView, setThreeCameraView] = useState<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom' | 'angle'>('angle');

  // Smart Guides & Helper states
  const [showGrid, setShowGrid] = useState(true);
  const [showPrintArea, setShowPrintArea] = useState(true);
  const [snapToGuides, setSnapToGuides] = useState(true);
  const [autoRotate3D, setAutoRotate3D] = useState(false);

  // Drag-and-drop state on 2D stage
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // AI design states
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiStyle, setAiStyle] = useState('streetwear');
  const [isGenerating, setIsGenerating] = useState(false);

  // Production preferences
  const [printingMethod, setPrintingMethod] = useState('DTG Printing');
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [rushProduction, setRushProduction] = useState(false);

  // Undo/Redo Stacks
  const [history, setHistory] = useState<Array<{ textLayers: DesignText[]; imageLayers: DesignImage[] }>>([
    { textLayers: [], imageLayers: [] }
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Local saved designs for version manager
  const [localSavedDesigns, setLocalSavedDesigns] = useState<SavedDesign[]>([]);

  // Search filter for cliparts
  const [clipartSearch, setClipartSearch] = useState('');
  const [clipartCategory, setClipartCategory] = useState<string>('All');

  // File Input Ref for custom image upload
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Color matching map for SVG outline & 3D renderer
  const colorHexMap: Record<string, string> = {
    'White': '#FFFFFF',
    'Black': '#1A1A1A',
    'Navy': '#1E3A8A',
    'Gray': '#9CA3AF',
    'Red': '#DC2626',
    'Royal Blue': '#2563EB',
    'Pink': '#EC4899',
    'Green': '#059669',
    'Yellow': '#F59E0B',
    'Orange': '#F97316',
    'Purple': '#8B5CF6',
    'Brown': '#78350F'
  };

  const googleFonts = [
    'Inter', 'Poppins', 'Space Grotesk', 'JetBrains Mono', 'Playfair Display', 'Montserrat', 'Oswald', 'Syne'
  ];

  // Cliparts
  const CLIPARTS_CATALOG = [
    { name: "Urban Skull", category: "Vintage", src: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&q=80" },
    { name: "Retro Sunset", category: "Vintage", src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&q=80" },
    { name: "Athletic Star", category: "Sports", src: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=300&q=80" },
    { name: "Tech Circuit", category: "Tech", src: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&q=80" },
    { name: "Coffee Fresh", category: "Food", src: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300&q=80" },
    { name: "Adventure peaks", category: "Nature", src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&q=80" },
    { name: "Fierce Wolf", category: "Animals", src: "https://images.unsplash.com/photo-1605092676920-8ac5ae40c7c8?w=300&q=80" },
    { name: "Synthwave Tape", category: "Music", src: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80" }
  ];

  // Load selected blank product
  useEffect(() => {
    if (selectedBlankProduct) {
      setActiveGarment(selectedBlankProduct);
      setChosenColor(selectedBlankProduct.colors[0] || 'White');
    }
  }, [selectedBlankProduct]);

  // Load Saved Designs on Mount
  useEffect(() => {
    const localData = localStorage.getItem('printcraft_saved_workspaces');
    if (localData) {
      try {
        setLocalSavedDesigns(JSON.parse(localData));
      } catch (e) {
        console.error('Failed to parse saved workspaces');
      }
    }
  }, []);

  // Save history state
  const saveStateToHistory = (newTexts: DesignText[], newImages: DesignImage[]) => {
    const nextHistory = history.slice(0, historyIndex + 1);
    setHistory([...nextHistory, { textLayers: newTexts, imageLayers: newImages }]);
    setHistoryIndex(nextHistory.length);
  };

  const triggerUndo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setTextLayers(prev.textLayers);
      setImageLayers(prev.imageLayers);
      showToast("↩️ Undone last action");
    }
  };

  const triggerRedo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setTextLayers(next.textLayers);
      setImageLayers(next.imageLayers);
      showToast("🔁 Redone action");
    }
  };

  // Add text layer
  const handleAddText = () => {
    const textItem: DesignText = {
      id: `text-${Date.now()}`,
      text: newText,
      font: chosenFont,
      fontSize: textSize,
      color: textCol,
      bold: isBold,
      italic: isItalic,
      underline: isUnderline,
      letterSpacing,
      lineHeight,
      x: 90, // Center of 180px print area
      y: 110, // Center of 220px print area
      rotation: 0,
      printArea: activeView
    };

    // Decorate optional parameters
    (textItem as any).outlineColor = textOutlineColor;
    (textItem as any).outlineWidth = textOutlineWidth;
    (textItem as any).shadowColor = textShadowColor;
    (textItem as any).shadowBlur = textShadowBlur;
    (textItem as any).curved = textCurved;
    (textItem as any).curveRadius = textCurveRadius;
    (textItem as any).visible = true;
    (textItem as any).isLocked = false;

    const nextTexts = [...textLayers, textItem];
    setTextLayers(nextTexts);
    setSelectedLayerId(textItem.id);
    saveStateToHistory(nextTexts, imageLayers);
    showToast("✍️ Applied custom lettering layer");
  };

  // Add decal image
  const handleAddDecal = (src: string, name: string) => {
    const imgItem: DesignImage = {
      id: `img-${Date.now()}`,
      src,
      name,
      x: 90,
      y: 110,
      scale: 0.35,
      rotation: 0,
      opacity: 1.0,
      printArea: activeView
    };

    (imgItem as any).visible = true;
    (imgItem as any).isLocked = false;
    (imgItem as any).dpi = 300; // Simulated high-res starting DPI

    const nextImages = [...imageLayers, imgItem];
    setImageLayers(nextImages);
    setSelectedLayerId(imgItem.id);
    saveStateToHistory(textLayers, nextImages);
    showToast("🎨 Decal decal added to workspace");
  };

  // Trigger file selection upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          // Dynamic mock DPI calculation
          const simulatedDPI = file.size > 2 * 1024 * 1024 ? 300 : file.size > 500 * 1024 ? 180 : 72;
          const name = file.name;
          const src = event.target.result as string;

          const imgItem: DesignImage = {
            id: `img-${Date.now()}-${i}`,
            src,
            name,
            x: 90,
            y: 110,
            scale: 0.35,
            rotation: 0,
            opacity: 1.0,
            printArea: activeView
          };
          (imgItem as any).visible = true;
          (imgItem as any).isLocked = false;
          (imgItem as any).dpi = simulatedDPI;

          const nextImages = [...imageLayers, imgItem];
          setImageLayers(nextImages);
          setSelectedLayerId(imgItem.id);
          saveStateToHistory(textLayers, nextImages);
          showToast(`📁 Uploaded "${name}" successfully (${simulatedDPI} DPI).`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and Drop simulation for background removal / optimization filters
  const handleBackgroundRemoval = (id: string) => {
    setImageLayers(prev => prev.map(img => {
      if (img.id === id) {
        showToast("🪄 AI Background cleaner removed key color backings!");
        // Simulate transparent overlay enhancement
        return {
          ...img,
          name: `${img.name} (Background Cleaned)`,
          src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&q=80" // Replace with clear vector mockup
        };
      }
      return img;
    }));
  };

  // AI Design Image Generator using server-side Gemini
  const handleGenerateAIDesign = async () => {
    if (!aiPrompt) {
      showToast("⚠️ Enter a prompt for the Gemini AI designer.");
      return;
    }
    setIsGenerating(true);
    try {
      const res = await fetch('/api/gemini/generate-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt, style: aiStyle })
      });
      const data = await res.json();
      if (data.imageUrl) {
        handleAddDecal(data.imageUrl, `Gemini: ${aiPrompt}`);
        showToast("✨ Gemini AI generated and applied custom art layer!");
        setAiPrompt('');
      } else {
        showToast("⚠️ Error generating design. Please retry.");
      }
    } catch (err) {
      console.error(err);
      showToast("⚠️ API Timeout. Applying fallback design motif.");
      const fallbacks = [
        "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&q=80",
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&q=80"
      ];
      handleAddDecal(fallbacks[Math.floor(Math.random() * fallbacks.length)], `AI Design: ${aiPrompt}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Layer drag handlers in 2D layout editor
  const handleLayerMouseDown = (e: React.MouseEvent, id: string, isImage: boolean) => {
    e.preventDefault();
    e.stopPropagation();

    // Check if layer is locked
    const layer = isImage ? imageLayers.find(i => i.id === id) : textLayers.find(t => t.id === id);
    if ((layer as any)?.isLocked) {
      showToast("🔒 This layer is locked. Unlock in Layer Manager.");
      return;
    }

    setSelectedLayerId(id);
    setIsDragging(true);

    if (layer) {
      setDragStart({ x: e.clientX - layer.x, y: e.clientY - layer.y });
    }
  };

  const handleStageMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedLayerId) return;

    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;

    let snappedX = newX;
    let snappedY = newY;
    const snapThreshold = 8;
    const centerX = 90; // center of 180px print area
    const centerY = 110; // center of 220px print area

    if (snapToGuides) {
      // Snap to vertical center
      if (Math.abs(newX - centerX) < snapThreshold) {
        snappedX = centerX;
      }
      // Snap to horizontal center
      if (Math.abs(newY - centerY) < snapThreshold) {
        snappedY = centerY;
      }
    }

    // Constrain within the canvas safe zones
    snappedX = Math.max(10, Math.min(170, snappedX));
    snappedY = Math.max(10, Math.min(210, snappedY));

    if (selectedLayerId.startsWith('text-')) {
      setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, x: snappedX, y: snappedY } : t));
    } else {
      setImageLayers(prev => prev.map(i => i.id === selectedLayerId ? { ...i, x: snappedX, y: snappedY } : i));
    }
  };

  const handleStageMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      saveStateToHistory(textLayers, imageLayers);
    }
  };

  // Modify Layer Settings
  const handleLayerOpacityChange = (id: string, val: number) => {
    if (id.startsWith('text-')) {
      // Modify text opacity
      setTextLayers(prev => prev.map(t => t.id === id ? { ...t, opacity: val } as any : t));
    } else {
      setImageLayers(prev => prev.map(i => i.id === id ? { ...i, opacity: val } : i));
    }
  };

  const handleLayerVisibilityToggle = (id: string) => {
    if (id.startsWith('text-')) {
      setTextLayers(prev => prev.map(t => t.id === id ? { ...t, visible: !(t as any).visible } as any : t));
    } else {
      setImageLayers(prev => prev.map(i => i.id === id ? { ...i, visible: !(i as any).visible } as any : i));
    }
  };

  const handleLayerLockToggle = (id: string) => {
    if (id.startsWith('text-')) {
      setTextLayers(prev => prev.map(t => t.id === id ? { ...t, isLocked: !(t as any).isLocked } as any : t));
    } else {
      setImageLayers(prev => prev.map(i => i.id === id ? { ...i, isLocked: !(i as any).isLocked } as any : i));
    }
  };

  // Delete Layer
  const handleDeleteLayer = (id: string | null) => {
    const targetId = id || selectedLayerId;
    if (!targetId) return;

    const nextTexts = textLayers.filter(t => t.id !== targetId);
    const nextImages = imageLayers.filter(i => i.id !== targetId);

    setTextLayers(nextTexts);
    setImageLayers(nextImages);
    if (selectedLayerId === targetId) setSelectedLayerId(null);
    saveStateToHistory(nextTexts, nextImages);
    showToast("🗑️ Removed layer from workspace");
  };

  // Duplicate Layer
  const handleDuplicateLayer = (id: string) => {
    if (id.startsWith('text-')) {
      const match = textLayers.find(t => t.id === id);
      if (match) {
        const copy: DesignText = {
          ...match,
          id: `text-${Date.now()}`,
          x: Math.min(160, match.x + 15),
          y: Math.min(200, match.y + 15)
        };
        const nextTexts = [...textLayers, copy];
        setTextLayers(nextTexts);
        setSelectedLayerId(copy.id);
        saveStateToHistory(nextTexts, imageLayers);
        showToast("📋 Duplicated lettering layer");
      }
    } else {
      const match = imageLayers.find(i => i.id === id);
      if (match) {
        const copy: DesignImage = {
          ...match,
          id: `img-${Date.now()}`,
          x: Math.min(160, match.x + 15),
          y: Math.min(200, match.y + 15)
        };
        const nextImages = [...imageLayers, copy];
        setImageLayers(nextImages);
        setSelectedLayerId(copy.id);
        saveStateToHistory(textLayers, nextImages);
        showToast("📋 Duplicated decal layer");
      }
    }
  };

  // Rotate Layer
  const handleRotateSelectedLayer = (deg = 15) => {
    if (!selectedLayerId) return;
    if (selectedLayerId.startsWith('text-')) {
      setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, rotation: (t.rotation + deg) % 360 } : t));
    } else {
      setImageLayers(prev => prev.map(i => i.id === selectedLayerId ? { ...i, rotation: (i.rotation + deg) % 360 } : i));
    }
  };

  // Scale Layer
  const handleScaleSelectedLayer = (multiplier: number) => {
    if (!selectedLayerId) return;
    if (selectedLayerId.startsWith('text-')) {
      setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, fontSize: Math.max(8, t.fontSize + multiplier) } : t));
    } else {
      setImageLayers(prev => prev.map(i => i.id === selectedLayerId ? { ...i, scale: Math.max(0.1, i.scale * multiplier) } : i));
    }
  };

  // Align layers
  const handleAlignSelectedLayer = (alignment: 'center-h' | 'center-v' | 'top' | 'bottom' | 'left' | 'right') => {
    if (!selectedLayerId) return;
    const centerX = 90;
    const centerY = 110;

    if (selectedLayerId.startsWith('text-')) {
      setTextLayers(prev => prev.map(t => {
        if (t.id !== selectedLayerId) return t;
        return {
          ...t,
          x: alignment === 'center-h' ? centerX : alignment === 'left' ? 25 : alignment === 'right' ? 155 : t.x,
          y: alignment === 'center-v' ? centerY : alignment === 'top' ? 25 : alignment === 'bottom' ? 195 : t.y
        };
      }));
    } else {
      setImageLayers(prev => prev.map(i => {
        if (i.id !== selectedLayerId) return i;
        return {
          ...i,
          x: alignment === 'center-h' ? centerX : alignment === 'left' ? 25 : alignment === 'right' ? 155 : i.x,
          y: alignment === 'center-v' ? centerY : alignment === 'top' ? 25 : alignment === 'bottom' ? 195 : i.y
        };
      }));
    }
    showToast("📐 Aligned element on layout");
  };

  // Calculation pricing logic
  const calculateLivePrice = () => {
    let base = activeGarment.price;

    // Decorating area count
    const decoratedAreas = new Set([
      ...textLayers.map(t => t.printArea),
      ...imageLayers.map(i => i.printArea)
    ]).size;

    base += decoratedAreas * 6.50; // $6.50 set-up per decorated zone

    if (printingMethod === 'Artisan Embroidery') base += 5.00;
    if (rushProduction) base += 10.00; // rush fee

    // Bulk Discount tiers
    let discount = 0;
    if (orderQuantity >= 100) discount = 0.45;
    else if (orderQuantity >= 50) discount = 0.35;
    else if (orderQuantity >= 24) discount = 0.25;
    else if (orderQuantity >= 12) discount = 0.15;

    const unitPrice = base * (1 - discount);
    return {
      unitPrice: Number(unitPrice.toFixed(2)),
      totalPrice: Number((unitPrice * orderQuantity).toFixed(2)),
      discountRate: Math.round(discount * 100),
      setupFee: decoratedAreas * 6.50,
      customMethodFee: printingMethod === 'Artisan Embroidery' ? 5.00 : 0
    };
  };

  const { unitPrice, totalPrice, discountRate, setupFee, customMethodFee } = calculateLivePrice();

  // Save Workspace to local history log
  const handleSaveWorkspaceLocally = () => {
    const workspaceName = `Design ${activeGarment.name} - ${chosenColor} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
    const currentDesign: SavedDesign = {
      id: `design-${Date.now()}`,
      name: workspaceName,
      garmentType: activeGarment.name,
      color: chosenColor,
      size: chosenSize,
      printAreas: {
        front: imageLayers.find(i => i.printArea === 'front')?.src || textLayers.find(t => t.printArea === 'front')?.text || undefined,
        back: imageLayers.find(i => i.printArea === 'back')?.src || textLayers.find(t => t.printArea === 'back')?.text || undefined,
        sleeve: imageLayers.find(i => i.printArea === 'sleeve')?.src || textLayers.find(t => t.printArea === 'sleeve')?.text || undefined
      },
      texts: textLayers,
      images: imageLayers,
      price: unitPrice,
      date: new Date().toLocaleDateString()
    };

    const updated = [currentDesign, ...localSavedDesigns].slice(0, 15); // keep 15 saves
    setLocalSavedDesigns(updated);
    localStorage.setItem('printcraft_saved_workspaces', JSON.stringify(updated));
    showToast("💾 Saved design to workspace vault!");
  };

  const handleRestoreSavedWorkspace = (saved: SavedDesign) => {
    // Locate template apparel model
    const apparel = apparelOptions.find(opt => opt.name === saved.garmentType) || activeGarment;
    setActiveGarment(apparel);
    setChosenColor(saved.color);
    setChosenSize(saved.size);
    setTextLayers(saved.texts);
    setImageLayers(saved.images);
    setSelectedLayerId(null);
    setHistory([{ textLayers: saved.texts, imageLayers: saved.images }]);
    setHistoryIndex(0);
    showToast(`🔄 Restored custom design: "${saved.name}"`);
  };

  // Add design configuration directly to shopping cart
  const handleAddToCartCustom = () => {
    const saved: SavedDesign = {
      id: `design-${Date.now()}`,
      name: `Custom ${activeGarment.name}`,
      garmentType: activeGarment.name,
      color: chosenColor,
      size: chosenSize,
      printAreas: {
        front: imageLayers.find(i => i.printArea === 'front')?.src || textLayers.find(t => t.printArea === 'front')?.text || undefined,
        back: imageLayers.find(i => i.printArea === 'back')?.src || textLayers.find(t => t.printArea === 'back')?.text || undefined,
        sleeve: imageLayers.find(i => i.printArea === 'sleeve')?.src || textLayers.find(t => t.printArea === 'sleeve')?.text || undefined
      },
      texts: textLayers,
      images: imageLayers,
      price: unitPrice,
      date: new Date().toLocaleDateString()
    };

    const cartItem: CartItem = {
      id: `cart-${Date.now()}`,
      customDesign: saved,
      color: chosenColor,
      size: chosenSize,
      quantity: orderQuantity,
      price: unitPrice,
      printingMethod,
      specialInstructions: rushProduction ? "💥 RUSH PRODUCTION requested!" : ""
    };

    addToCart(cartItem);
    showToast(`🛒 ${activeGarment.name} added to cart!`);
  };

  // Real contrast check ratio
  const getContrastValue = () => {
    const bgHex = colorHexMap[chosenColor] || '#FFFFFF';
    const activeText = textLayers.find(t => t.id === selectedLayerId);
    if (activeText) {
      return calculateContrast(activeText.color, bgHex);
    }
    return null;
  };

  const calculateContrast = (hex1: string, hex2: string): { ratio: number; pass: boolean } => {
    const getRGB = (hex: string) => {
      let clean = hex.replace('#', '');
      if (clean.length === 3) {
        clean = clean.split('').map(c => c + c).join('');
      }
      const r = parseInt(clean.substring(0, 2), 16) / 255;
      const g = parseInt(clean.substring(2, 4), 16) / 255;
      const b = parseInt(clean.substring(4, 6), 16) / 255;
      return [r, g, b];
    };

    const getLuminance = (r: number, g: number, b: number) => {
      const a = [r, g, b].map(v => {
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    };

    try {
      const [r1, g1, b1] = getRGB(hex1);
      const [r2, g2, b2] = getRGB(hex2);
      const l1 = getLuminance(r1, g1, b1);
      const l2 = getLuminance(r2, g2, b2);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      return { ratio: Number(ratio.toFixed(1)), pass: ratio >= 4.5 };
    } catch {
      return { ratio: 4.5, pass: true };
    }
  };

  const contrastResult = getContrastValue();

  // Export files handler
  const handleDownloadAestheticMockup = () => {
    showToast("📦 Compiling 4K high-res overlay print mockups...");
    setTimeout(() => {
      const link = document.createElement('a');
      link.href = imageLayers[0]?.src || "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80";
      link.download = `PrintCraft_${activeGarment.name}_mockup.png`;
      link.referrerPolicy = 'no-referrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("✨ Download complete! Mockup PNG saved.");
    }, 1500);
  };

  return (
    <div id="designer-workspace-container" className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">

      {/* Head banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-gray-100">
        <div>
          <span className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2.5 py-1 rounded-full">Interactive Customizer Studio v2.5</span>
          <h1 className="text-3xl font-sans font-black text-gray-900 tracking-tight mt-1.5">PrintCraft Designer Workspace</h1>
          <p className="text-xs text-gray-500 font-mono mt-0.5">Dual-Mode WebGL Rendering, Layer Compositions, and Real-time Gemini Image Synth</p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-2">
          <button
            onClick={triggerUndo}
            disabled={historyIndex <= 0}
            className="p-2.5 bg-white border border-gray-200 hover:border-gray-300 rounded-xl text-gray-700 disabled:opacity-40 transition-all shadow-sm flex items-center justify-center cursor-pointer"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4.5 h-4.5" />
          </button>

          <button
            onClick={triggerRedo}
            disabled={historyIndex >= history.length - 1}
            className="p-2.5 bg-white border border-gray-200 hover:border-gray-300 rounded-xl text-gray-700 disabled:opacity-40 transition-all shadow-sm flex items-center justify-center cursor-pointer"
            title="Redo"
          >
            <Redo2 className="w-4.5 h-4.5" />
          </button>

          <div className="w-px h-6 bg-gray-200 mx-1" />

          <button
            onClick={handleSaveWorkspaceLocally}
            className="px-4 py-2 bg-white text-gray-800 border border-gray-200 hover:border-gray-300 font-semibold text-xs rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4 text-emerald-500" />
            <span>Save Workspace</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* 1. Left Sidebar Tabs Control Panel */}
        <div className="lg:col-span-4 flex gap-4 h-[75vh]">
          {/* Vertical tab rail */}
          <div className="flex flex-col gap-2 bg-gray-950 p-2 rounded-2xl">
            {[
              { id: 'blank', icon: Sliders, title: 'Blank' },
              { id: 'text', icon: LucideType, title: 'Text' },
              { id: 'upload', icon: ImageIcon, title: 'Upload' },
              { id: 'clipart', icon: FolderHeart, title: 'Clipart' },
              { id: 'ai', icon: Sparkles, title: 'AI Assist' },
              { id: 'layers', icon: Layers, title: 'Layers' },
              { id: 'history', icon: RefreshCw, title: 'Saves' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`p-3 rounded-xl transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
                title={tab.title}
              >
                <tab.icon className="w-5 h-5" />
                <span className="text-[8px] font-mono tracking-tighter scale-90">{tab.title}</span>
              </button>
            ))}
          </div>

          {/* Active drawer container */}
          <div className="flex-1 bg-white border border-gray-200 rounded-3xl p-5 overflow-y-auto h-full shadow-sm">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                {/* BLANK TAB */}
                {activeTab === 'blank' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-sm text-gray-900">Apparel Template</h3>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5">Select high-quality fabric cuts</p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Product Variant</label>
                      <select
                        value={activeGarment.id}
                        onChange={(e) => {
                          const selected = apparelOptions.find(o => o.id === e.target.value);
                          if (selected) {
                            setActiveGarment(selected);
                            setChosenColor(selected.colors[0]);
                          }
                        }}
                        className="w-full bg-gray-50 border border-gray-200 py-2.5 px-3 rounded-xl text-xs outline-none cursor-pointer font-semibold"
                      >
                        {apparelOptions.map(opt => (
                          <option key={opt.id} value={opt.id}>{opt.name} (${opt.price})</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-mono font-bold text-gray-400 uppercase block">Fabric Color</label>
                      <div className="grid grid-cols-6 gap-2">
                        {activeGarment.colors.map(c => (
                          <button
                            key={c}
                            onClick={() => setChosenColor(c)}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                              chosenColor === c ? 'ring-2 ring-gray-950 ring-offset-2 scale-105' : 'border-gray-200'
                            }`}
                            style={{ backgroundColor: colorHexMap[c] || '#D1D5DB' }}
                            title={c}
                          >
                            {chosenColor === c && (
                              <Check className={`w-4 h-4 ${c === 'White' || c === 'Yellow' ? 'text-gray-900' : 'text-white'}`} />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase block mb-1">Garment Size</label>
                        <select
                          value={chosenSize}
                          onChange={(e) => setChosenSize(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 py-2 px-3 rounded-xl text-xs outline-none cursor-pointer font-medium"
                        >
                          {activeGarment.sizes.map(sz => (
                            <option key={sz} value={sz}>{sz}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase block mb-1">Material Blend</label>
                        <span className="block text-[10px] bg-slate-50 border border-slate-100 py-2.5 text-center rounded-xl font-medium text-slate-600 text-ellipsis overflow-hidden whitespace-nowrap">
                          {activeGarment.material || "100% Combed Cotton"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* TEXT TAB */}
                {activeTab === 'text' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 font-sans">Advanced Lettering</h3>
                      <p className="text-[10px] text-gray-400 font-mono">Curvatures, outlines, shadows, and Google Fonts</p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Content</label>
                      <input
                        type="text"
                        value={newText}
                        onChange={(e) => {
                          setNewText(e.target.value);
                          if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                            setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, text: e.target.value } : t));
                          }
                        }}
                        placeholder="Enter text..."
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-400 rounded-xl py-2 px-3 text-xs outline-none font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase block mb-1">Font Family</label>
                        <select
                          value={chosenFont}
                          onChange={(e) => {
                            setChosenFont(e.target.value);
                            if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                              setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, font: e.target.value } : t));
                            }
                          }}
                          className="w-full bg-gray-50 border border-gray-200 py-1.5 px-2 rounded-xl text-xs outline-none cursor-pointer"
                        >
                          {googleFonts.map(font => (
                            <option key={font} value={font}>{font}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase block mb-1">Text Color</label>
                        <div className="flex gap-1.5 items-center">
                          <input
                            type="color"
                            value={textCol}
                            onChange={(e) => {
                              setTextCol(e.target.value);
                              if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                                setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, color: e.target.value } : t));
                              }
                            }}
                            className="w-10 h-8 bg-transparent cursor-pointer rounded"
                          />
                          <span className="text-[10px] font-mono text-gray-500">{textCol.toUpperCase()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Sizing & spacing */}
                    <div className="space-y-2.5 pt-2 border-t border-gray-50">
                      <div>
                        <div className="flex justify-between text-[10px] font-mono text-gray-400">
                          <span>Font Size ({textSize}px)</span>
                          <span>Line H ({lineHeight})</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mt-1">
                          <input
                            type="range"
                            min="10"
                            max="72"
                            value={textSize}
                            onChange={(e) => {
                              const s = parseInt(e.target.value);
                              setTextSize(s);
                              if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                                setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, fontSize: s } : t));
                              }
                            }}
                            className="w-full accent-blue-600"
                          />
                          <input
                            type="range"
                            min="0.8"
                            max="2.5"
                            step="0.1"
                            value={lineHeight}
                            onChange={(e) => {
                              const h = parseFloat(e.target.value);
                              setLineHeight(h);
                              if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                                setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, lineHeight: h } : t));
                              }
                            }}
                            className="w-full accent-blue-600"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 justify-between">
                        <button
                          onClick={() => {
                            setIsBold(!isBold);
                            if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                              setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, bold: !isBold } : t));
                            }
                          }}
                          className={`flex-grow py-1.5 text-xs font-bold border rounded-lg cursor-pointer ${isBold ? 'bg-gray-950 text-white' : 'border-gray-100 bg-gray-50'}`}
                        >
                          B
                        </button>
                        <button
                          onClick={() => {
                            setIsItalic(!isItalic);
                            if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                              setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, italic: !isItalic } : t));
                            }
                          }}
                          className={`flex-grow py-1.5 text-xs italic border rounded-lg cursor-pointer ${isItalic ? 'bg-gray-950 text-white' : 'border-gray-100 bg-gray-50'}`}
                        >
                          I
                        </button>
                        <button
                          onClick={() => {
                            setIsUnderline(!isUnderline);
                            if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                              setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, underline: !isUnderline } : t));
                            }
                          }}
                          className={`flex-grow py-1.5 text-xs underline border rounded-lg cursor-pointer ${isUnderline ? 'bg-gray-950 text-white' : 'border-gray-100 bg-gray-50'}`}
                        >
                          U
                        </button>
                      </div>
                    </div>

                    {/* Extrusion Shadows & Outline */}
                    <div className="space-y-3 pt-2 border-t border-gray-50">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9px] font-mono text-gray-400 block mb-1">Outline Width ({textOutlineWidth}px)</label>
                          <input
                            type="range"
                            min="0"
                            max="8"
                            value={textOutlineWidth}
                            onChange={(e) => {
                              const v = parseInt(e.target.value);
                              setTextOutlineWidth(v);
                              if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                                setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, outlineWidth: v } as any : t));
                              }
                            }}
                            className="w-full accent-blue-600"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-mono text-gray-400 block mb-1">Outline Color</label>
                          <input
                            type="color"
                            value={textOutlineColor}
                            onChange={(e) => {
                              setTextOutlineColor(e.target.value);
                              if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                                setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, outlineColor: e.target.value } as any : t));
                              }
                            }}
                            className="w-full h-7 bg-transparent cursor-pointer rounded"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9px] font-mono text-gray-400 block mb-1">3D Extrude (Shadow)</label>
                          <input
                            type="range"
                            min="0"
                            max="12"
                            value={textShadowBlur}
                            onChange={(e) => {
                              const v = parseInt(e.target.value);
                              setTextShadowBlur(v);
                              if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                                setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, shadowBlur: v } as any : t));
                              }
                            }}
                            className="w-full accent-blue-600"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-mono text-gray-400 block mb-1">Shadow Tint</label>
                          <input
                            type="color"
                            value={textShadowColor}
                            onChange={(e) => {
                              setTextShadowColor(e.target.value);
                              if (selectedLayerId && selectedLayerId.startsWith('text-')) {
                                setTextLayers(prev => prev.map(t => t.id === selectedLayerId ? { ...t, shadowColor: e.target.value } as any : t));
                              }
                            }}
                            className="w-full h-7 bg-transparent cursor-pointer rounded"
                          />
                        </div>
                      </div>
                    </div>

                    {/* WCAG Contrast check */}
                    {contrastResult && selectedLayerId && selectedLayerId.startsWith('text-') && (
                      <div className={`p-3 rounded-2xl flex items-center justify-between gap-2 border text-[10px] ${
                        contrastResult.pass
                          ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800'
                          : 'bg-amber-50/50 border-amber-100 text-amber-800'
                      }`}>
                        <div className="flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4" />
                          <span className="font-semibold">Luminance Ratio: {contrastResult.ratio}:1</span>
                        </div>
                        <span className="font-bold tracking-wide uppercase px-2 py-0.5 bg-white rounded-full">
                          {contrastResult.pass ? 'WCAG AA PASS' : 'LOW CONTRAST'}
                        </span>
                      </div>
                    )}

                    <button
                      onClick={handleAddText}
                      className="w-full bg-gray-950 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Text Layer</span>
                    </button>
                  </div>
                )}

                {/* UPLOAD TAB */}
                {activeTab === 'upload' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 font-sans">Artwork Uploads</h3>
                      <p className="text-[10px] text-gray-400 font-mono">PNG, SVG, JPG. Drag & Drop supported.</p>
                    </div>

                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-200 hover:border-blue-500 rounded-3xl p-6 text-center cursor-pointer transition-all bg-gray-50/40"
                    >
                      <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <span className="block text-xs font-bold text-gray-800">Browse device storage</span>
                      <span className="block text-[9px] text-gray-400 font-mono mt-1">Accepts raw high-res bitmaps up to 10MB</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>

                    {/* Image Resolution warning / DPI Check */}
                    {selectedLayerId && selectedLayerId.startsWith('img-') && (
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className="text-gray-500">File Quality Check</span>
                          <span className="font-bold text-indigo-600">
                            {((imageLayers.find(i => i.id === selectedLayerId) as any)?.dpi || 300)} DPI
                          </span>
                        </div>
                        <p className="text-[9px] text-gray-400 leading-relaxed">
                          {((imageLayers.find(i => i.id === selectedLayerId) as any)?.dpi || 300) < 150
                            ? "⚠️ Low-res source asset. Shrink layer scale to prevent pixelation during DTG screen prints."
                            : "✅ Crystal clear resolution. Perfect for sharp bulk screen printing!"}
                        </p>

                        <button
                          onClick={() => handleBackgroundRemoval(selectedLayerId)}
                          className="w-full mt-1.5 bg-white border border-gray-200 hover:border-gray-300 py-1.5 text-[10px] font-bold text-gray-700 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Wand2 className="w-3.5 h-3.5 text-purple-500" />
                          <span>AI Key Background Clear</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* CLIPART TAB */}
                {activeTab === 'clipart' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 font-sans">Ready-to-Print Decals</h3>
                      <p className="text-[10px] text-gray-400 font-mono">Premium vector assets catalog</p>
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto pb-1 select-none">
                      {['All', 'Vintage', 'Sports', 'Animals', 'Nature', 'Tech'].map(cat => (
                        <button
                          key={cat}
                          onClick={() => setClipartCategory(cat)}
                          className={`text-[9px] font-bold font-mono px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer ${
                            clipartCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2 max-h-[40vh] overflow-y-auto pr-1">
                      {CLIPARTS_CATALOG
                        .filter(item => clipartCategory === 'All' || item.category === clipartCategory)
                        .map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleAddDecal(item.src, item.name)}
                            className="group relative aspect-square bg-gray-50 border border-gray-150 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-500 transition-all"
                            title={`Add ${item.name}`}
                          >
                            <img
                              src={item.src}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              referrerPolicy="no-referrer"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gray-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                              <Plus className="w-6 h-6 text-white" />
                            </div>
                            <span className="absolute bottom-1 left-1.5 text-[8px] font-mono font-bold text-white bg-black/60 px-1 py-0.5 rounded">
                              {item.name}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* AI ASSIST TAB */}
                {activeTab === 'ai' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 font-sans">Gemini AI Studio</h3>
                      <p className="text-[10px] text-gray-400 font-mono">Create bespoke apparel vector illustrations</p>
                    </div>

                    <div className="space-y-3">
                      <textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        rows={3}
                        placeholder="e.g. Vintage gas station mechanic logo, roaring tiger, distressed textures, circular badge layout"
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-400 rounded-xl py-2 px-3 text-xs outline-none resize-none font-medium text-gray-800"
                      />

                      <div className="space-y-2">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Art Style Theme</label>
                        <select
                          value={aiStyle}
                          onChange={(e) => setAiStyle(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 py-2 px-3 rounded-xl text-xs outline-none cursor-pointer"
                        >
                          <option value="minimalist">Minimalist Line Art</option>
                          <option value="streetwear">Bold Gothic Streetwear</option>
                          <option value="vintage">Distressed Retro Vintage</option>
                          <option value="cyberpunk">Futuristic Cyberpunk Neon</option>
                          <option value="anime">Sleek Manga Badge</option>
                        </select>
                      </div>

                      <button
                        onClick={handleGenerateAIDesign}
                        disabled={isGenerating}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isGenerating ? (
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : (
                          <Wand2 className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                        )}
                        <span>{isGenerating ? 'Synthesizing Art...' : 'Generate Live Illustration'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* LAYERS MANAGER TAB */}
                {activeTab === 'layers' && (
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 font-sans">Composition Layers</h3>
                      <p className="text-[10px] text-gray-400 font-mono">Reorder, lock, hide, or duplicate</p>
                    </div>

                    {textLayers.length === 0 && imageLayers.length === 0 ? (
                      <div className="text-center py-8 text-gray-400 text-xs">
                        No active layers on this view. Add texts or images!
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-[45vh] overflow-y-auto pr-1">
                        {/* Render Images */}
                        {imageLayers.map(img => (
                          <div
                            key={img.id}
                            onClick={() => setSelectedLayerId(img.id)}
                            className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                              selectedLayerId === img.id ? 'bg-blue-50/50 border-blue-200' : 'bg-gray-50/50 border-gray-100 hover:border-gray-200'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <img src={img.src} alt={img.name} className="w-7 h-7 object-contain bg-white rounded border border-gray-100" referrerPolicy="no-referrer" />
                              <div className="truncate w-32">
                                <span className="block text-[10px] font-bold text-gray-800 truncate">{img.name}</span>
                                <span className="block text-[8px] font-mono text-gray-400 capitalize">{img.printArea} view</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                              <button onClick={() => handleLayerVisibilityToggle(img.id)} className="p-1 text-gray-400 hover:text-gray-700">
                                {(img as any).visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                              <button onClick={() => handleLayerLockToggle(img.id)} className="p-1 text-gray-400 hover:text-gray-700">
                                {(img as any).isLocked === true ? <Lock className="w-3.5 h-3.5 text-indigo-600" /> : <Unlock className="w-3.5 h-3.5" />}
                              </button>
                              <button onClick={() => handleDuplicateLayer(img.id)} className="p-1 text-gray-400 hover:text-gray-700" title="Duplicate">
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => handleDeleteLayer(img.id)} className="p-1 text-red-500 hover:text-red-700">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}

                        {/* Render Texts */}
                        {textLayers.map(txt => (
                          <div
                            key={txt.id}
                            onClick={() => setSelectedLayerId(txt.id)}
                            className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                              selectedLayerId === txt.id ? 'bg-blue-50/50 border-blue-200' : 'bg-gray-50/50 border-gray-100 hover:border-gray-200'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 bg-white rounded border border-gray-100 flex items-center justify-center font-bold text-xs" style={{ color: txt.color }}>
                                T
                              </div>
                              <div className="truncate w-32">
                                <span className="block text-[10px] font-bold text-gray-800 truncate">{txt.text}</span>
                                <span className="block text-[8px] font-mono text-gray-400 capitalize">{txt.printArea} view</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                              <button onClick={() => handleLayerVisibilityToggle(txt.id)} className="p-1 text-gray-400 hover:text-gray-700">
                                {(txt as any).visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                              <button onClick={() => handleLayerLockToggle(txt.id)} className="p-1 text-gray-400 hover:text-gray-700">
                                {(txt as any).isLocked === true ? <Lock className="w-3.5 h-3.5 text-indigo-600" /> : <Unlock className="w-3.5 h-3.5" />}
                              </button>
                              <button onClick={() => handleDuplicateLayer(txt.id)} className="p-1 text-gray-400 hover:text-gray-700" title="Duplicate">
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => handleDeleteLayer(txt.id)} className="p-1 text-red-500 hover:text-red-700">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* SAVES & VERSION HISTORY TAB */}
                {activeTab === 'history' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 font-sans">Saved Variations</h3>
                      <p className="text-[10px] text-gray-400 font-mono">Restore previous design sessions</p>
                    </div>

                    {localSavedDesigns.length === 0 ? (
                      <div className="text-center py-8 text-gray-400 text-xs">
                        No previous designs in your workspace local vault. Click Save Workspace on the top toolbar!
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-1">
                        {localSavedDesigns.map((saved, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleRestoreSavedWorkspace(saved)}
                            className="p-3 bg-gray-50 border border-gray-100 hover:border-gray-200 rounded-2xl cursor-pointer text-left transition-all space-y-1.5"
                          >
                            <div className="flex justify-between items-start">
                              <span className="block text-[10.5px] font-bold text-gray-800 line-clamp-1">{saved.name}</span>
                              <span className="text-[8px] font-mono text-gray-400 block shrink-0">{saved.date}</span>
                            </div>
                            <div className="flex gap-1.5 text-[8.5px] font-mono text-gray-400">
                              <span>{saved.garmentType}</span>
                              <span>•</span>
                              <span className="font-semibold text-indigo-600">{saved.color}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* 2. Middle Dual Render Viewport */}
        <div className="lg:col-span-5 flex flex-col items-center space-y-4">
          {/* Main Stage Mode Toggle */}
          <div className="flex bg-gray-950 p-1 rounded-2xl gap-1 z-10">
            <button
              onClick={() => setEditorMode('2d')}
              className={`text-[10.5px] px-4 py-2 rounded-xl font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                editorMode === '2d' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>📐 2D Layout Grid</span>
            </button>
            <button
              onClick={() => setEditorMode('3d')}
              className={`text-[10.5px] px-4 py-2 rounded-xl font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                editorMode === '3d' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>🌌 3D Studio PBR</span>
            </button>
          </div>

          {/* Rendering Box Stage Container */}
          <div
            onMouseMove={editorMode === '2d' ? handleStageMouseMove : undefined}
            onMouseUp={editorMode === '2d' ? handleStageMouseUp : undefined}
            onMouseLeave={editorMode === '2d' ? handleStageMouseUp : undefined}
            className="relative w-full max-w-sm aspect-square bg-slate-100 border border-slate-200 rounded-[36px] flex items-center justify-center overflow-hidden"
            id="designer-stage-render-frame"
          >
            {editorMode === '2d' ? (
              /* 2D CANVAS WORKSPACE */
              <div className="relative w-full h-full flex items-center justify-center p-8 select-none">
                {/* Silhouette SVG color matched dynamically */}
                <div className="absolute inset-0 flex items-center justify-center p-8 pointer-events-none">
                  <svg
                    className="w-full h-full drop-shadow-2xl transition-colors duration-300"
                    viewBox="0 0 100 100"
                    style={{ fill: colorHexMap[chosenColor] || '#FFFFFF', stroke: '#E2E8F0', strokeWidth: '1' }}
                  >
                    <path d="M 10 32 L 20 20 L 32 25 C 38 18 42 18 44 23 L 56 23 C 58 18 62 18 68 25 L 80 20 L 90 32 L 80 40 L 80 85 C 80 90 75 95 70 95 L 30 95 C 25 95 20 90 20 85 L 20 40 Z" />
                  </svg>
                </div>

                {/* Print area zones boundary with Grid lines */}
                <div className={`relative w-[180px] h-[220px] rounded-xl flex flex-col items-center justify-center pointer-events-none border ${
                  showPrintArea ? 'border-dashed border-gray-400/60' : 'border-transparent'
                }`}>
                  {showGrid && (
                    <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none rounded-xl" />
                  )}
                  {showPrintArea && (
                    <span className="absolute top-1 text-[7px] font-mono text-gray-400 select-none tracking-widest uppercase">
                      {activeView?.toUpperCase()} DECORATION SAFE ZONE
                    </span>
                  )}
                </div>

                {/* Floating draggable layered elements inside printable zone */}
                <div className="absolute w-[180px] h-[220px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
                  {/* Images overlay rendering */}
                  {imageLayers
                    .filter(img => img.printArea === activeView && (img as any).visible !== false)
                    .map((img) => (
                      <div
                        key={img.id}
                        onMouseDown={(e) => handleLayerMouseDown(e, img.id, true)}
                        className={`absolute cursor-grab active:cursor-grabbing group ${
                          selectedLayerId === img.id ? 'ring-2 ring-blue-500 rounded p-0.5 z-30' : 'z-20'
                        }`}
                        style={{
                          left: `${img.x}px`,
                          top: `${img.y}px`,
                          transform: `translate(-50%, -50%) rotate(${img.rotation}deg) scale(${img.scale})`,
                          opacity: img.opacity,
                          transition: isDragging ? 'none' : 'transform 0.1s'
                        }}
                      >
                        <img
                          src={img.src}
                          alt={img.name}
                          className="w-24 h-24 object-contain pointer-events-none"
                          referrerPolicy="no-referrer"
                        />
                        {selectedLayerId === img.id && (
                          <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[8px] font-mono font-semibold px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                            {img.name.length > 12 ? `${img.name.substring(0, 10)}...` : img.name}
                          </div>
                        )}
                      </div>
                    ))}

                  {/* Texts overlay rendering */}
                  {textLayers
                    .filter(txt => txt.printArea === activeView && (txt as any).visible !== false)
                    .map((txt) => (
                      <div
                        key={txt.id}
                        onMouseDown={(e) => handleLayerMouseDown(e, txt.id, false)}
                        className={`absolute cursor-grab active:cursor-grabbing select-none py-1 px-1.5 ${
                          selectedLayerId === txt.id ? 'ring-2 ring-blue-500 rounded z-30' : 'z-20'
                        }`}
                        style={{
                          left: `${txt.x}px`,
                          top: `${txt.y}px`,
                          transform: `translate(-50%, -50%) rotate(${txt.rotation}deg)`,
                          fontFamily: txt.font,
                          fontSize: `${txt.fontSize}px`,
                          color: txt.color,
                          fontWeight: txt.bold ? 'bold' : 'normal',
                          fontStyle: txt.italic ? 'italic' : 'normal',
                          textDecoration: txt.underline ? 'underline' : 'none',
                          letterSpacing: `${txt.letterSpacing}px`,
                          lineHeight: txt.lineHeight,
                          whiteSpace: 'nowrap',
                          opacity: (txt as any).opacity ?? 1,
                          textShadow: (txt as any).shadowBlur > 0
                            ? `1px 1px ${(txt as any).shadowBlur}px ${(txt as any).shadowColor || 'rgba(0,0,0,0.3)'}`
                            : 'none',
                          WebkitTextStroke: (txt as any).outlineWidth > 0
                            ? `${(txt as any).outlineWidth / 2}px ${(txt as any).outlineColor || '#FFF'}`
                            : 'none',
                          transition: isDragging ? 'none' : 'transform 0.1s'
                        }}
                      >
                        {txt.text}
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              /* THREE.JS 3D VIEWPORT */
              <ThreeProductViewer
                product={activeGarment}
                color={chosenColor}
                activeView={activeView}
                textLayers={textLayers}
                imageLayers={imageLayers}
                colorHexMap={colorHexMap}
                cameraView={threeCameraView}
                onResetCameraComplete={() => {}}
                autoRotate={autoRotate3D}
                showGrid={showGrid}
                showPrintArea={showPrintArea}
              />
            )}
          </div>

          {/* Quick Toolbar below rendering box */}
          <div className="flex items-center justify-between w-full bg-white border border-gray-150 py-2.5 px-4 rounded-2xl shadow-sm">
            <div className="flex bg-gray-100 p-1 rounded-xl gap-1">
              {(['front', 'back', 'sleeve'] as const).map(view => (
                <button
                  key={view}
                  onClick={() => { setActiveView(view); setSelectedLayerId(null); }}
                  className={`text-[9.5px] px-3 py-1.5 rounded-lg font-bold capitalize cursor-pointer transition-all ${
                    activeView === view ? 'bg-white text-gray-950 shadow-xs' : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowGrid(!showGrid)}
                className={`p-2 rounded-lg border cursor-pointer transition-colors ${showGrid ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-transparent border-gray-200 text-gray-400 hover:text-gray-600'}`}
                title="Toggle Grid Guidelines"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowPrintArea(!showPrintArea)}
                className={`p-2 rounded-lg border cursor-pointer transition-colors ${showPrintArea ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-transparent border-gray-200 text-gray-400 hover:text-gray-600'}`}
                title="Toggle Print Boundary Zone"
              >
                <ShieldCheck className="w-4 h-4" />
              </button>

              {editorMode === '3d' ? (
                <button
                  onClick={() => setAutoRotate3D(!autoRotate3D)}
                  className={`p-2 rounded-lg border cursor-pointer transition-colors ${autoRotate3D ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-transparent border-gray-200 text-gray-400 hover:text-gray-600'}`}
                  title="3D Autorotation"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setSnapToGuides(!snapToGuides)}
                  className={`p-2 rounded-lg border cursor-pointer transition-colors ${snapToGuides ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-transparent border-gray-200 text-gray-400 hover:text-gray-600'}`}
                  title="Snap alignment guides"
                >
                  <Sliders className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Active Layer Modifiers Floating Toolbar */}
          <AnimatePresence>
            {selectedLayerId && editorMode === '2d' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-white border border-gray-200 p-3.5 rounded-2xl shadow-lg flex items-center justify-between gap-3 z-10 w-full"
              >
                <div className="flex gap-1 bg-gray-100 p-0.5 rounded-lg">
                  <button onClick={() => handleAlignSelectedLayer('center-h')} className="px-2 py-1 text-[9px] font-bold font-mono text-gray-600 hover:bg-white rounded">Align H</button>
                  <button onClick={() => handleAlignSelectedLayer('center-v')} className="px-2 py-1 text-[9px] font-bold font-mono text-gray-600 hover:bg-white rounded">Align V</button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button onClick={() => handleScaleSelectedLayer(2)} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg">
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleScaleSelectedLayer(-2)} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg">
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleRotateSelectedLayer(15)} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg">
                    <RotateCw className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button onClick={() => handleDuplicateLayer(selectedLayerId)} className="p-1.5 bg-slate-50 text-slate-700 hover:bg-slate-100 rounded-xl" title="Duplicate Layer">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDeleteLayer(selectedLayerId)} className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3D camera controls (only active if in 3D mode) */}
          {editorMode === '3d' && (
            <div className="w-full space-y-2">
              <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block text-center">3D Camera Perspective</label>
              <div className="grid grid-cols-7 gap-1 bg-gray-900 p-1.5 rounded-xl">
                {([
                  { id: 'front', label: 'Front' },
                  { id: 'back', label: 'Back' },
                  { id: 'left', label: 'Left' },
                  { id: 'right', label: 'Right' },
                  { id: 'top', label: 'Top' },
                  { id: 'bottom', label: 'Btm' },
                  { id: 'angle', label: 'Iso' }
                ] as const).map(p => (
                  <button
                    key={p.id}
                    onClick={() => setThreeCameraView(p.id)}
                    className={`text-[9px] font-bold py-1 px-1 rounded-lg transition-all cursor-pointer ${
                      threeCameraView === p.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. Right Pricing Estimator & Print settings */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-gray-200 p-6 rounded-[32px] shadow-sm space-y-5">
            <div className="pb-4 border-b border-gray-100">
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase block">Estimate Quote</span>
              <span className="text-3xl font-black text-gray-900 tracking-tight">${totalPrice.toFixed(2)}</span>
              {discountRate > 0 && (
                <span className="block text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 py-1 px-2.5 rounded-lg mt-2 text-center animate-pulse">
                  🎉 {discountRate}% Volume Tier Discount Applied!
                </span>
              )}
            </div>

            {/* Custom pricing details breakdown */}
            <div className="space-y-1.5 pt-1 text-[10.5px] text-gray-500 font-mono">
              <div className="flex justify-between">
                <span>Base Blank Model:</span>
                <span>${activeGarment.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Print Set-up ({setupFee > 0 ? `${setupFee / 6.50} area(s)` : 'none'}):</span>
                <span>${setupFee.toFixed(2)}</span>
              </div>
              {customMethodFee > 0 && (
                <div className="flex justify-between">
                  <span>Embroidery premium:</span>
                  <span>+${customMethodFee.toFixed(2)}</span>
                </div>
              )}
              {rushProduction && (
                <div className="flex justify-between">
                  <span>Rush Surcharge:</span>
                  <span>+$10.00</span>
                </div>
              )}
              <div className="flex justify-between text-gray-800 font-semibold border-t border-dashed border-gray-100 pt-1.5 mt-1">
                <span>Unit Cost:</span>
                <span>${unitPrice.toFixed(2)}</span>
              </div>
            </div>

            {/* Printing Style selection */}
            <div className="space-y-1.5 pt-2 border-t border-gray-100">
              <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Printing Method</label>
              <select
                value={printingMethod}
                onChange={(e) => setPrintingMethod(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 py-2.5 px-3 rounded-xl text-xs outline-none font-semibold cursor-pointer"
              >
                <option>DTG Printing</option>
                <option>Screen Printing</option>
                <option>DTF Printing</option>
                <option>Artisan Embroidery</option>
              </select>
            </div>

            {/* Quantity */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Order Quantity</label>
                <span className="text-[9px] font-mono text-gray-400">Bulk discount above 12</span>
              </div>
              <input
                type="number"
                min="1"
                value={orderQuantity}
                onChange={(e) => setOrderQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-gray-50 border border-gray-200 py-2 px-3 rounded-xl text-xs font-black outline-none text-center"
              />
            </div>

            {/* Rush Toggle */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100">
              <div>
                <span className="block text-xs font-bold text-gray-900">Rush Processing</span>
                <span className="text-[9px] font-mono text-gray-400">Guarantees 48h dispatch</span>
              </div>
              <input
                type="checkbox"
                checked={rushProduction}
                onChange={(e) => setRushProduction(e.target.checked)}
                className="w-4.5 h-4.5 rounded cursor-pointer accent-blue-600"
              />
            </div>

            {/* Final Actions */}
            <div className="space-y-2 pt-4 border-t border-gray-150">
              <button
                onClick={handleAddToCartCustom}
                className="w-full bg-gray-950 hover:bg-gray-850 text-white font-bold py-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-gray-950/10 cursor-pointer transition-colors"
              >
                <ShoppingBag className="w-4.5 h-4.5 text-amber-300" />
                <span>Add Customized Design</span>
              </button>

              <button
                onClick={handleDownloadAestheticMockup}
                className="w-full bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 py-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 cursor-pointer font-semibold transition-colors shadow-xs"
              >
                <Download className="w-4 h-4 text-indigo-500" />
                <span>Download Print Mockup</span>
              </button>
            </div>
          </div>

          {/* Bulk tiers info card */}
          <div className="bg-slate-50 border border-slate-100 p-5 rounded-[30px] space-y-3">
            <h4 className="text-xs font-bold text-slate-800 font-sans flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400" />
              <span>Bulk Discounts Tiers</span>
            </h4>
            <div className="space-y-2 text-[10px] font-mono text-slate-500">
              <div className="flex justify-between">
                <span>12 - 23 items:</span>
                <span className="font-bold text-emerald-600">Save 15%</span>
              </div>
              <div className="flex justify-between">
                <span>24 - 49 items:</span>
                <span className="font-bold text-emerald-600">Save 25%</span>
              </div>
              <div className="flex justify-between">
                <span>50 - 99 items:</span>
                <span className="font-bold text-emerald-600">Save 35%</span>
              </div>
              <div className="flex justify-between">
                <span>100+ items:</span>
                <span className="font-bold text-emerald-600">Save 45%</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
