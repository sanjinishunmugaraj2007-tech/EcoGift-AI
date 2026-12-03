import { useEffect, useState } from 'react';
import { Check, Search } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import AdminDashboardShell from './AdminDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { resolveAssetUrl } from '../../utils/formatters';

const AdminInventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stockFilter, setStockFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [stockDrafts, setStockDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  const toast = useToast();

  const loadInventory = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        includeInactive: 'true',
        limit: '100',
        sort: 'newest',
      });
      if (stockFilter !== 'all') params.set('stockStatus', stockFilter);
      if (search.trim()) params.set('search', search.trim());

      const { data } = await api.get(`/products?${params.toString()}`);
      const list = data.data || [];
      setProducts(list);
      const map = {};
      list.forEach((p) => {
        map[p._id] = p.stock;
      });
      setStockDrafts(map);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, [stockFilter, search]);

  const handleSaveStock = async (product) => {
    const nextStock = Number(stockDrafts[product._id]);
    if (Number.isNaN(nextStock) || nextStock < 0) {
      toast.error('Stock quantity must be zero or greater.');
      return;
    }
    setSavingId(product._id);
    try {
      await api.patch(`/products/${product._id}/stock`, { stock: nextStock });
      toast.success(`Updated stock for "${product.name}" to ${nextStock} units.`);
      loadInventory();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AdminDashboardShell
      title="Inventory Management"
      subtitle="Monitor available stock, resolve low-stock alerts, and update unit counts"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-cream-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {[
              { id: 'all', label: 'All Stock' },
              { id: 'low', label: 'Low Stock (≤ 20)' },
              { id: 'out', label: 'Out of Stock (0)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStockFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  stockFilter === tab.id
                    ? 'bg-forest-800 text-cream-50'
                    : 'bg-cream-50 text-charcoal-700 hover:bg-sage-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU or product..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-cream-200 text-sm"
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading inventory..." />
        ) : products.length === 0 ? (
          <EmptyState
            title="No inventory items in this view"
            description="No products match the selected stock filter."
          />
        ) : (
          <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="bg-cream-50 border-b border-cream-200 text-xs font-semibold text-charcoal-500">
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Health</th>
                    <th className="py-3.5 px-4">Update Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-sm">
                  {products.map((p) => {
                    const health =
                      p.stock === 0
                        ? { label: 'Out of Stock', cls: 'bg-red-50 text-red-700' }
                        : p.stock <= 20
                          ? { label: 'Low Stock', cls: 'bg-gold-100 text-gold-600' }
                          : { label: 'Healthy', cls: 'bg-sage-50 text-forest-800' };

                    return (
                      <tr key={p._id} className="hover:bg-cream-50/50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={resolveAssetUrl(p.image)}
                              alt={p.name}
                              className="h-10 w-10 rounded-lg object-cover bg-sage-50 shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-charcoal-900">{p.name}</p>
                              <p className="text-xs text-charcoal-500">{p.productId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-charcoal-700">{p.category?.name || '—'}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${health.cls}`}
                          >
                            {health.label}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              value={stockDrafts[p._id] ?? p.stock}
                              onChange={(e) =>
                                setStockDrafts({ ...stockDrafts, [p._id]: e.target.value })
                              }
                              className="w-24 px-3 py-1.5 rounded-lg border border-cream-200 text-sm"
                            />
                            <button
                              type="button"
                              disabled={savingId === p._id}
                              onClick={() => handleSaveStock(p)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-semibold disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>{savingId === p._id ? 'Saving...' : 'Update'}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminDashboardShell>
  );
};

export default AdminInventoryPage;
