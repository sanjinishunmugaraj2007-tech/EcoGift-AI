import { useEffect, useState } from 'react';
import { Edit2, Plus, Search, Trash2, Upload } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import AdminDashboardShell from './AdminDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import SustainabilityBadge from '../../components/common/SustainabilityBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { formatINR, resolveAssetUrl } from '../../utils/formatters';

const INITIAL_FORM = {
  productId: '',
  name: '',
  description: '',
  category: '',
  price: '',
  image: '',
  material: '',
  sustainabilityScore: 85,
  sustainabilityDetails: '',
  stock: 100,
  customizationAvailable: true,
  isActive: true,
  occasions: 'Employee Welcome Kit, Corporate Events',
};

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const toast = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        includeInactive: 'true',
        limit: '100',
        sort: 'newest',
      });
      if (search.trim()) params.set('search', search.trim());
      if (categoryFilter) params.set('category', categoryFilter);
      if (statusFilter) params.set('status', statusFilter);

      const [prodRes, catRes] = await Promise.all([
        api.get(`/products?${params.toString()}`),
        api.get('/categories?includeInactive=true'),
      ]);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, categoryFilter, statusFilter]);

  const openCreateModal = () => {
    setEditing(null);
    setImageFile(null);
    setForm({
      ...INITIAL_FORM,
      category: categories[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditing(product);
    setImageFile(null);
    setForm({
      productId: product.productId,
      name: product.name,
      description: product.description,
      category: product.category?._id || product.category || '',
      price: product.price,
      image: product.image,
      material: product.material,
      sustainabilityScore: product.sustainabilityScore,
      sustainabilityDetails: product.sustainabilityDetails || '',
      stock: product.stock,
      customizationAvailable: Boolean(product.customizationAvailable),
      isActive: Boolean(product.isActive),
      occasions: (product.occasions || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (Number(form.price) <= 0) {
      toast.error('Price must be greater than zero.');
      return;
    }
    if (Number(form.stock) < 0) {
      toast.error('Stock cannot be negative.');
      return;
    }
    if (!imageFile && !form.image.trim()) {
      toast.error('Please upload a product image or provide an image URL.');
      return;
    }

    setSaving(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        payload.append(k, String(v));
      });
      if (imageFile) {
        payload.append('image', imageFile);
      }

      if (editing) {
        const { data } = await api.put(`/products/${editing._id}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message);
      } else {
        const { data } = await api.post('/products', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (product) => {
    try {
      await api.put(`/products/${product._id}`, { isActive: !product.isActive });
      toast.success(
        `Product "${product.name}" ${product.isActive ? 'disabled' : 'enabled'}.`
      );
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const { data } = await api.delete(`/products/${deleteTarget._id}`);
      toast.success(data.message);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <AdminDashboardShell
      title="Product Management"
      subtitle="Add, edit, price, and manage active sustainable products"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-cream-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
            <div className="relative">
              <Search className="h-4 w-4 text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by ID, name, material..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white"
            >
              <option value="">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading product catalogue..." />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products found"
            description="Adjust your filters or add a new sustainable product."
          />
        ) : (
          <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[880px]">
                <thead>
                  <tr className="bg-cream-50 border-b border-cream-200 text-xs font-semibold text-charcoal-500">
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Eco Score</th>
                    <th className="py-3.5 px-4">Stock</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-sm">
                  {products.map((p) => (
                    <tr key={p._id} className="hover:bg-cream-50/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveAssetUrl(p.image)}
                            alt={p.name}
                            className="h-11 w-11 rounded-xl object-cover bg-sage-50 border border-cream-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-charcoal-900 truncate max-w-[230px]">
                              {p.name}
                            </p>
                            <p className="text-xs text-charcoal-500">
                              {p.productId} • {p.material}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-charcoal-700">{p.category?.name || '—'}</td>
                      <td className="py-3 px-4 font-semibold text-charcoal-900">
                        {formatINR(p.price)}
                      </td>
                      <td className="py-3 px-4">
                        <SustainabilityBadge score={p.sustainabilityScore} />
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold ${
                            p.stock === 0
                              ? 'text-red-600'
                              : p.stock <= 20
                                ? 'text-gold-600'
                                : 'text-charcoal-800'
                          }`}
                        >
                          {p.stock} units
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(p)}
                          title="Click to toggle active/inactive status"
                        >
                          <StatusBadge status={p.isActive ? 'active' : 'disabled'} />
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="p-2 rounded-lg border border-cream-200 text-charcoal-700 hover:bg-cream-50"
                            title="Edit Product"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                            title="Delete / Archive Product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Sustainable Product'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Product ID *
              </label>
              <input
                type="text"
                required
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: e.target.value.toUpperCase() })}
                placeholder="ECO-801"
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Category *
              </label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-700 mb-1">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-700 mb-1">
              Description *
            </label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Price (₹) *
              </label>
              <input
                type="number"
                min={1}
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Stock Quantity *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Sustainability Score (0–100) *
              </label>
              <input
                type="number"
                min={0}
                max={100}
                required
                value={form.sustainabilityScore}
                onChange={(e) => setForm({ ...form, sustainabilityScore: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Material *
              </label>
              <input
                type="text"
                required
                value={form.material}
                onChange={(e) => setForm({ ...form, material: e.target.value })}
                placeholder="Moso Bamboo & Recycled Steel"
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Occasion Tags (comma-separated)
              </label>
              <input
                type="text"
                value={form.occasions}
                onChange={(e) => setForm({ ...form, occasions: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-700 mb-1">
              Sustainability Information
            </label>
            <input
              type="text"
              value={form.sustainabilityDetails}
              onChange={(e) => setForm({ ...form, sustainabilityDetails: e.target.value })}
              placeholder="Plastic-free, biodegradable packaging, locally sourced..."
              className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-charcoal-700">
              Product Image * (Upload file or paste URL)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-cream-200 bg-cream-50 hover:bg-sage-50 text-xs font-semibold text-forest-800 cursor-pointer shrink-0">
                <Upload className="h-4 w-4" />
                <span>{imageFile ? imageFile.name : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/uploads/seed/eco-101.svg or https://..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm text-charcoal-700">
              <input
                type="checkbox"
                checked={form.customizationAvailable}
                onChange={(e) => setForm({ ...form, customizationAvailable: e.target.checked })}
              />
              <span>Customization / Branding Available</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-charcoal-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              <span>Active in Customer Catalogue</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-cream-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-cream-200 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? If it appears in historical orders or quotations, it will be safely deactivated to preserve order history.`}
        confirmLabel="Confirm Delete"
      />
    </AdminDashboardShell>
  );
};

export default AdminProductsPage;
