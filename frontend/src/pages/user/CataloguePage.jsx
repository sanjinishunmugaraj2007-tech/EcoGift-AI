import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Gift, RotateCcw } from 'lucide-react';
import api from '../../api/client';
import { useHamper } from '../../context/HamperContext';
import { useToast } from '../../context/ToastContext';
import UserDashboardShell from './UserDashboardShell';
import ProductCard from '../../components/products/ProductCard';
import ProductDetailModal from '../../components/products/ProductDetailModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const CataloguePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minScore, setMinScore] = useState('');
  const [sort, setSort] = useState('popularity');
  const [page, setPage] = useState(1);

  const { addProduct, totalItemUnitsPerHamper } = useHamper();
  const toast = useToast();

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const loadCatalogue = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '12',
          inStockOnly: 'true',
          sort,
        });
        if (search.trim()) params.set('search', search.trim());
        if (category) params.set('category', category);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (minScore) params.set('minScore', minScore);

        const { data } = await api.get(`/products?${params.toString()}`);
        setProducts(data.data || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadCatalogue();
  }, [page, search, category, maxPrice, minScore, sort]);

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    api.post(`/users/recently-viewed/${product._id}`).catch(() => {});
  };

  const handleAddToHamper = (product) => {
    addProduct(product, 1);
    toast.success(`Added "${product.name}" to your hamper.`);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setMaxPrice('');
    setMinScore('');
    setSort('popularity');
    setPage(1);
  };

  return (
    <UserDashboardShell
      title="Product Catalogue"
      subtitle="Discover active, in-stock sustainable gifts for your corporate hampers"
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-cream-200 p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 flex-1">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="h-4 w-4 text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search gifts..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-cream-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/30"
              />
            </div>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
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
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white"
            >
              <option value="">Any Budget</option>
              <option value="350">Under ₹350</option>
              <option value="600">Under ₹600</option>
              <option value="1000">Under ₹1,000</option>
              <option value="2000">Under ₹2,000</option>
            </select>

            <select
              value={minScore}
              onChange={(e) => {
                setMinScore(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white"
            >
              <option value="">All Eco Scores</option>
              <option value="85">85+ Eco Score</option>
              <option value="90">90+ Eco Score</option>
              <option value="95">95+ Eco Score</option>
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="score_desc">Highest Eco Score</option>
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={resetFilters}
              className="p-2 rounded-xl border border-cream-200 text-charcoal-600 hover:bg-cream-50"
              title="Reset filters"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <Link
              to="/dashboard/hamper-builder"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold"
            >
              <Gift className="h-4 w-4" />
              <span>Hamper ({totalItemUnitsPerHamper})</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Fetching active sustainable catalogue..." />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products match your criteria"
            description="Adjust your filters or reset to browse our full sustainable collection."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onViewDetails={handleViewDetails}
                  onAddToHamper={handleAddToHamper}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-2 rounded-xl border border-cream-200 bg-white text-sm font-medium disabled:opacity-45"
                >
                  Previous
                </button>
                <span className="text-sm text-charcoal-700 px-3">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-2 rounded-xl border border-cream-200 bg-white text-sm font-medium disabled:opacity-45"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <ProductDetailModal
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        onAddToHamper={handleAddToHamper}
      />
    </UserDashboardShell>
  );
};

export default CataloguePage;
