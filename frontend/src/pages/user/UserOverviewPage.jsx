import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  CheckCircle2,
  Gift,
  Package,
  Sparkles,
  ShoppingBag,
  FileText,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useHamper } from '../../context/HamperContext';
import { useToast } from '../../context/ToastContext';
import UserDashboardShell from './UserDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import ProductCard from '../../components/products/ProductCard';
import ProductDetailModal from '../../components/products/ProductDetailModal';
import { formatDate, formatINR } from '../../utils/formatters';

const UserOverviewPage = () => {
  const { user } = useAuth();
  const { addProduct } = useHamper();
  const toast = useToast();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const { data } = await api.get('/users/overview');
        setOverview(data.data);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  const handleAddToHamper = (product) => {
    addProduct(product, 1);
    toast.success(`Added "${product.name}" to your hamper.`);
  };

  return (
    <UserDashboardShell
      title="Corporate Gifting Overview"
      subtitle={`${user?.companyName} • Sustainable Gifting Workspace`}
    >
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <div className="space-y-8">
          {/* Welcome Banner */}
          <section className="rounded-3xl bg-gradient-to-r from-forest-900 to-forest-700 text-cream-50 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-500 mb-1">
                Welcome back, {user?.name}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                Plan Your Next Sustainable Campaign
              </h2>
              <p className="text-sm text-sage-200/85 mt-1.5 max-w-xl">
                Get smart product recommendations for {user?.companyName}, customize branded hampers,
                and generate bulk PDF quotations in minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/dashboard/recommendations"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-white text-sm font-semibold transition-colors"
              >
                <Sparkles className="h-4 w-4" />
                <span>AI Recommendations</span>
              </Link>
              <Link
                to="/dashboard/hamper-builder"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-cream-50 text-sm font-semibold transition-colors"
              >
                <Gift className="h-4 w-4" />
                <span>Build Hamper</span>
              </Link>
            </div>
          </section>

          {/* KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Total Orders',
                value: overview?.stats?.totalOrders ?? 0,
                icon: Package,
                tone: 'bg-sage-50 text-forest-800',
              },
              {
                label: 'Active / Pending Orders',
                value: overview?.stats?.pendingOrders ?? 0,
                icon: Clock,
                tone: 'bg-gold-100 text-gold-600',
              },
              {
                label: 'Completed Orders',
                value: overview?.stats?.completedOrders ?? 0,
                icon: CheckCircle2,
                tone: 'bg-emerald-50 text-emerald-700',
              },
              {
                label: 'Saved Quotations',
                value: overview?.stats?.totalQuotations ?? 0,
                icon: FileText,
                tone: 'bg-cream-100 text-forest-800',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="bg-white rounded-2xl border border-cream-200 p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-charcoal-500">{card.label}</p>
                    <p className="text-2xl font-bold text-charcoal-900 mt-1">{card.value}</p>
                  </div>
                  <div
                    className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${card.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </section>

          {/* Quick Actions */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/dashboard/catalogue"
              className="p-4 rounded-2xl bg-white border border-cream-200 hover:border-forest-700/40 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-sage-50 text-forest-800 flex items-center justify-center">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-charcoal-900">Browse Catalogue</p>
                  <p className="text-xs text-charcoal-500">Filter by budget & eco score</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-charcoal-400" />
            </Link>

            <Link
              to="/dashboard/recommendations"
              className="p-4 rounded-2xl bg-white border border-cream-200 hover:border-forest-700/40 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gold-100 text-gold-600 flex items-center justify-center">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-charcoal-900">Smart Gift Finder</p>
                  <p className="text-xs text-charcoal-500">Match occasion & recipients</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-charcoal-400" />
            </Link>

            <Link
              to="/dashboard/quotations"
              className="p-4 rounded-2xl bg-white border border-cream-200 hover:border-forest-700/40 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-cream-100 text-forest-800 flex items-center justify-center">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-charcoal-900">Download Quotations</p>
                  <p className="text-xs text-charcoal-500">Export PDF & place bulk orders</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-charcoal-400" />
            </Link>
          </section>

          {/* Recent Orders */}
          <section className="bg-white rounded-2xl border border-cream-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-cream-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-charcoal-900">Recent Bulk Orders</h3>
              <Link
                to="/dashboard/orders"
                className="text-xs font-semibold text-forest-800 hover:underline"
              >
                View All Orders →
              </Link>
            </div>

            {!overview?.recentOrders?.length ? (
              <div className="p-6">
                <EmptyState
                  title="No orders placed yet"
                  description="Build a custom hamper and submit your first corporate bulk order."
                  action={
                    <Link
                      to="/dashboard/hamper-builder"
                      className="px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold"
                    >
                      Create Your First Hamper
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="bg-cream-50 text-xs font-semibold text-charcoal-500 border-b border-cream-200">
                      <th className="py-3 px-4">Order #</th>
                      <th className="py-3 px-4">Occasion</th>
                      <th className="py-3 px-4">Hampers</th>
                      <th className="py-3 px-4">Delivery Target</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100 text-sm">
                    {overview.recentOrders.map((order) => (
                      <tr key={order._id} className="hover:bg-cream-50/50">
                        <td className="py-3 px-4 font-semibold text-forest-900">
                          {order.orderNumber}
                        </td>
                        <td className="py-3 px-4 text-charcoal-700">{order.occasion}</td>
                        <td className="py-3 px-4 text-charcoal-700">{order.quantity}</td>
                        <td className="py-3 px-4 text-charcoal-500">
                          {formatDate(order.requestedDeliveryDate)}
                        </td>
                        <td className="py-3 px-4 font-semibold text-charcoal-900">
                          {formatINR(order.totalAmount)}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={order.orderStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Recently Viewed Products */}
          {overview?.recentlyViewedProducts?.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-charcoal-900">
                  Recently Viewed Products
                </h3>
                <Link
                  to="/dashboard/catalogue"
                  className="text-xs font-semibold text-forest-800 hover:underline"
                >
                  Explore More →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {overview.recentlyViewedProducts.slice(0, 3).map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onViewDetails={setSelectedProduct}
                    onAddToHamper={handleAddToHamper}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        onAddToHamper={handleAddToHamper}
      />
    </UserDashboardShell>
  );
};

export default UserOverviewPage;
