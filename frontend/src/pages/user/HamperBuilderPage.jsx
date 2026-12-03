import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Gift,
  Minus,
  Plus,
  Save,
  Search,
  Trash2,
  Truck,
  Upload,
  FolderOpen,
} from 'lucide-react';
import api from '../../api/client';
import { useHamper } from '../../context/HamperContext';
import { useToast } from '../../context/ToastContext';
import UserDashboardShell from './UserDashboardShell';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, formatINR, resolveAssetUrl } from '../../utils/formatters';

const OCCASIONS = [
  'Employee Welcome Kit',
  'Employee Appreciation',
  'Festivals',
  'Corporate Events',
  'Client Gifting',
  'Annual Celebrations',
  'Other',
];

const HamperBuilderPage = () => {
  const {
    draft,
    addProduct,
    updateItemQuantity,
    removeItem,
    updateMeta,
    updatePersonalization,
    loadSavedHamper,
    resetHamper,
  } = useHamper();

  const [catalog, setCatalog] = useState([]);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [savedHampers, setSavedHampers] = useState([]);
  const [pricing, setPricing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const toast = useToast();
  const navigate = useNavigate();

  const fetchSavedHampers = async () => {
    try {
      const { data } = await api.get('/hampers');
      setSavedHampers(data.data || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    api
      .get('/products?limit=48&inStockOnly=true&sort=popularity')
      .then((res) => setCatalog(res.data.data || []))
      .catch(() => {});
    fetchSavedHampers();
  }, []);

  // Backend-authoritative live pricing preview
  useEffect(() => {
    if (draft.items.length === 0) {
      setPricing(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.post('/hampers/preview-pricing', {
          items: draft.items.map((i) => ({
            productId: i.product._id,
            quantity: i.quantity,
          })),
          hamperCount: Number(draft.hamperCount) || 1,
          personalization: draft.personalization,
          includeEcoPackaging: draft.includeEcoPackaging,
        });
        setPricing(data.data);
      } catch {
        // Ignore transient typing states
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [
    draft.items,
    draft.hamperCount,
    draft.personalization,
    draft.includeEcoPackaging,
  ]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('logo', file);
    setUploadingLogo(true);
    try {
      const { data } = await api.post('/hampers/upload-logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updatePersonalization({ logoUrl: data.logoUrl, includeBranding: true });
      toast.success('Company logo uploaded.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const persistHamperToBackend = async () => {
    if (draft.items.length === 0) {
      throw new Error('Please add at least one product to your hamper first.');
    }
    const { data } = await api.post('/hampers', {
      hamperId: draft.hamperId || undefined,
      name: draft.name,
      occasion: draft.occasion,
      hamperCount: Number(draft.hamperCount) || 1,
      budget: Number(draft.budget) || 0,
      includeEcoPackaging: draft.includeEcoPackaging,
      personalization: draft.personalization,
      items: draft.items.map((i) => ({
        productId: i.product._id,
        quantity: i.quantity,
      })),
    });
    loadSavedHamper(data.data);
    fetchSavedHampers();
    return data.data;
  };

  const handleSaveHamper = async () => {
    setSaving(true);
    try {
      await persistHamperToBackend();
      toast.success('Hamper saved to your account.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateQuotation = async () => {
    setQuoting(true);
    try {
      const saved = await persistHamperToBackend();
      const { data } = await api.post('/quotations', {
        hamperId: saved._id,
        recipientCount: Number(draft.hamperCount) || 1,
      });
      toast.success(`Quotation ${data.data.quotationNumber} generated!`);
      navigate('/dashboard/quotations');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setQuoting(false);
    }
  };

  const handleProceedToOrder = async () => {
    setSaving(true);
    try {
      const saved = await persistHamperToBackend();
      navigate(`/dashboard/orders?hamperId=${saved._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSaved = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/hampers/${deleteTarget._id}`);
      if (draft.hamperId === deleteTarget._id) {
        resetHamper();
      }
      toast.success('Saved hamper removed.');
      fetchSavedHampers();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  const filteredCatalog = catalog.filter((p) => {
    if (!catalogSearch.trim()) return true;
    const q = catalogSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.material.toLowerCase().includes(q) ||
      (p.category?.name || '').toLowerCase().includes(q)
    );
  });

  const avgEcoScore =
    draft.items.length > 0
      ? Math.round(
          draft.items.reduce((sum, i) => sum + (i.product.sustainabilityScore || 85), 0) /
            draft.items.length
        )
      : 0;

  return (
    <UserDashboardShell
      title="Custom Hamper Builder"
      subtitle="Curate items, add branding, preview live pricing, and generate quotations"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Hamper Editor & Product Picker */}
        <div className="lg:col-span-7 space-y-6">
          {/* Hamper Configuration */}
          <section className="bg-white rounded-2xl border border-cream-200 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-charcoal-900">1. Hamper Details</h2>
              <button
                type="button"
                onClick={resetHamper}
                className="text-xs font-semibold text-charcoal-500 hover:text-red-600"
              >
                Start Fresh Draft
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Hamper Title
                </label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => updateMeta({ name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-cream-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Occasion
                </label>
                <select
                  value={draft.occasion}
                  onChange={(e) => updateMeta({ occasion: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white"
                >
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Number of Hampers
                </label>
                <input
                  type="number"
                  min={1}
                  max={50000}
                  value={draft.hamperCount}
                  onChange={(e) =>
                    updateMeta({ hamperCount: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-cream-200 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Selected Products */}
          <section className="bg-white rounded-2xl border border-cream-200 p-5 space-y-4">
            <h2 className="text-base font-semibold text-charcoal-900">
              2. Selected Products ({draft.items.length})
            </h2>

            {draft.items.length === 0 ? (
              <EmptyState
                icon={Gift}
                title="Your hamper is empty"
                description="Add sustainable gifts from the quick picker below or from the Product Catalogue."
              />
            ) : (
              <div className="space-y-3">
                {draft.items.map(({ product, quantity }) => {
                  const totalNeeded = quantity * (Number(draft.hamperCount) || 1);
                  const overStock = totalNeeded > product.stock;

                  return (
                    <div
                      key={product._id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border ${
                        overStock
                          ? 'border-red-300 bg-red-50/50'
                          : 'border-cream-200 bg-cream-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={resolveAssetUrl(product.image)}
                          alt={product.name}
                          className="h-14 w-14 rounded-xl object-cover border border-cream-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-charcoal-900 truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-charcoal-500">
                            {formatINR(product.price)} / unit • Stock: {product.stock}
                          </p>
                          {overStock && (
                            <p className="text-xs text-red-700 font-medium mt-0.5">
                              Requires {totalNeeded} units ({product.stock} available)
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="inline-flex items-center rounded-lg border border-cream-200 bg-white">
                          <button
                            type="button"
                            onClick={() => updateItemQuantity(product._id, quantity - 1)}
                            className="p-1.5 text-charcoal-700 hover:bg-cream-50"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-3 text-sm font-semibold">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateItemQuantity(product._id, quantity + 1)}
                            className="p-1.5 text-charcoal-700 hover:bg-cream-50"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-forest-900 w-20 text-right">
                          {formatINR(product.price * quantity)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeItem(product._id)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Personalization & Branding */}
          <section className="bg-white rounded-2xl border border-cream-200 p-5 space-y-4">
            <h2 className="text-base font-semibold text-charcoal-900">
              3. Personalization & Corporate Branding
            </h2>

            <div className="space-y-3">
              <label className="flex items-center gap-2.5 text-sm text-charcoal-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.includeEcoPackaging}
                  onChange={(e) => updateMeta({ includeEcoPackaging: e.target.checked })}
                  className="rounded border-cream-200 text-forest-800"
                />
                <span>
                  Include plastic-free kraft gift box & shredded paper fill (₹60 / hamper)
                </span>
              </label>

              <label className="flex items-center gap-2.5 text-sm text-charcoal-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.personalization.includeMessageCard}
                  onChange={(e) =>
                    updatePersonalization({ includeMessageCard: e.target.checked })
                  }
                  className="rounded border-cream-200 text-forest-800"
                />
                <span>Include printed seed-paper greeting message card (₹25 / hamper)</span>
              </label>

              {draft.personalization.includeMessageCard && (
                <textarea
                  rows={2}
                  value={draft.personalization.message}
                  onChange={(e) => updatePersonalization({ message: e.target.value })}
                  placeholder="Write your personalized corporate greeting message..."
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
              )}

              <label className="flex items-center gap-2.5 text-sm text-charcoal-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.personalization.includeBranding}
                  onChange={(e) =>
                    updatePersonalization({ includeBranding: e.target.checked })
                  }
                  className="rounded border-cream-200 text-forest-800"
                />
                <span>Add custom company logo engraving / sleeve branding (₹45 / hamper)</span>
              </label>

              {draft.personalization.includeBranding && (
                <div className="space-y-3 pl-6 border-l-2 border-sage-200">
                  <textarea
                    rows={2}
                    value={draft.personalization.brandingNotes}
                    onChange={(e) => updatePersonalization({ brandingNotes: e.target.value })}
                    placeholder="Specify logo placement, color theme, or engraving instructions..."
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-cream-200 bg-cream-50 hover:bg-sage-50 text-xs font-semibold text-forest-800 cursor-pointer">
                      <Upload className="h-4 w-4" />
                      <span>{uploadingLogo ? 'Uploading...' : 'Upload Company Logo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                    {draft.personalization.logoUrl && (
                      <div className="flex items-center gap-2">
                        <img
                          src={resolveAssetUrl(draft.personalization.logoUrl)}
                          alt="Uploaded company logo"
                          className="h-9 w-9 rounded-lg object-contain border border-cream-200 bg-white p-0.5"
                        />
                        <span className="text-xs text-forest-700 font-medium">Logo attached</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Quick Add Products */}
          <section className="bg-white rounded-2xl border border-cream-200 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-charcoal-900">
                4. Quick Add Sustainable Products
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="h-4 w-4 text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search catalogue..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-cream-200 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              {filteredCatalog.slice(0, 16).map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border border-cream-200 hover:bg-cream-50"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={resolveAssetUrl(p.image)}
                      alt={p.name}
                      className="h-11 w-11 rounded-lg object-cover bg-sage-50 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-charcoal-900 truncate">{p.name}</p>
                      <p className="text-[11px] text-charcoal-500">
                        {formatINR(p.price)} • Eco {p.sustainabilityScore}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addProduct(p, 1);
                      toast.success(`Added "${p.name}".`);
                    }}
                    className="p-1.5 rounded-lg bg-sage-50 hover:bg-forest-800 text-forest-800 hover:text-cream-50 transition-colors shrink-0"
                    aria-label={`Add ${p.name}`}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Hamper Preview & Live Price Summary + Saved Hampers */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white rounded-2xl border border-cream-200 p-6 shadow-xs space-y-5 lg:sticky lg:top-20">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-cream-100">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                  Live Hamper Preview
                </p>
                <h3 className="text-lg font-bold text-charcoal-900 mt-0.5">{draft.name}</h3>
                <p className="text-xs text-charcoal-500">
                  {draft.occasion} • {draft.hamperCount} hampers
                </p>
              </div>
              {avgEcoScore > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-forest-800 text-cream-50 text-xs font-semibold shrink-0">
                  Avg Eco {avgEcoScore}/100
                </span>
              )}
            </div>

            {/* Visual Hamper Box Preview */}
            <div className="rounded-2xl bg-gradient-to-br from-sage-50 to-cream-100 border border-cream-200 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-forest-900">
                <span>Inside Each Hamper</span>
                {draft.personalization.logoUrl && (
                  <img
                    src={resolveAssetUrl(draft.personalization.logoUrl)}
                    alt="Brand logo"
                    className="h-7 w-7 rounded object-contain bg-white p-0.5 border border-cream-200"
                  />
                )}
              </div>

              {draft.items.length === 0 ? (
                <p className="text-xs text-charcoal-500 py-3">
                  Select products to preview your corporate gift hamper.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {draft.items.map(({ product, quantity }) => (
                    <div
                      key={product._id}
                      className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-cream-200 text-xs"
                    >
                      <img
                        src={resolveAssetUrl(product.image)}
                        alt={product.name}
                        className="h-6 w-6 rounded object-cover"
                      />
                      <span className="font-medium text-charcoal-900 truncate max-w-[130px]">
                        {quantity}× {product.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {draft.personalization.includeMessageCard && draft.personalization.message && (
                <div className="p-2.5 rounded-xl bg-white/90 border border-gold-500/30 text-[11px] italic text-charcoal-700">
                  “{draft.personalization.message}”
                </div>
              )}
            </div>

            {/* Pricing Breakdown */}
            {pricing ? (
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-charcoal-600">
                  <span>Per-Hamper Product Cost</span>
                  <span className="font-medium">{formatINR(pricing.unitProductSubtotal)}</span>
                </div>
                <div className="flex justify-between text-charcoal-600">
                  <span>
                    Products Subtotal ({pricing.hamperCount} hampers)
                  </span>
                  <span className="font-semibold text-charcoal-900">
                    {formatINR(pricing.subtotal)}
                  </span>
                </div>
                {pricing.personalizationCharge > 0 && (
                  <div className="flex justify-between text-charcoal-600">
                    <span>Personalization & Branding</span>
                    <span>{formatINR(pricing.personalizationCharge)}</span>
                  </div>
                )}
                {pricing.packagingCharge > 0 && (
                  <div className="flex justify-between text-charcoal-600">
                    <span>Eco-Certified Kraft Packaging</span>
                    <span>{formatINR(pricing.packagingCharge)}</span>
                  </div>
                )}
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-forest-700 font-medium">
                    <span>Volume Discount ({Math.round(pricing.discountRate * 100)}%)</span>
                    <span>- {formatINR(pricing.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-charcoal-600">
                  <span>Applicable GST (18%)</span>
                  <span>{formatINR(pricing.tax)}</span>
                </div>
                <div className="pt-3 border-t border-cream-200 flex justify-between items-baseline">
                  <span className="text-base font-bold text-charcoal-900">Final Total</span>
                  <span className="text-xl font-bold text-forest-900">
                    {formatINR(pricing.total)}
                  </span>
                </div>
                <p className="text-[11px] text-charcoal-500">
                  Volume discounts: 5% off on 50+ hampers, 10% off on 200+ hampers.
                </p>
              </div>
            ) : (
              <p className="text-xs text-charcoal-500">
                Add at least one item to calculate live bulk pricing and taxes.
              </p>
            )}

            {/* Actions */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                disabled={saving || quoting || draft.items.length === 0}
                onClick={handleSaveHamper}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-forest-800/30 text-forest-800 hover:bg-sage-50 text-sm font-semibold disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Hamper Draft'}</span>
              </button>

              <button
                type="button"
                disabled={saving || quoting || draft.items.length === 0}
                onClick={handleGenerateQuotation}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold disabled:opacity-50"
              >
                <FileText className="h-4 w-4" />
                <span>{quoting ? 'Generating PDF...' : 'Generate Official Quotation'}</span>
              </button>

              <button
                type="button"
                disabled={saving || quoting || draft.items.length === 0}
                onClick={handleProceedToOrder}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-white text-sm font-semibold disabled:opacity-50"
              >
                <Truck className="h-4 w-4" />
                <span>Proceed to Place Bulk Order</span>
              </button>
            </div>
          </section>

          {/* Saved Hampers */}
          <section className="bg-white rounded-2xl border border-cream-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-charcoal-900">
              <FolderOpen className="h-4 w-4 text-forest-700" />
              <span>Saved Hampers ({savedHampers.length})</span>
            </div>

            {savedHampers.length === 0 ? (
              <p className="text-xs text-charcoal-500">No saved hampers yet.</p>
            ) : (
              <div className="space-y-2.5">
                {savedHampers.map((h) => (
                  <div
                    key={h._id}
                    className="p-3 rounded-xl border border-cream-200 bg-cream-50/50 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold text-charcoal-900 truncate">{h.name}</p>
                        <StatusBadge status={h.status} />
                      </div>
                      <p className="text-[11px] text-charcoal-500 mt-0.5">
                        {h.hamperCount} hampers • {formatINR(h.totalPrice)} •{' '}
                        {formatDate(h.updatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          loadSavedHamper(h);
                          toast.info(`Loaded "${h.name}" into builder.`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-cream-200 text-xs font-semibold text-forest-800 hover:bg-sage-50"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(h)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        aria-label="Delete saved hamper"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteSaved}
        title="Delete Saved Hamper"
        message={`Are you sure you want to remove "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
      />
    </UserDashboardShell>
  );
};

export default HamperBuilderPage;
