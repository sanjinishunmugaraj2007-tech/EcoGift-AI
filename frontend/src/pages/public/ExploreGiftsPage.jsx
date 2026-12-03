import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useHamper } from '../../context/HamperContext';
import { useToast } from '../../context/ToastContext';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import ProductCard from '../../components/products/ProductCard';
import ProductDetailModal from '../../components/products/ProductDetailModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const ExploreGiftsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minScore, setMinScore] = useState(searchParams.get('minScore') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popularity');
  const [page, setPage] = useState(1);

  const { isAuthenticated, isCustomer } = useAuth();
  const { addProduct } = useHamper();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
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
    fetchProducts();
  }, [page, search, category, maxPrice, minScore, sort]);

  const handleReset = () => {
    setSearch('');
    setCategory('');
    setMaxPrice('');
    setMinScore('');
    setSort('popularity');
    setPage(1);
    setSearchParams({});
  };

  const handleAddToHamper = (product) => {
    if (!isAuthenticated) {
      toast.info('Please log in or register to build a custom corporate hamper.');
      navigate('/login');
      return;
    }
    if (!isCustomer) {
      toast.info('Please use a corporate customer account to create hampers.');
      return;
    }
    addProduct(product, 1);
    toast.success(`Added "${product.name}" to your hamper.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-700 mb-1">
            Sustainable Corporate Catalogue
          </p>
          <h1 className="font-serif text-3xl font-bold text-charcoal-900">Explore Eco Gifts</h1>
          <p className="text-sm text-charcoal-500 mt-1">
            Browse verified sustainable products ready for bulk personalization and rapid dispatch.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-cream-200 p-4 mb-8 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2 relative">
              <Search className="h-4 w-4 text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search products or materials..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-cream-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/30"
              />
            </div>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/30"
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
              className="px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/30"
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
              className="px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/30"
            >
              <option value="">Any Eco Score</option>
              <option value="85">Eco Score 85+</option>
              <option value="90">Eco Score 90+</option>
              <option value="95">Eco Score 95+</option>
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-cream-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/30"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="score_desc">Highest Eco Score</option>
            </select>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-charcoal-500">
            <span>Showing {pagination.total} sustainable product(s)</span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-forest-800 font-semibold hover:underline"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading catalogue..." />
        ) : products.length === 0 ? (
          <EmptyState
            title="No matching gifts found"
            description="Try adjusting your search keywords, budget cap, or sustainability filter."
            action={
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold"
              >
                Clear All Filters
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
                  onViewDetails={setSelectedProduct}
                  onAddToHamper={handleAddToHamper}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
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
      </main>

      <PublicFooter />

      <ProductDetailModal
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        onAddToHamper={handleAddToHamper}
      />
    </div>
  );
};

export default ExploreGiftsPage;
