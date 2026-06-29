/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, Plus, Trash2, Edit, Copy, Archive, Star, FileSpreadsheet, 
  Upload, Image as ImageIcon, Sparkles, Sliders, CheckSquare, X
} from 'lucide-react';
import { Product } from '../../types';
import { PRODUCTS } from '../../data';

interface ProductManagementProps {
  showToast: (msg: string) => void;
}

export default function ProductManagement({ showToast }: ProductManagementProps) {
  const [productList, setProductList] = useState<Product[]>(() => {
    // Return all items in global catalog or a copy of PRODUCTS
    return [...PRODUCTS];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Modal states
  const [isOpen, setIsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Premium T-Shirts');
  const [price, setPrice] = useState(24.99);
  const [material, setMaterial] = useState('100% combed ringspun cotton');
  const [sizes, setSizes] = useState('S, M, L, XL, 2XL');
  const [colors, setColors] = useState('White, Black, Navy, Gray');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&q=80');
  const [description, setDescription] = useState('');
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);

  // SEO state properties
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  // Search filtered products
  const filteredProducts = productList.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Premium T-Shirts');
    setPrice(24.99);
    setMaterial('100% fine combed ringspun cotton');
    setSizes('S, M, L, XL, 2XL');
    setColors('White, Black, Navy, Gray');
    setImageUrl('https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&q=80');
    setDescription('Ultra soft combed cotton apparel, tailored specifically for direct DTG graphic overlay processing.');
    setIsBestSeller(false);
    setIsNewArrival(true);
    setSeoTitle('');
    setSeoDescription('');
    setIsOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setCategory(p.category);
    setPrice(p.price);
    setMaterial(p.material || '100% fine combed cotton');
    setSizes(p.sizes.join(', '));
    setColors(p.colors.join(', '));
    setImageUrl(p.images[0]);
    setDescription(p.description);
    setIsBestSeller(!!p.isBestSeller);
    setIsNewArrival(!!p.isNewArrival);
    setSeoTitle(`${p.name} - Customized Premium blanks`);
    setSeoDescription(`Buy customized ${p.name} online with high density direct-to-garment digital print options.`);
    setIsOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      showToast('⚠️ Product name is required.');
      return;
    }

    if (editingProduct) {
      // Edit mode
      const updated: Product = {
        ...editingProduct,
        name,
        category,
        price: Number(price),
        material,
        sizes: sizes.split(',').map(s => s.trim()),
        colors: colors.split(',').map(c => c.trim()),
        images: [imageUrl],
        description,
        isBestSeller,
        isNewArrival
      };
      setProductList(prev => prev.map(p => p.id === editingProduct.id ? updated : p));
      const idx = PRODUCTS.findIndex(p => p.id === editingProduct.id);
      if (idx !== -1) PRODUCTS[idx] = updated;
      showToast(`📝 Updated apparel product template "${name}"`);
    } else {
      // Add mode
      const newItem: Product = {
        id: `blank-${Date.now()}`,
        name,
        category,
        price: Number(price),
        material,
        sizes: sizes.split(',').map(s => s.trim()),
        colors: colors.split(',').map(c => c.trim()),
        images: [imageUrl],
        description,
        isBestSeller,
        isNewArrival,
        rating: 4.8,
        reviewsCount: 15
      };
      setProductList(prev => [newItem, ...prev]);
      PRODUCTS.unshift(newItem);
      showToast(`🎉 Inserted new garment template "${name}" to inventory catalog.`);
    }
    setIsOpen(false);
  };

  const handleDeleteProduct = (id: string) => {
    setProductList(prev => prev.filter(p => p.id !== id));
    const idx = PRODUCTS.findIndex(p => p.id === id);
    if (idx !== -1) PRODUCTS.splice(idx, 1);
    showToast('🗑️ Garment deleted from product list catalog.');
  };

  const handleDuplicateProduct = (p: Product) => {
    const duplicated: Product = {
      ...p,
      id: `blank-dup-${Date.now().toString().slice(-4)}`,
      name: `${p.name} (Copy)`,
      isNewArrival: true,
      isBestSeller: false
    };
    setProductList(prev => [duplicated, ...prev]);
    PRODUCTS.unshift(duplicated);
    showToast(`📋 Duplicated product: "${p.name}"`);
  };

  // CSV Import simulation
  const handleCSVImport = () => {
    const simulatedCSVBlanks: Product[] = [
      {
        id: 'csv-1',
        name: 'Sustainable Organic Cotton Hoodie',
        category: 'Hoodies',
        price: 38.50,
        images: ['https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=500&q=80'],
        colors: ['Sage', 'Oatmeal', 'Espresso'],
        sizes: ['M', 'L', 'XL'],
        material: '80% Organic Cotton, 20% recycled polyester fleece',
        description: 'Eco-conscious heavy hoodies with high tensile surface weave optimized for vector transfers.',
        rating: 4.9,
        reviewsCount: 42
      }
    ];

    setProductList(prev => [...simulatedCSVBlanks, ...prev]);
    PRODUCTS.unshift(...simulatedCSVBlanks);
    showToast('📊 Successfully parsed and imported 1 eco-conscious blank template from uploaded CSV schema!');
  };

  // CSV Export simulation
  const handleCSVExport = () => {
    showToast('📥 Triggered download link for full inventory manifest: printcraft_catalog_export.csv');
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Toolbar */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between gap-4">
        
        {/* Left search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-grow max-w-xl">
          <div className="relative flex-grow">
            <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search by product name, barcode id..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 py-2.5 pl-11 pr-4 rounded-xl text-xs outline-none focus:bg-white focus:border-indigo-500 transition-all text-slate-900"
            />
          </div>

          <select 
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-xs font-medium text-slate-700 outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Premium T-Shirts">Premium T-Shirts</option>
            <option value="Oversized T-Shirts">Oversized T-Shirts</option>
            <option value="Hoodies">Hoodies</option>
            <option value="Sweatshirts">Sweatshirts</option>
            <option value="Polo Shirts">Polo Shirts</option>
          </select>
        </div>

        {/* Right buttons */}
        <div className="flex items-center gap-2.5">
          <button 
            onClick={handleCSVImport}
            className="flex items-center gap-2 border border-slate-100 hover:bg-slate-50 py-2.5 px-4 rounded-xl text-xs font-mono font-bold text-slate-700 transition-all cursor-pointer"
            title="Import apparel CSV"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
          </button>
          
          <button 
            onClick={handleCSVExport}
            className="flex items-center gap-2 border border-slate-100 hover:bg-slate-50 py-2.5 px-4 rounded-xl text-xs font-mono font-bold text-slate-700 transition-all cursor-pointer"
            title="Export catalog CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Apparel Blank</span>
          </button>
        </div>

      </div>

      {/* 2. Products Catalog table */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-mono font-bold uppercase py-4">
                <th className="py-4 pl-6">Garment Template</th>
                <th className="py-4">Category</th>
                <th className="py-4">Structure Material</th>
                <th className="py-4">Sizes & Palette</th>
                <th className="py-4">Base Pricing</th>
                <th className="py-4 text-right pr-6">Catalog Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-all text-slate-700">
                  {/* Basic Info */}
                  <td className="py-4 pl-6 flex items-center gap-3">
                    <img 
                      src={p.images[0]} 
                      alt={p.name} 
                      className="w-10 h-10 rounded-xl object-contain bg-slate-50 border border-slate-100 p-1 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <span className="font-bold text-slate-950 block leading-tight">{p.name}</span>
                      <div className="flex gap-1.5 mt-1">
                        {p.isBestSeller && (
                          <span className="bg-amber-50 text-amber-700 text-[8px] font-mono font-bold uppercase py-0.5 px-1.5 rounded border border-amber-200">Bestseller</span>
                        )}
                        {p.isNewArrival && (
                          <span className="bg-blue-50 text-blue-700 text-[8px] font-mono font-bold uppercase py-0.5 px-1.5 rounded border border-blue-200">New Blank</span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="py-4 text-slate-900 font-semibold">{p.category}</td>

                  {/* Material */}
                  <td className="py-4 text-slate-500 font-mono text-[11px] max-w-[200px] truncate">{p.material || '100% fine combed cotton'}</td>

                  {/* Sizes and palette */}
                  <td className="py-4 space-y-1 text-slate-500 font-mono text-[10px]">
                    <p><span className="font-bold text-slate-400">SIZES:</span> {p.sizes.join(', ')}</p>
                    <p><span className="font-bold text-slate-400">COLORS:</span> {p.colors.join(', ')}</p>
                  </td>

                  {/* Base Pricing */}
                  <td className="py-4 text-indigo-600 font-bold text-sm">${p.price.toFixed(2)}</td>

                  {/* Actions */}
                  <td className="py-4 text-right pr-6">
                    <div className="flex items-center justify-end gap-1.5">
                      <button 
                        onClick={() => handleOpenEdit(p)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                        title="Edit blank configuration"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDuplicateProduct(p)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                        title="Duplicate copy"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        title="Delete product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Add/Edit Drawer Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white border border-slate-100 rounded-3xl p-7 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-50 rounded-xl text-slate-400 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-mono font-bold text-indigo-600 uppercase">Garment Architect</span>
              <h3 className="text-lg font-black text-slate-950 mt-0.5">
                {editingProduct ? `Modify Product Profile "${editingProduct.name}"` : 'Construct New Apparel Canvas'}
              </h3>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-6 text-xs text-slate-600 font-medium">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Product Title Name</label>
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Vintage Heavy Boxy Tee"
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Garment Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none focus:bg-white"
                  >
                    <option>Premium T-Shirts</option>
                    <option>Oversized T-Shirts</option>
                    <option>Hoodies</option>
                    <option>Sweatshirts</option>
                    <option>Polo Shirts</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Base Cost Pricing ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Material Composition</label>
                  <input 
                    type="text" 
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    placeholder="e.g. 100% fine organic cotton 8oz"
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Unsplash Template Image URL</label>
                <div className="flex gap-3">
                  <input 
                    type="text" 
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                  {imageUrl && (
                    <img 
                      src={imageUrl} 
                      alt="preview" 
                      className="w-10 h-10 rounded-xl bg-slate-50 object-contain border border-slate-100 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Sizes Matrix (Comma Separated)</label>
                  <input 
                    type="text" 
                    value={sizes}
                    onChange={(e) => setSizes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Hex Colors Palette (Comma Separated)</label>
                  <input 
                    type="text" 
                    value={colors}
                    onChange={(e) => setColors(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Garment Product Specifications & Descriptions</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl outline-none focus:bg-white text-xs"
                />
              </div>

              {/* Tag Checkbox controllers */}
              <div className="flex gap-6 items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <label className="flex items-center gap-2 font-mono font-bold text-slate-600">
                  <input 
                    type="checkbox" 
                    checked={isBestSeller}
                    onChange={(e) => setIsBestSeller(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span>Promote as Bestseller</span>
                </label>

                <label className="flex items-center gap-2 font-mono font-bold text-slate-600">
                  <input 
                    type="checkbox" 
                    checked={isNewArrival}
                    onChange={(e) => setIsNewArrival(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span>Tag as New Arrival Blank</span>
                </label>
              </div>

              {/* SEO Sub-section form */}
              <div className="space-y-3.5 border-t border-slate-100 pt-4">
                <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Google Index & SEO Configuration</span>
                </span>
                
                <div className="space-y-3 bg-indigo-50/20 p-4 rounded-2xl border border-indigo-100/30">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Google SEO Meta Title</label>
                    <input 
                      type="text" 
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      placeholder="e.g. Shop Custom Combed Heavy Gym Tanks Online"
                      className="w-full bg-white border border-slate-100 py-2 px-3 rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Meta Search Description</label>
                    <textarea 
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      rows={2}
                      placeholder="Write descriptive high density keywords for Google search engine crawler logs..."
                      className="w-full bg-white border border-slate-100 p-2.5 rounded-xl outline-none text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2.5 px-6 rounded-xl"
                >
                  Discard Changes
                </button>
                <button 
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-8 rounded-xl shadow-lg shadow-indigo-100"
                >
                  Save Apparel Configuration
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
