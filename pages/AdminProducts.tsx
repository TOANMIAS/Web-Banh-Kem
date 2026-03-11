/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminProducts.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { Product } from '../types';
import { fetchProducts, deleteProduct, createProduct, updateProduct, fetchCategories, uploadImage, fetchVariants, createVariant, updateVariant, deleteVariant, fetchProductImages, fetchAdminIngredients, fetchProductIngredients } from '../services/api';

// Mô tả: Trang quản trị sản phẩm - danh sách, tạo, chỉnh sửa, xóa và quản lý biến thể
const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<any>({ name: '', shortDescription: '', description: '', price: '', image: '', images: [], categoryId: null, stock: '', isActive: true, isBestSeller: false, ingredientItems: [] });
  const [categories, setCategories] = useState<any[]>([]);
  const [allIngredients, setAllIngredients] = useState<any[]>([]);
  const [filters, setFilters] = useState({ search: '', categoryId: 'all', minPrice: '', maxPrice: '', sort: 'newest', rating: '' });
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [localPreviews, setLocalPreviews] = useState<string[]>([]);
  const PLACEHOLDER = 'https://via.placeholder.com/300?text=no+image';
  const fixSrc = (s?: string | null) => {
    if (!s) return PLACEHOLDER;
    if (s.startsWith('http') || s.startsWith('data:') || s.startsWith('blob:')) return s;
    // placeholder shorthand like "300?text=no+image"
    if (/^\d+\?/.test(s)) return `https://via.placeholder.com/${s}`;
    // relative path -> prefix backend host if it looks like an uploads path, else use origin
    if (s.startsWith('/')) return `${window.location.origin}${s}`;
    return `${window.location.origin}/${s}`;
  };
  const [openVariantsFor, setOpenVariantsFor] = useState<string | null>(null);
  const [variants, setVariants] = useState<Record<string, any[]>>({});
  const [variantForm, setVariantForm] = useState<any>({ size: '', price: '', stock: '' });

  useEffect(() => {
    const loadProducts = async () => {
      const fetched = await fetchProducts();
      setProducts(fetched);
      setIsLoading(false);
    };
    // expose loader to be used after variant updates
    (window as any).__loadProducts = loadProducts;
    loadProducts();
    const loadCats = async () => {
      const c = await fetchCategories();
      setCategories(c || []);
    };
    loadCats();
    const loadIngredients = async () => {
      const list = await fetchAdminIngredients();
      setAllIngredients(list || []);
    };
    loadIngredients();
    // load variants for currently editing product when editing changes
  }, []);

  useEffect(() => {
    if (editing && editing.id) {
      (async () => {
        try {
          const fetched = await fetchVariants(editing.id as any);
          const norm = (fetched || []).map((v: any) => ({ Id: v.Id, Size: v.Size || '', Price: v.Price ?? '', Stock: v.Stock ?? '', _dirty: false, _deleted: false, _isNew: false }));
          setVariants(prev => ({ ...prev, [String(editing.id)]: norm }));
        } catch (err) {
          console.error('Load variants for edit failed:', err);
        }
      })();
    }
  }, [editing]);

  // helper to refresh products list from server
  const loadProducts = async () => {
    try {
      const fetched = await fetchProducts();
      setProducts(fetched);
    } catch (err) {
      console.error('Failed to reload products', err);
    }
  };

  const handleDelete = async (id: string | number) => {
    if (!confirm('Xác nhận xóa sản phẩm này?')) return;
    try {
      const res = await deleteProduct(id);
      if (res && res.deleted && res.deleted > 0) {
        setProducts(prev => prev.filter(p => p.id !== id));
      } else {
        // some DB implementations return 1 as number or may return empty object for created
        // try optimistic removal if no explicit rowsAffected
        setProducts(prev => prev.filter(p => p.id !== id));
      }
    } catch (err) {
      alert('Lỗi khi xóa sản phẩm');
    }
  };
  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', shortDescription: '', description: '', price: '', image: '', images: [], categoryId: null, stock: '', isActive: true, isBestSeller: false, ingredientItems: [] });
    // clear selected files/previews
    setFiles([]);
    localPreviews.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
    setLocalPreviews([]);
  };
  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({ name: p.name, shortDescription: (p as any).shortDescription || '', description: p.description, price: p.price, image: p.image, images: (p as any).images || [], categoryId: (p as any).categoryId || null, stock: (p as any).stock ?? '', isActive: (p as any).isActive ?? true, isBestSeller: (p as any).isBestSeller ?? false, ingredientItems: [] });
    // scroll form into view so Save button at top is visible
    setTimeout(() => {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    }, 80);
    // load existing product images into form.images and previews
    (async () => {
      try {
        const imgs = await fetchProductImages(p.id as any);
        const urls = Array.isArray(imgs) ? imgs.map((r: any) => (typeof r === 'string' ? r : r.ImageUrl || r.imageUrl || r.url || r.image || '')).filter(Boolean) : [];
        if (urls.length > 0) {
          setForm((s: any) => ({ ...s, images: urls, image: urls[0] }));
          // keep localPreviews for new uploads only
          setLocalPreviews([]);
        }
      } catch (e) {
        // ignore
      }
    })();
    (async () => {
      try {
        const ingredientRows = await fetchProductIngredients(p.id as any);
        const normalized = (ingredientRows || []).map((it: any) => ({
          ingredientId: Number(it.IngredientId || it.ingredientId || 0),
          quantity: it.Quantity == null ? '' : Number(it.Quantity),
        })).filter((it: any) => Number.isInteger(it.ingredientId) && it.ingredientId > 0);
        setForm((s: any) => ({ ...s, ingredientItems: normalized }));
      } catch (e) {
        // ignore
      }
    })();
  };
  const toggleVariants = async (productId: string | number) => {
    const key = String(productId);
    if (openVariantsFor === key) {
      setOpenVariantsFor(null);
      return;
    }
    try {
      const fetched = await fetchVariants(productId);
      setVariants(prev => ({ ...prev, [key]: fetched }));
      setOpenVariantsFor(key);
    } catch (err) {
      console.error('Load variants failed', err);
      alert('Không thể tải biến thể');
    }
  };

  // Derived list with filters and sorting
  const viewProducts = React.useMemo(() => {
    let list = [...products];

    // search by name
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(p => (p.name || '').toLowerCase().includes(q));
    }

    // filter by category
    if (filters.categoryId !== 'all') {
      const cid = Number(filters.categoryId);
      list = list.filter(p => Number((p as any).categoryId) === cid);
    }

    // price range
    const minP = filters.minPrice === '' ? null : Number(filters.minPrice);
    const maxP = filters.maxPrice === '' ? null : Number(filters.maxPrice);
    if (minP != null && !Number.isNaN(minP)) list = list.filter(p => (p.price ?? 0) >= minP);
    if (maxP != null && !Number.isNaN(maxP)) list = list.filter(p => (p.price ?? 0) <= maxP);

    // sort
    const sortKey = filters.sort;
    list.sort((a, b) => {
      const createdA = (a as any).createdAt ? new Date((a as any).createdAt).getTime() : Number(a.id);
      const createdB = (b as any).createdAt ? new Date((b as any).createdAt).getTime() : Number(b.id);
      const ratingA = (a as any).rating ?? 0;
      const ratingB = (b as any).rating ?? 0;
      switch (sortKey) {
        case 'price-asc':
          return (a.price ?? 0) - (b.price ?? 0);
        case 'price-desc':
          return (b.price ?? 0) - (a.price ?? 0);
        case 'rating-asc':
          return ratingA - ratingB;
        case 'rating-desc':
          return ratingB - ratingA;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'oldest':
          return createdA - createdB;
        case 'newest':
        default:
          return createdB - createdA;
      }
    });

    return list;
  }, [products, filters]);

  const removeExistingImage = (url: string) => {
    setForm((s: any) => {
      const filtered = (s.images || []).filter((u: string) => u !== url);
      const firstImg = filtered.length > 0 ? filtered[0] : '';
      return { ...s, images: filtered, image: firstImg };
    });
  };
  const saveProduct = async (overridePayload?: any) => {
    try {
      const payload: any = overridePayload ?? {
        name: (form.name || '').trim(),
        shortDescription: form.shortDescription,
        description: form.description,
        price: form.price === '' || form.price === null ? null : Number(form.price),
        image: form.image,
        images: Array.isArray(form.images) ? form.images : undefined,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        stock: form.stock === '' || form.stock === null ? null : Number(form.stock),
        isActive: form.isActive,
        isBestSeller: !!form.isBestSeller,
        ingredientItems: (Array.isArray(form.ingredientItems) ? form.ingredientItems : [])
          .map((it: any) => ({
            ingredientId: Number(it.ingredientId),
            quantity: it.quantity === '' || it.quantity == null ? null : Number(it.quantity),
          }))
          .filter((it: any) => Number.isInteger(it.ingredientId) && it.ingredientId > 0),
      };

      if (!payload.name) {
        alert('Vui lòng nhập tên sản phẩm');
        return;
      }

      if (!payload.categoryId) {
        alert('Vui lòng chọn danh mục');
        return;
      }

      if (editing && (editing.id !== undefined)) {
        // send payload keys matching backend expectations
        const res = await updateProduct(editing.id as any, payload);
        // optimistic update
        setProducts(prev => prev.map(p => p.id === editing.id ? { ...p, name: payload.name, description: payload.description, price: payload.price ?? p.price, image: payload.image, category: categories.find(c=>c.Id===payload.categoryId)?.CategoryName || p.category, stock: payload.stock ?? (p as any).stock } : p));
        setProducts(prev => prev.map(p => p.id === editing.id ? { ...p, name: payload.name, shortDescription: payload.shortDescription || p.shortDescription, description: payload.description, price: payload.price ?? p.price, image: payload.image, category: categories.find(c=>c.Id===payload.categoryId)?.CategoryName || p.category, stock: payload.stock ?? (p as any).stock } : p));
        return res;
      } else {
        const created = await createProduct(payload);
        if (created) setProducts(prev => [{ id: created.Id || created.id || Math.random().toString(36).slice(2), name: created.CakeName || payload.name, shortDescription: created.ShortDescription || payload.shortDescription || null, description: created.Description || payload.description, price: created.Price || payload.price || 0, image: created.ImageUrl || payload.image, category: categories.find(c=>c.Id===payload.categoryId)?.CategoryName || '', stock: created.Stock || payload.stock || 0, isBestSeller: created.IsBestSeller != null ? !!created.IsBestSeller : !!payload.isBestSeller }, ...prev]);
        return created;
      }
    } catch (err) {
      alert('Lỗi khi lưu sản phẩm');
    }
  };

  const handleSave = async () => {
    try {
      let productId: any = null;

      // Upload files if present
      if (files && files.length > 0) {
        setUploading(true);
        const urls: string[] = [];
        for (const f of files) {
          try {
            const res = await uploadImage(f);
            if (res && res.url) urls.push(res.url);
          } catch (err) {
            console.error('Upload failed for file', f.name, err);
          }
        }
        setUploading(false);
        if (urls.length === 0) {
          alert('Không thể upload ảnh');
          return;
        }

        const finalImages = [...(form.images || []), ...urls];
        const payload: any = {
          name: (form.name || '').trim(),
          shortDescription: form.shortDescription,
          description: form.description,
          price: form.price === '' || form.price === null ? null : Number(form.price),
          image: finalImages[0] || '',
          images: finalImages,
          categoryId: form.categoryId ? Number(form.categoryId) : null,
          stock: form.stock === '' || form.stock === null ? null : Number(form.stock),
          isActive: form.isActive,
          isBestSeller: !!form.isBestSeller,
          ingredientItems: (Array.isArray(form.ingredientItems) ? form.ingredientItems : [])
            .map((it: any) => ({
              ingredientId: Number(it.ingredientId),
              quantity: it.quantity === '' || it.quantity == null ? null : Number(it.quantity),
            }))
            .filter((it: any) => Number.isInteger(it.ingredientId) && it.ingredientId > 0),
        };

        const saveResult = await saveProduct(payload);
        if (editing && editing.id) productId = editing.id;
        else if (saveResult && (saveResult.Id || saveResult.id)) productId = saveResult.Id || saveResult.id;
      } else {
        const payload: any = {
          name: (form.name || '').trim(),
          shortDescription: form.shortDescription,
          description: form.description,
          price: form.price === '' || form.price === null ? null : Number(form.price),
          image: (form.images && form.images.length > 0) ? form.images[0] : form.image,
          images: form.images,
          categoryId: form.categoryId ? Number(form.categoryId) : null,
          stock: form.stock === '' || form.stock === null ? null : Number(form.stock),
          isActive: form.isActive,
          isBestSeller: !!form.isBestSeller,
          ingredientItems: (Array.isArray(form.ingredientItems) ? form.ingredientItems : [])
            .map((it: any) => ({
              ingredientId: Number(it.ingredientId),
              quantity: it.quantity === '' || it.quantity == null ? null : Number(it.quantity),
            }))
            .filter((it: any) => Number.isInteger(it.ingredientId) && it.ingredientId > 0),
        };

        const saveResult = await saveProduct(payload);
        if (editing && editing.id) productId = editing.id;
        else if (saveResult && (saveResult.Id || saveResult.id)) productId = saveResult.Id || saveResult.id;
      }

      if (productId) {
        const key = String(productId);
        const local = variants[key] || [];
        for (const v of local) {
          try {
            if (v._deleted) {
              if (v.Id) await deleteVariant(v.Id);
              continue;
            }
            const varPayload = { size: v.Size || 'Default', price: v.Price === '' || v.Price === null ? null : Number(v.Price), stock: v.Stock === '' || v.Stock === null ? null : Number(v.Stock) };
            if (v._isNew) {
              await createVariant(productId, varPayload);
            } else if (v._dirty && v.Id) {
              await updateVariant(v.Id, varPayload);
            }
          } catch (err) {
            console.error('Persist variant failed', err, v);
          }
        }

        await loadProducts();
        try {
          const refreshed = await fetchVariants(productId);
          const norm = (refreshed || []).map((v: any) => ({ Id: v.Id, Size: v.Size || '', Price: v.Price ?? '', Stock: v.Stock ?? '', _dirty: false, _deleted: false, _isNew: false }));
          setVariants(prev => ({ ...prev, [String(productId)]: norm }));
        } catch (e) { /* ignore */ }
      }

      // reset form and previews
      setEditing(null);
      setFiles([]);
      localPreviews.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
      setLocalPreviews([]);
      setForm({ name: '', shortDescription: '', description: '', price: '', image: '', images: [], categoryId: null, stock: '', isActive: true, isBestSeller: false, ingredientItems: [] });
    } catch (err) {
      setUploading(false);
      console.error(err);
      alert('Lỗi khi lưu sản phẩm');
    }
  };
  // Local variant operations: users edit variants in the form locally
  const addLocalVariant = (productId: string | number) => {
    const key = String(productId);
    const newVar = { Id: undefined, Size: '', Price: '', Stock: '', _dirty: true, _deleted: false, _isNew: true };
    setVariants(prev => ({ ...prev, [key]: [ ...(prev[key] || []), newVar ] }));
    setVariantForm({ size: '', price: '', stock: '' });
  };

  const markVariantDeleted = (productId: string | number, idx: number) => {
    const key = String(productId);
    setVariants(prev => {
      const list = (prev[key] || []).slice();
      if (list[idx]) list[idx]._deleted = !list[idx]._deleted;
      return { ...prev, [key]: list };
    });
  };

  const updateLocalVariantField = (productId: string | number, idx: number, field: string, value: any) => {
    const key = String(productId);
    setVariants(prev => {
      const list = (prev[key] || []).slice();
      if (!list[idx]) return prev;
      list[idx] = { ...list[idx], [field]: value, _dirty: true };
      return { ...prev, [key]: list };
    });
  };

  const addIngredientRow = () => {
    setForm((s: any) => ({
      ...s,
      ingredientItems: [...(Array.isArray(s.ingredientItems) ? s.ingredientItems : []), { ingredientId: '', quantity: '' }],
    }));
  };

  const updateIngredientRow = (idx: number, field: 'ingredientId' | 'quantity', value: any) => {
    setForm((s: any) => {
      const list = Array.isArray(s.ingredientItems) ? [...s.ingredientItems] : [];
      if (!list[idx]) return s;
      list[idx] = { ...list[idx], [field]: value };
      return { ...s, ingredientItems: list };
    });
  };

  const removeIngredientRow = (idx: number) => {
    setForm((s: any) => {
      const list = Array.isArray(s.ingredientItems) ? s.ingredientItems.filter((_: any, i: number) => i !== idx) : [];
      return { ...s, ingredientItems: list };
    });
  };

  return (
    <>
      <div className="flex min-h-screen bg-background-light dark:bg-background-dark">
      <AdminSidebar active="products" />

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-2xl font-bold">Quản lý Sản phẩm</h1>
            <p className="text-slate-500">Thêm, sửa, xóa và quản lý tồn kho các loại bánh.</p>
          </div>
          <button onClick={openCreate} className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/20 flex items-center gap-2">
            <span className="material-icons">add</span>
            Thêm Sản Phẩm
          </button>
        </header>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/10 p-6 mb-10 shadow-sm">
          <h3 className="text-lg font-bold mb-4">{editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              value={form.name}
              onChange={(e) => setForm((s: any) => ({ ...s, name: e.target.value }))}
              placeholder="Tên sản phẩm"
              className="md:col-span-2 px-3 py-2 rounded-md border"
            />
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm((s: any) => ({ ...s, price: e.target.value === '' ? '' : Number(e.target.value) }))}
              placeholder="Giá"
              className="px-3 py-2 rounded-md border"
            />
            <input
              type="number"
              value={form.stock}
              onChange={(e) => setForm((s: any) => ({ ...s, stock: e.target.value === '' ? '' : Number(e.target.value) }))}
              placeholder="Tồn kho"
              className="px-3 py-2 rounded-md border"
            />
            <select
              value={form.categoryId || ''}
              onChange={(e) => setForm((s: any) => ({ ...s, categoryId: e.target.value ? Number(e.target.value) : null }))}
              className="px-3 py-2 rounded-md border"
            >
              <option value="">Chọn danh mục</option>
              {categories.map((c: any) => (
                <option key={c.Id} value={c.Id}>
                  {c.CategoryName}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isActive || false} onChange={(e) => setForm((s: any) => ({ ...s, isActive: e.target.checked }))} />
                <span className="text-sm">Kích hoạt</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isBestSeller || false} onChange={(e) => setForm((s: any) => ({ ...s, isBestSeller: e.target.checked }))} />
                <span className="text-sm">Bán chạy</span>
              </label>
            </div>
            <input
              value={form.image}
              onChange={(e) => setForm((s: any) => ({ ...s, image: e.target.value }))}
              placeholder="Image URL"
              className="px-3 py-2 rounded-md border"
            />
            <div className="md:col-span-2">
              {/* Existing images with remove action */}
              {form.images && form.images.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm font-medium mb-2">Ảnh hiện có</p>
                  <div className="flex gap-3 flex-wrap">
                    {form.images.map((u: string) => (
                      <div key={u} className="relative w-24 h-24">
                        <img src={fixSrc(u)} alt="existing" className="w-full h-full object-cover rounded border" onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER; }} />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(u)}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center"
                          aria-label="Xóa ảnh"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <label className="block text-sm font-medium mb-1">Hoặc upload ảnh (có thể chọn nhiều)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const list: File[] = e.target.files ? Array.from(e.target.files as FileList) : [];
                  setFiles(list);
                  // generate previews
                  const urls = list.map(f => URL.createObjectURL(f));
                  // revoke old previews
                  localPreviews.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
                  setLocalPreviews(urls);
                }}
                className="w-full"
              />
              {(localPreviews.length > 0 || form.image) ? (
                <div className="mt-3">
                  <p className="text-sm text-slate-500 mb-2">Xem trước ảnh mới:</p>
                  <div className="flex gap-2">
                    {localPreviews.length > 0 ? localPreviews.map((u, idx) => (
                      <div key={u} className="relative">
                        <img src={fixSrc(u)} alt={`preview-${idx}`} className="w-20 h-20 object-cover rounded-md border" onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER; }} />
                        <button
                          type="button"
                          onClick={() => {
                            setLocalPreviews(prev => prev.filter((_, i) => i !== idx));
                            setFiles(prev => prev.filter((_, i) => i !== idx));
                          }}
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center"
                          aria-label="Gỡ ảnh này"
                        >
                          ×
                        </button>
                      </div>
                    )) : (
                      <img src={fixSrc(form.image)} alt="preview" className="w-32 h-32 object-cover rounded-md border" onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER; }} />
                    )}
                  </div>
                </div>
              ) : null}
            </div>
            <textarea
              value={form.shortDescription}
              onChange={(e) => setForm((s: any) => ({ ...s, shortDescription: e.target.value }))}
              placeholder="Mô tả ngắn (hiển thị bên phải)"
              className="px-3 py-2 rounded-md border"
            />
            <textarea
              value={form.description}
              onChange={(e) => setForm((s: any) => ({ ...s, description: e.target.value }))}
              placeholder="Mô tả đầy đủ (hiển thị bên dưới ảnh)"
              className="md:col-span-2 px-3 py-2 rounded-md border"
            />

            <div className="md:col-span-2 border rounded-md p-4 bg-slate-50">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold">Nguyên liệu</h4>
                <button type="button" onClick={addIngredientRow} className="px-3 py-1.5 rounded-md bg-primary text-white text-sm">
                  Thêm nguyên liệu
                </button>
              </div>

              {(form.ingredientItems || []).length === 0 ? (
                <p className="text-sm text-slate-500">Chưa gán nguyên liệu cho sản phẩm này.</p>
              ) : (
                <div className="space-y-2">
                  {(form.ingredientItems || []).map((item: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                      <select
                        value={item.ingredientId ?? ''}
                        onChange={(e) => updateIngredientRow(idx, 'ingredientId', e.target.value ? Number(e.target.value) : '')}
                        className="md:col-span-6 px-3 py-2 rounded-md border"
                      >
                        <option value="">Chọn nguyên liệu</option>
                        {allIngredients.map((ing: any) => (
                          <option key={ing.Id} value={ing.Id}>
                            {ing.IngredientName}{ing.Unit ? ` (${ing.Unit})` : ''}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        step="0.01"
                        value={item.quantity ?? ''}
                        onChange={(e) => updateIngredientRow(idx, 'quantity', e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="Số lượng"
                        className="md:col-span-4 px-3 py-2 rounded-md border"
                      />
                      <button
                        type="button"
                        onClick={() => removeIngredientRow(idx)}
                        className="md:col-span-2 px-3 py-2 rounded-md border text-red-500"
                      >
                        Xóa
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Variants panel shown inside the edit form when editing a product */}
            {editing && editing.id && (
              <div className="md:col-span-2 bg-slate-50 p-4 rounded-md border mt-4">
                <h4 className="font-bold mb-3">Biến thể cho {editing.name}</h4>
                <div className="mb-3">
                  <div className="overflow-x-auto">
                    <div className="flex gap-3 py-2 min-w-full">
                      {(variants[String(editing.id)] || []).map((v, idx) => (
                        <div key={(v && v.Id) ? `v-${v.Id}` : `new-${idx}`} className={`p-3 border rounded-lg flex-shrink-0 w-80 flex flex-col gap-3 ${v._deleted ? 'opacity-40 line-through' : ''}`}>
                          {v._deleted ? (
                        <div className="flex items-center justify-between">
                          <div className="text-slate-500">Biến thể đánh dấu để xóa: {v.Size || '(không tên)'}</div>
                          <button onClick={() => markVariantDeleted(editing.id as any, idx)} className="px-3 py-1 rounded border">Hoàn tác</button>
                        </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2">
                                <input placeholder="Kích cỡ" value={v.Size ?? ''} onChange={e=>updateLocalVariantField(editing.id as any, idx, 'Size', e.target.value)} className="flex-1 min-w-0 px-3 py-2 rounded border" />
                                <input placeholder="Giá" type="number" value={v.Price === undefined || v.Price === null ? '' : v.Price} onChange={e=>updateLocalVariantField(editing.id as any, idx, 'Price', e.target.value === '' ? '' : Number(e.target.value))} className="w-28 min-w-0 px-3 py-2 rounded border" />
                                <input placeholder="Tồn kho" type="number" value={v.Stock === undefined || v.Stock === null ? '' : v.Stock} onChange={e=>updateLocalVariantField(editing.id as any, idx, 'Stock', e.target.value === '' ? '' : Number(e.target.value))} className="w-28 min-w-0 px-3 py-2 rounded border" />
                              </div>
                              <div className="flex justify-end">
                                <button onClick={() => markVariantDeleted(editing.id as any, idx)} className="px-3 py-1 rounded bg-red-500 text-white">Xóa</button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button onClick={() => addLocalVariant(editing.id as any)} className="px-4 py-2 rounded bg-primary text-white">Thêm biến thể</button>
                </div>
              </div>
            )}
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={openCreate}
              className="px-4 py-2 rounded-lg border"
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              disabled={uploading}
              className="px-4 py-2 rounded-lg bg-primary text-white"
            >
              {uploading ? 'Đang upload...' : 'Lưu'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          {[
            { label: 'Tổng Sản Phẩm', val: products.length, icon: 'inventory' },
            { label: 'Hết Hàng', val: products.filter(p => !p.stock || p.stock === 0).length, icon: 'warning', color: 'text-red-500' },
            { label: 'Danh Mục', val: new Set(products.map(p => p.category)).size, icon: 'category' },
            { label: 'Đánh Giá TB', val: products.length > 0 ? (products.reduce((acc, curr) => acc + (curr.rating || 5), 0) / products.length).toFixed(1) : 0, icon: 'star', color: 'text-amber-500' }
          ].map(stat => (
            <div key={stat.label} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 soft-shadow">
              <span className={`material-icons ${stat.color || 'text-primary'}`}>{stat.icon}</span>
              <p className="text-sm font-medium text-slate-500 mt-2">{stat.label}</p>
              <h3 className="text-2xl font-bold">{stat.val}</h3>
            </div>
          ))}
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-primary/10">
            <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 font-bold text-sm">Đang tải danh sách sản phẩm...</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/10 overflow-hidden shadow-sm">
            <div className="p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-primary/10">
              <div className="flex flex-wrap gap-3 items-center">
                <input
                  value={filters.search}
                  onChange={(e) => setFilters(s => ({ ...s, search: e.target.value }))}
                  placeholder="Tìm theo tên"
                  className="px-3 py-2 rounded-md border text-sm"
                />
                <select
                  value={filters.categoryId}
                  onChange={(e) => setFilters(s => ({ ...s, categoryId: e.target.value }))}
                  className="px-3 py-2 rounded-md border text-sm"
                >
                  <option value="all">Tất cả danh mục</option>
                  {categories.map(c => (
                    <option key={c.Id} value={c.Id}>{c.CategoryName}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => setFilters(s => ({ ...s, minPrice: e.target.value }))}
                  placeholder="Giá từ"
                  className="w-28 px-3 py-2 rounded-md border text-sm"
                />
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters(s => ({ ...s, maxPrice: e.target.value }))}
                  placeholder="Đến"
                  className="w-28 px-3 py-2 rounded-md border text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters(s => ({ ...s, sort: e.target.value }))}
                  className="px-3 py-2 rounded-md border text-sm"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="oldest">Cũ nhất</option>
                  <option value="price-asc">Giá tăng dần</option>
                  <option value="price-desc">Giá giảm dần</option>
                  <option value="rating-desc">Đánh giá cao nhất</option>
                  <option value="rating-asc">Đánh giá thấp nhất</option>
                  <option value="name-asc">Tên A-Z</option>
                  <option value="name-desc">Tên Z-A</option>
                </select>
                <button
                  onClick={() => setFilters({ search: '', categoryId: 'all', minPrice: '', maxPrice: '', sort: 'newest', rating: '' })}
                  className="text-sm px-3 py-2 rounded-md border"
                >
                  Xóa lọc
                </button>
              </div>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4">Sản Phẩm</th>
                  <th className="px-6 py-4">Phân Loại</th>
                  <th className="px-6 py-4">Giá Bán</th>
                  <th className="px-6 py-4">Tồn Kho</th>
                  <th className="px-6 py-4">Trạng Thái</th>
                  <th className="px-6 py-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {viewProducts.map(product => (
                  <React.Fragment key={product.id}>
                  <tr className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <img src={fixSrc(product.image)} className="w-10 h-10 rounded-lg object-cover" onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER; }} />
                        <div>
                          <p className="font-bold text-sm">{product.name}</p>
                          <p className="text-[10px] uppercase text-slate-400">ID: #{product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm">{product.category}</td>
                    <td className="px-6 py-5 font-bold text-primary">{product.price.toLocaleString('vi-VN')}₫</td>
                    <td className="px-6 py-5 text-sm">{product.stock || 0} chiếc</td>
                    <td className="px-6 py-5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${(product.stock || 0) > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                        }`}>
                        {(product.stock || 0) > 0 ? 'Còn hàng' : 'Hết hàng'}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(product)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-primary hover:bg-primary/10 transition-all">
                          <span className="material-icons text-sm">edit</span>
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all">
                          <span className="material-icons text-sm">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      </div>
    </>
  );
};

export default AdminProducts;
