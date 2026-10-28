'use client';

import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  Check,
  Layers,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  SearchableSelect,
  MultiSelect,
} from '@/components/forms/searchable-select';
import { RichTextEditor } from '@/components/forms/rich-text-editor';
import { DataTable, type ColumnDef } from '@/components/shared/data-table';
import type { Reference } from '../reference';
import type {
  ProductItem,
  ProductVariantItem,
  ProductImage,
} from '../product-types';

export interface ProductsManagerProps {
  initialProducts?: ProductItem[];
  refs: {
    brands: Reference[];
    types: Reference[];
    details: Reference[];
    hair: Reference[];
    skin: Reference[];
    sizes: Reference[];
  };
  canCreate?: boolean;
}

export function ProductsManager({
  initialProducts = [],
  refs,
  canCreate = true,
}: ProductsManagerProps) {
  // Empty state by default — no dummy data
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);

  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    null,
  );

  // Active tab in Add Product Modal
  const [activeTab, setActiveTab] = useState<'info' | 'content' | 'variants'>(
    'info',
  );

  // Active tab in Details Modal
  const [detailsTab, setDetailsTab] = useState<
    'description' | 'ingredients' | 'howToUse' | 'sizes'
  >('description');
  const [detailsLang, setDetailsLang] = useState<'en' | 'ar'>('en');

  // New Product Form State
  const [formNameEn, setFormNameEn] = useState('');
  const [formNameAr, setFormNameAr] = useState('');
  const [formBrandId, setFormBrandId] = useState('');
  const [formProductTypeId, setFormProductTypeId] = useState('');
  const [formDetailId, setFormDetailId] = useState('');
  const [formSuitability, setFormSuitability] = useState<
    'none' | 'hair' | 'skin'
  >('none');
  const [formHairIds, setFormHairIds] = useState<string[]>([]);
  const [formSkinIds, setFormSkinIds] = useState<string[]>([]);

  // Rich Content fields (Image 2 style)
  const [formDescEn, setFormDescEn] = useState('');
  const [formDescAr, setFormDescAr] = useState('');
  const [formIngrEn, setFormIngrEn] = useState('');
  const [formIngrAr, setFormIngrAr] = useState('');
  const [formHowEn, setFormHowEn] = useState('');
  const [formHowAr, setFormHowAr] = useState('');

  // Variants and per-size images
  const [formVariants, setFormVariants] = useState<ProductVariantItem[]>([]);

  // Temporary variant adding state
  const [selectedSizeId, setSelectedSizeId] = useState('');
  const [variantSku, setVariantSku] = useState('');
  const [variantPrice, setVariantPrice] = useState<number | ''>('');
  const [variantCompareAt, setVariantCompareAt] = useState<number | ''>('');
  const [variantStock, setVariantStock] = useState<number | ''>(10);
  const [variantImages, setVariantImages] = useState<ProductImage[]>([]);

  // Format brand options
  const brandOptions = refs.brands.map((b) => ({
    value: b.id,
    label: b.name_en,
  }));

  // Format product type options
  const typeOptions = refs.types.map((t) => ({
    value: t.id,
    label: t.name_en,
  }));

  // Dependent details filtered by selected product type
  const filteredDetailOptions = refs.details
    .filter((d) => !formProductTypeId || d.product_type_id === formProductTypeId)
    .map((d) => ({
      value: d.id,
      label: d.name_en,
    }));

  const hairOptions = refs.hair.map((h) => ({
    value: h.id,
    label: h.name_en,
  }));

  const skinOptions = refs.skin.map((s) => ({
    value: s.id,
    label: s.name_en,
  }));

  const sizeOptions = refs.sizes.map((s) => ({
    value: s.id,
    label: s.name_en,
  }));

  // Reset form
  const resetForm = () => {
    setFormNameEn('');
    setFormNameAr('');
    setFormBrandId('');
    setFormProductTypeId('');
    setFormDetailId('');
    setFormSuitability('none');
    setFormHairIds([]);
    setFormSkinIds([]);
    setFormDescEn('');
    setFormDescAr('');
    setFormIngrEn('');
    setFormIngrAr('');
    setFormHowEn('');
    setFormHowAr('');
    setFormVariants([]);
    setSelectedSizeId('');
    setVariantSku('');
    setVariantPrice('');
    setVariantCompareAt('');
    setVariantStock(10);
    setVariantImages([]);
    setActiveTab('info');
  };

  // Add a size variant with its uploaded images
  const handleAddVariant = () => {
    if (!selectedSizeId) {
      toast.error('Please select a size first.');
      return;
    }
    if (!variantSku.trim()) {
      toast.error('Please provide a SKU for this variant.');
      return;
    }
    if (typeof variantPrice !== 'number' || variantPrice <= 0) {
      toast.error('Please provide a valid selling price.');
      return;
    }
    if (formVariants.some((v) => v.sizeId === selectedSizeId)) {
      toast.error('This size has already been added.');
      return;
    }
    if (
      formVariants.some(
        (v) => v.sku.toLowerCase() === variantSku.trim().toLowerCase(),
      )
    ) {
      toast.error('This SKU is already used in another variant.');
      return;
    }

    const sizeObj = refs.sizes.find((s) => s.id === selectedSizeId);
    const sizeName = sizeObj ? sizeObj.name_en : 'Custom Size';

    const newVariant: ProductVariantItem = {
      id: `var-${Date.now()}`,
      sizeId: selectedSizeId,
      sizeName,
      sku: variantSku.trim(),
      price: variantPrice,
      compareAt:
        typeof variantCompareAt === 'number' && variantCompareAt > variantPrice
          ? variantCompareAt
          : undefined,
      stock: typeof variantStock === 'number' ? variantStock : 0,
      images: variantImages,
      active: true,
    };

    setFormVariants([...formVariants, newVariant]);
    // Reset variant subform
    setSelectedSizeId('');
    setVariantSku('');
    setVariantPrice('');
    setVariantCompareAt('');
    setVariantStock(10);
    setVariantImages([]);
    toast.success(`Variant (${sizeName}) added.`);
  };

  // Handle image upload for a size variant
  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    targetVariantId?: string,
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newImgs: ProductImage[] = Array.from(files).map((file, idx) => ({
      id: `img-${Date.now()}-${idx}`,
      url: URL.createObjectURL(file),
      name: file.name,
      isPrimary: idx === 0,
    }));

    if (targetVariantId) {
      setFormVariants((prev) =>
        prev.map((v) =>
          v.id === targetVariantId
            ? { ...v, images: [...v.images, ...newImgs] }
            : v,
        ),
      );
    } else {
      setVariantImages((prev) => [...prev, ...newImgs]);
    }
    toast.success(`${newImgs.length} image(s) uploaded.`);
  };

  // Save the full product
  const handleSaveProduct = () => {
    if (!formNameEn.trim()) {
      toast.error('Please enter English product name.');
      setActiveTab('info');
      return;
    }
    if (!formNameAr.trim()) {
      toast.error('Please enter Arabic product name.');
      setActiveTab('info');
      return;
    }
    if (!formBrandId) {
      toast.error('Please select a Brand.');
      setActiveTab('info');
      return;
    }
    if (!formProductTypeId) {
      toast.error('Please select a Product Type.');
      setActiveTab('info');
      return;
    }
    if (formVariants.length === 0) {
      toast.error('Please add at least one size variant with pricing.');
      setActiveTab('variants');
      return;
    }

    const brandObj = refs.brands.find((b) => b.id === formBrandId);
    const typeObj = refs.types.find((t) => t.id === formProductTypeId);
    const detailObj = refs.details.find((d) => d.id === formDetailId);

    // Compute price display and total qty
    const prices = formVariants.map((v) => v.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceDisplay =
      minPrice === maxPrice ? `${minPrice}` : `${minPrice} - ${maxPrice}`;
    const totalQty = formVariants.reduce((sum, v) => sum + v.stock, 0);

    const newProduct: ProductItem = {
      id: Math.floor(Math.random() * 90) + 10,
      name_en: formNameEn.trim(),
      name_ar: formNameAr.trim(),
      brand_id: formBrandId,
      brand_name: brandObj ? brandObj.name_en : 'Brand',
      product_type_id: formProductTypeId,
      category: typeObj ? typeObj.name_en : 'Category',
      product_type_detail_id: formDetailId,
      product_type_detail_name: detailObj ? detailObj.name_en : undefined,
      suitability: formSuitability,
      hair_type_ids: formHairIds,
      skin_type_ids: formSkinIds,
      description_en: formDescEn,
      description_ar: formDescAr,
      ingredients_en: formIngrEn,
      ingredients_ar: formIngrAr,
      how_to_use_en: formHowEn,
      how_to_use_ar: formHowAr,
      price_display: priceDisplay,
      total_qty: totalQty,
      variants: formVariants,
      created_at: new Date().toISOString(),
    };

    setProducts([newProduct, ...products]);
    toast.success(`Product "${newProduct.name_en}" created successfully!`);
    setAddModalOpen(false);
    resetForm();
  };

  // Delete product handler
  const handleDeleteProduct = (id: string | number) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success('Product removed.');
    }
  };

  // Define Table Columns strictly matching Image 1 with brand tokens
  const columns: ColumnDef<ProductItem>[] = [
    {
      id: 'id',
      header: 'ID',
      accessorKey: 'id',
      sortable: true,
      className: 'w-16',
      cell: (row) => (
        <span className="font-semibold text-foreground">{row.id}</span>
      ),
    },
    {
      id: 'name',
      header: 'NAME',
      sortable: true,
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground leading-snug">
            {row.name_en}
          </p>
          <p
            className="text-xs text-muted-foreground font-normal leading-tight font-arabic"
            lang="ar"
            dir="rtl"
          >
            {row.name_ar}
          </p>
        </div>
      ),
    },
    {
      id: 'brand',
      header: 'BRAND',
      accessorKey: 'brand_name',
      sortable: true,
      cell: (row) => (
        <span className="inline-flex items-center rounded-full bg-blush/40 px-2.5 py-0.5 text-xs font-semibold text-primary border border-blush">
          {row.brand_name.toLowerCase()}
        </span>
      ),
    },
    {
      id: 'category',
      header: 'CATEGORY',
      accessorKey: 'category',
      sortable: true,
      cell: (row) => (
        <span className="font-medium text-foreground">{row.category}</span>
      ),
    },
    {
      id: 'price',
      header: 'PRICE',
      accessorKey: 'price_display',
      sortable: true,
      cell: (row) => (
        <span className="font-semibold text-foreground border-b border-dotted border-border pb-0.5">
          {row.price_display}
        </span>
      ),
    },
    {
      id: 'qty',
      header: 'QTY',
      accessorKey: 'total_qty',
      sortable: true,
      align: 'center',
      cell: (row) => (
        <span className="font-semibold text-foreground">{row.total_qty}</span>
      ),
    },
    {
      id: 'actions',
      header: 'ACTIONS',
      align: 'right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedProduct(row);
              setDetailsModalOpen(true);
            }}
            className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
          >
            Details
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteProduct(row.id);
            }}
            className="p-1 text-muted-foreground hover:text-red-600 transition-colors rounded-md"
            title="Delete product"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  // Category filter options
  const categoryFilterOptions = Array.from(
    new Set(products.map((p) => p.category)),
  ).map((cat) => ({
    label: cat,
    value: cat,
  }));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-serif">
            Products
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage your store&apos;s product collection, variants, and descriptions.
          </p>
        </div>

        {canCreate && (
          <Button
            onClick={() => {
              resetForm();
              setAddModalOpen(true);
            }}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs px-4 py-2.5 font-medium"
          >
            <Plus size={16} />
            Add Product
          </Button>
        )}
      </div>

      {/* Shared DataTable Matching Image 1 */}
      <DataTable
        data={products}
        columns={columns}
        searchPlaceholder="Search products..."
        searchFilter={(item, query) =>
          item.name_en.toLowerCase().includes(query) ||
          item.name_ar.toLowerCase().includes(query) ||
          item.brand_name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          String(item.id).includes(query)
        }
        categoryFilterKey="category"
        categoryFilterOptions={categoryFilterOptions}
        categoryFilterPlaceholder="Select..."
        defaultPageSize={50}
        emptyMessage={
          <div className="py-8 space-y-3">
            <p className="text-sm text-muted-foreground">
              No products in your catalog yet.
            </p>
            {canCreate && (
              <Button
                onClick={() => {
                  resetForm();
                  setAddModalOpen(true);
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs"
              >
                <Plus size={14} /> Add First Product
              </Button>
            )}
          </div>
        }
      />

      {/* ======================================================== */}
      {/* 1. ADD PRODUCT POPUP MODAL (POPUP, NOT DRAWER!)         */}
      {/* ======================================================== */}
      <Modal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        title="Add New Product"
        description="Fill in bilingual product information, categorization, and sizes with uploaded images."
        size="4xl"
      >
        <div className="space-y-6">
          {/* Navigation Tabs inside modal */}
          <div className="flex border-b border-border">
            <button
              type="button"
              onClick={() => setActiveTab('info')}
              className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
                activeTab === 'info'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Layers size={16} />
              1. Basic & Classification
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('content')}
              className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
                activeTab === 'content'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Sparkles size={16} />
              2. Descriptions & Usage (Bilingual)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('variants')}
              className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
                activeTab === 'variants'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <ImageIcon size={16} />
              3. Sizes & Images ({formVariants.length})
            </button>
          </div>

          {/* TAB 1: BASIC & CLASSIFICATION */}
          {activeTab === 'info' && (
            <div className="space-y-5 animate-in fade-in-50">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-sm font-medium text-foreground">
                  <span>
                    Product Name (English) <span className="text-primary">*</span>
                  </span>
                  <Input
                    placeholder="e.g. Cleanser Foam"
                    value={formNameEn}
                    onChange={(e) => setFormNameEn(e.target.value)}
                    required
                    className="rounded-xl border-border focus:border-primary focus:ring-primary/20"
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-medium text-foreground font-arabic">
                  <span>
                    Product Name (Arabic) <span className="text-primary">*</span>
                  </span>
                  <Input
                    placeholder="مثال: غسول رغوي منظف"
                    value={formNameAr}
                    onChange={(e) => setFormNameAr(e.target.value)}
                    required
                    dir="rtl"
                    lang="ar"
                    className="rounded-xl border-border focus:border-primary focus:ring-primary/20 font-arabic"
                  />
                </label>
              </div>

              {/* Classification dropdowns with search inside (Image 3) */}
              <div className="grid gap-4 sm:grid-cols-3">
                <SearchableSelect
                  label="Brand"
                  required
                  placeholder="Select brand"
                  options={brandOptions}
                  value={formBrandId}
                  onChange={setFormBrandId}
                />

                <SearchableSelect
                  label="Product Type"
                  required
                  placeholder="Select product types"
                  options={typeOptions}
                  value={formProductTypeId}
                  onChange={(val) => {
                    setFormProductTypeId(val);
                    setFormDetailId('');
                  }}
                />

                <SearchableSelect
                  label="Product Type Details"
                  placeholder={
                    formProductTypeId
                      ? 'Select type details'
                      : 'Choose product type first'
                  }
                  disabled={!formProductTypeId}
                  options={filteredDetailOptions}
                  value={formDetailId}
                  onChange={setFormDetailId}
                />
              </div>

              {/* Suitability selector */}
              <div className="rounded-2xl border border-border bg-muted/30 p-4 space-y-3">
                <span className="block text-sm font-semibold text-foreground">
                  Suitability
                </span>
                <div className="flex flex-wrap gap-5">
                  {(['none', 'hair', 'skin'] as const).map((mode) => (
                    <label
                      key={mode}
                      className="flex items-center gap-2 text-sm text-foreground cursor-pointer font-medium"
                    >
                      <input
                        type="radio"
                        name="suitability"
                        checked={formSuitability === mode}
                        onChange={() => {
                          setFormSuitability(mode);
                          if (mode !== 'hair') setFormHairIds([]);
                          if (mode !== 'skin') setFormSkinIds([]);
                        }}
                        className="text-primary focus:ring-primary accent-primary"
                      />
                      {mode === 'none'
                        ? 'None / All Types'
                        : `${mode.charAt(0).toUpperCase() + mode.slice(1)} Types`}
                    </label>
                  ))}
                </div>

                {formSuitability === 'hair' && (
                  <div className="pt-2">
                    <MultiSelect
                      label="Select Suitable Hair Types"
                      placeholder="Select hair types"
                      options={hairOptions}
                      values={formHairIds}
                      onChange={setFormHairIds}
                    />
                  </div>
                )}

                {formSuitability === 'skin' && (
                  <div className="pt-2">
                    <MultiSelect
                      label="Select Suitable Skin Types"
                      placeholder="Select skin types"
                      options={skinOptions}
                      values={formSkinIds}
                      onChange={setFormSkinIds}
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  onClick={() => setActiveTab('content')}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs"
                >
                  Next: Rich Descriptions →
                </Button>
              </div>
            </div>
          )}

          {/* TAB 2: RICH CONTENT (IMAGE 2 STYLE) */}
          {activeTab === 'content' && (
            <div className="space-y-6 animate-in fade-in-50">
              {/* Description En & Ar */}
              <div className="space-y-4">
                <RichTextEditor
                  label="Description En"
                  placeholder="Write something..."
                  value={formDescEn}
                  onChange={setFormDescEn}
                />
                <RichTextEditor
                  label="Description Ar"
                  placeholder="اكتب وصف المنتج باللغة العربية..."
                  value={formDescAr}
                  onChange={setFormDescAr}
                  dir="rtl"
                />
              </div>

              {/* Ingredients En & Ar */}
              <div className="space-y-4 pt-2 border-t border-border">
                <RichTextEditor
                  label="Ingredients En"
                  placeholder="List active ingredients (e.g. Hyaluronic Acid, Niacinamide)..."
                  value={formIngrEn}
                  onChange={setFormIngrEn}
                />
                <RichTextEditor
                  label="Ingredients Ar"
                  placeholder="المكونات الفعالة باللغة العربية..."
                  value={formIngrAr}
                  onChange={setFormIngrAr}
                  dir="rtl"
                />
              </div>

              {/* How to Use En & Ar */}
              <div className="space-y-4 pt-2 border-t border-border">
                <RichTextEditor
                  label="How to Use En"
                  placeholder="Step-by-step application instructions..."
                  value={formHowEn}
                  onChange={setFormHowEn}
                />
                <RichTextEditor
                  label="How to Use Ar"
                  placeholder="طريقة الاستخدام والتحذيرات باللغة العربية..."
                  value={formHowAr}
                  onChange={setFormHowAr}
                  dir="rtl"
                />
              </div>

              <div className="flex justify-between pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab('info')}
                  className="rounded-xl border-border"
                >
                  ← Back to Info
                </Button>
                <Button
                  type="button"
                  onClick={() => setActiveTab('variants')}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs"
                >
                  Next: Sizes & Images →
                </Button>
              </div>
            </div>
          )}

          {/* TAB 3: SIZES & PER-SIZE IMAGE UPLOADS */}
          {activeTab === 'variants' && (
            <div className="space-y-6 animate-in fade-in-50">
              {/* New Variant Creator */}
              <div className="rounded-2xl border border-primary/20 bg-cream/40 p-5 space-y-4">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Plus size={16} className="text-primary" />
                  Add Size Variant & Upload Its Images
                </h3>

                <div className="grid gap-3 sm:grid-cols-4">
                  <SearchableSelect
                    label="Size"
                    required
                    placeholder="Select size"
                    options={sizeOptions}
                    value={selectedSizeId}
                    onChange={setSelectedSizeId}
                  />

                  <label className="block space-y-1.5 text-sm font-medium text-foreground">
                    <span>
                      SKU <span className="text-primary">*</span>
                    </span>
                    <Input
                      placeholder="e.g. GLR-100"
                      value={variantSku}
                      onChange={(e) => setVariantSku(e.target.value)}
                      className="rounded-xl border-border"
                    />
                  </label>

                  <label className="block space-y-1.5 text-sm font-medium text-foreground">
                    <span>
                      Price (EGP) <span className="text-primary">*</span>
                    </span>
                    <Input
                      type="number"
                      placeholder="e.g. 150"
                      value={variantPrice}
                      onChange={(e) =>
                        setVariantPrice(
                          e.target.value === '' ? '' : Number(e.target.value),
                        )
                      }
                      className="rounded-xl border-border"
                    />
                  </label>

                  <label className="block space-y-1.5 text-sm font-medium text-foreground">
                    <span>Compare-at (EGP)</span>
                    <Input
                      type="number"
                      placeholder="e.g. 180"
                      value={variantCompareAt}
                      onChange={(e) =>
                        setVariantCompareAt(
                          e.target.value === '' ? '' : Number(e.target.value),
                        )
                      }
                      className="rounded-xl border-border"
                    />
                  </label>
                </div>

                {/* Per-size image upload section */}
                <div className="rounded-xl border border-dashed border-primary/30 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Upload images for this size
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Upload one or multiple images representing this size.
                      </p>
                    </div>

                    <label className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 text-primary border border-primary/20 px-3 py-1.5 text-xs font-semibold hover:bg-primary/20 transition-colors cursor-pointer">
                      <Upload size={14} />
                      Choose Images
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload(e)}
                      />
                    </label>
                  </div>

                  {/* Uploaded thumbnails for this size */}
                  {variantImages.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {variantImages.map((img, idx) => (
                        <div
                          key={img.id}
                          className="relative h-16 w-16 rounded-xl border border-border overflow-hidden group shadow-2xs"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt={img.name}
                            className="h-full w-full object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute bottom-0 inset-x-0 bg-primary text-[9px] text-white text-center font-bold py-0.5">
                              Primary
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setVariantImages((prev) =>
                                prev.filter((i) => i.id !== img.id),
                              )
                            }
                            className="absolute top-1 right-1 rounded-full bg-black/60 text-white p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <Button
                    type="button"
                    onClick={handleAddVariant}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs py-2"
                  >
                    + Add Size Variant
                  </Button>
                </div>
              </div>

              {/* Added Variants List */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-foreground">
                  Added Size Variants ({formVariants.length})
                </h4>

                {formVariants.length === 0 ? (
                  <div className="rounded-xl border border-border p-8 text-center text-muted-foreground text-xs">
                    No sizes added yet. Use the form above to add at least one size.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {formVariants.map((v) => (
                      <div
                        key={v.id}
                        className="rounded-xl border border-border bg-white p-4 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-xl border border-border overflow-hidden bg-muted flex items-center justify-center shrink-0">
                            {v.images.length > 0 ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={v.images[0].url}
                                alt={v.sizeName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon
                                size={18}
                                className="text-muted-foreground"
                              />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-foreground">
                                {v.sizeName}
                              </span>
                              <span className="text-xs bg-muted text-muted-foreground rounded px-1.5 py-0.5 font-mono">
                                {v.sku}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Price: <strong>{v.price} EGP</strong>{' '}
                              {v.compareAt && (
                                <span className="line-through text-muted-foreground ml-1">
                                  {v.compareAt} EGP
                                </span>
                              )}{' '}
                              · Qty: {v.stock} · {v.images.length} images
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          <label className="p-1.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors cursor-pointer text-xs flex items-center gap-1">
                            <Upload size={13} />
                            Add Images
                            <input
                              type="file"
                              multiple
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleImageUpload(e, v.id)}
                            />
                          </label>

                          <button
                            type="button"
                            onClick={() =>
                              setFormVariants((prev) =>
                                prev.filter((item) => item.id !== v.id),
                              )
                            }
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Remove variant"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center justify-between border-t border-border pt-4 mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab('content')}
                  className="rounded-xl border-border"
                >
                  ← Back to Descriptions
                </Button>

                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAddModalOpen(false)}
                    className="rounded-xl border-border"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSaveProduct}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs px-6 font-medium"
                  >
                    <Check size={16} />
                    Save & Publish Product
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* ======================================================== */}
      {/* 2. PRODUCT DETAILS MODAL                                */}
      {/* ======================================================== */}
      {selectedProduct && (
        <Modal
          open={detailsModalOpen}
          onOpenChange={setDetailsModalOpen}
          title={
            <div className="flex flex-wrap items-center gap-2.5">
              <span>{selectedProduct.name_en}</span>
              <span className="rounded-full bg-blush/40 text-primary border border-blush px-2.5 py-0.5 text-xs font-semibold">
                {selectedProduct.brand_name}
              </span>
            </div>
          }
          description={
            <span lang="ar" dir="rtl" className="block text-muted-foreground font-arabic">
              {selectedProduct.name_ar}
            </span>
          }
          size="3xl"
        >
          <div className="space-y-6">
            {/* Quick Stats Banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-cream/40 p-4 border border-border">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  Category
                </p>
                <p className="text-sm font-semibold text-foreground mt-0.5">
                  {selectedProduct.category}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  Selling Price
                </p>
                <p className="text-sm font-semibold text-foreground mt-0.5">
                  {selectedProduct.price_display} EGP
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  Total Inventory
                </p>
                <p className="text-sm font-semibold text-foreground mt-0.5">
                  {selectedProduct.total_qty} units
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  Suitability
                </p>
                <p className="text-sm font-semibold text-foreground mt-0.5 capitalize">
                  {selectedProduct.suitability === 'none'
                    ? 'All types'
                    : `${selectedProduct.suitability} types`}
                </p>
              </div>
            </div>

            {/* Language Selector for Details */}
            <div className="flex items-center justify-between border-b border-border pb-2">
              <div className="flex gap-2">
                {(
                  [
                    { key: 'description', label: 'Description' },
                    { key: 'ingredients', label: 'Ingredients' },
                    { key: 'howToUse', label: 'How to Use' },
                    { key: 'sizes', label: `Sizes & Images (${selectedProduct.variants.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setDetailsTab(tab.key)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                      detailsTab === tab.key
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {detailsTab !== 'sizes' && (
                <div className="flex rounded-lg border border-border p-0.5 text-xs bg-white">
                  <button
                    type="button"
                    onClick={() => setDetailsLang('en')}
                    className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                      detailsLang === 'en'
                        ? 'bg-primary text-white'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailsLang('ar')}
                    className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                      detailsLang === 'ar'
                        ? 'bg-primary text-white'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    AR
                  </button>
                </div>
              )}
            </div>

            {/* TAB CONTENT: DESCRIPTION */}
            {detailsTab === 'description' && (
              <div
                dir={detailsLang === 'ar' ? 'rtl' : 'ltr'}
                className="prose prose-sm max-w-none text-foreground leading-relaxed min-h-[100px] p-2"
                dangerouslySetInnerHTML={{
                  __html:
                    detailsLang === 'ar'
                      ? selectedProduct.description_ar || '<p>لا يوجد وصف باللغة العربية</p>'
                      : selectedProduct.description_en || '<p>No description provided.</p>',
                }}
              />
            )}

            {/* TAB CONTENT: INGREDIENTS */}
            {detailsTab === 'ingredients' && (
              <div
                dir={detailsLang === 'ar' ? 'rtl' : 'ltr'}
                className="prose prose-sm max-w-none text-foreground leading-relaxed min-h-[100px] p-2"
                dangerouslySetInnerHTML={{
                  __html:
                    detailsLang === 'ar'
                      ? selectedProduct.ingredients_ar || '<p>لا توجد مكونات مسجلة</p>'
                      : selectedProduct.ingredients_en || '<p>No ingredients listed.</p>',
                }}
              />
            )}

            {/* TAB CONTENT: HOW TO USE */}
            {detailsTab === 'howToUse' && (
              <div
                dir={detailsLang === 'ar' ? 'rtl' : 'ltr'}
                className="prose prose-sm max-w-none text-foreground leading-relaxed min-h-[100px] p-2"
                dangerouslySetInnerHTML={{
                  __html:
                    detailsLang === 'ar'
                      ? selectedProduct.how_to_use_ar || '<p>لا توجد تعليمات استخدام مسجلة</p>'
                      : selectedProduct.how_to_use_en || '<p>No usage instructions provided.</p>',
                }}
              />
            )}

            {/* TAB CONTENT: SIZES & UPLOADED IMAGES PER SIZE */}
            {detailsTab === 'sizes' && (
              <div className="space-y-4">
                {selectedProduct.variants.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-2xl border border-border bg-white p-4 shadow-2xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-foreground text-sm">
                          {v.sizeName}
                        </span>
                        <span className="rounded bg-muted px-2 py-0.5 text-xs font-mono text-muted-foreground">
                          {v.sku}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-foreground">
                        {v.price} EGP · {v.stock} in stock
                      </div>
                    </div>

                    {/* Uploaded images for this specific size */}
                    <div className="pt-1">
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        Size Images ({v.images.length})
                      </p>
                      {v.images.length === 0 ? (
                        <p className="text-xs text-muted-foreground italic">
                          No images uploaded for this size.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-3">
                          {v.images.map((img, i) => (
                            <div
                              key={img.id || i}
                              className="relative h-20 w-20 rounded-xl border border-border overflow-hidden shadow-2xs"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={img.url}
                                alt={img.name}
                                className="h-full w-full object-cover"
                              />
                              {img.isPrimary && (
                                <span className="absolute bottom-0 inset-x-0 bg-primary text-[9px] text-white text-center font-bold py-0.5">
                                  Primary
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-border">
              <Button
                variant="outline"
                onClick={() => setDetailsModalOpen(false)}
                className="rounded-xl border-border"
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
