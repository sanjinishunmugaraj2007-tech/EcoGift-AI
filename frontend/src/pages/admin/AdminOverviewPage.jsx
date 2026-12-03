import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  IndianRupee,
  Package,
  Truck,
  Users,
  TrendingUp,
} from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import AdminDashboardShell from './AdminDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatINR, resolveAssetUrl } from '../../utils/formatters';

const AdminOverviewPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setStats(res.data.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const overview = stats?.overview || {};
  const maxMonthlyRev = Math.max(
    1,
    ...(stats?.monthlyStats || []).map((m) => m.revenue || 0)
  );

  return (
    <AdminDashboardShell
      title="Admin Dashboard"
      subtitle="Live catalogue, inventory, customer, and bulk order metrics"
    >
      {loading ? (
        <LoadingSpinner label="Loading analytics..." />
      ) : (
        <div className="space-y-8">
          {/* Overview Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {[
              {
                label: 'Total Products',
                value: overview.totalProducts ?? 0,
                icon: Package,
                tone: 'bg-sage-50 text-forest-800',
              },
              {
                label: 'Total Customers',
                value: overview.totalCustomers ?? 0,
                icon: Users,
                tone: 'bg-cream-100 text-forest-800',
              },
              {
                label: 'Total Orders',
                value: overview.totalOrders ?? 0,
                icon: Truck,
                tone: 'bg-sage-50 text-forest-800',
              },
              {
                label: 'Pending Orders',
                value: overview.pendingOrders ?? 0,
                icon: Clock,
                tone: 'bg-gold-100 text-gold-600',
              },
              {
                label: 'Total Revenue',
                value: formatINR(overview.totalRevenue ?? 0),
                icon: IndianRupee,
                tone: 'bg-emerald-50 text-emerald-700',
              },
              {
                label: 'Low Stock Items',
                value: overview.lowStockCount ?? 0,
                icon: AlertTriangle,
                tone: 'bg-red-50 text-red-700',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="bg-white rounded-2xl border border-cream-200 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-charcoal-500">{card.label}</span>
                    <div
                      className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${card.tone}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="text-xl font-bold text-charcoal-900 truncate">{card.value}</p>
                </div>
              );
            })}
          </section>

          {/* Analytics Row */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Monthly Revenue & Order Trends */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-cream-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-charcoal-900">
                    Monthly Order & Revenue Trends
                  </h2>
                  <p className="text-xs text-charcoal-500">
                    Active revenue excluding cancelled or rejected orders
                  </p>
                </div>
                <TrendingUp className="h-5 w-5 text-forest-700" />
              </div>

              {!stats?.monthlyStats?.length ? (
                <p className="text-sm text-charcoal-500 py-8 text-center">
                  No monthly order statistics recorded yet.
                </p>
              ) : (
                <div className="space-y-3 pt-2">
                  {stats.monthlyStats.map((m) => (
                    <div key={m.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-charcoal-800">{m.label}</span>
                        <span className="text-charcoal-600">
                          {m.orders} order(s) •{' '}
                          <strong className="text-forest-900">{formatINR(m.revenue)}</strong>
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-cream-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-forest-700"
                          style={{
                            width: `${Math.max(8, Math.round((m.revenue / maxMonthlyRev) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Order Status Distribution */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-cream-200 p-6 space-y-4">
              <h2 className="text-base font-semibold text-charcoal-900">
                Order Status Distribution
              </h2>
              {!stats?.statusDistribution?.length ? (
                <p className="text-sm text-charcoal-500 py-8 text-center">No orders yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {stats.statusDistribution.map((item) => (
                    <div
                      key={item.status}
                      className="flex items-center justify-between p-3 rounded-xl bg-cream-50 border border-cream-200"
                    >
                      <StatusBadge status={item.status} />
                      <div className="text-right text-xs">
                        <p className="font-bold text-charcoal-900">{item.count} order(s)</p>
                        <p className="text-charcoal-500">{formatINR(item.amount)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Popular Products & Low Stock Alert */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-cream-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-charcoal-900">Popular Products</h2>
                <Link
                  to="/admin/products"
                  className="text-xs font-semibold text-forest-800 hover:underline"
                >
                  Manage Products →
                </Link>
              </div>
              <div className="divide-y divide-cream-100">
                {(stats?.popularProducts || []).map((p) => (
                  <div key={p._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={resolveAssetUrl(p.image)}
                        alt={p.name}
                        className="h-10 w-10 rounded-lg object-cover bg-sage-50 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-charcoal-900 truncate">{p.name}</p>
                        <p className="text-xs text-charcoal-500">
                          {p.category?.name} • {formatINR(p.price)}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-forest-800 bg-sage-50 px-2.5 py-1 rounded-full shrink-0">
                      {p.popularityCount} demand
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-cream-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-charcoal-900">Low Stock Attention</h2>
                <Link
                  to="/admin/inventory"
                  className="text-xs font-semibold text-forest-800 hover:underline"
                >
                  Open Inventory →
                </Link>
              </div>
              {!stats?.lowStockProducts?.length ? (
                <p className="text-sm text-charcoal-500 py-6 text-center">
                  All active products have healthy stock levels.
                </p>
              ) : (
                <div className="divide-y divide-cream-100">
                  {stats.lowStockProducts.map((p) => (
                    <div key={p._id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-charcoal-900 truncate">{p.name}</p>
                        <p className="text-xs text-charcoal-500">
                          {p.productId} • {p.category?.name}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                          p.stock === 0
                            ? 'bg-red-50 text-red-700'
                            : 'bg-gold-100 text-gold-600'
                        }`}
                      >
                        {p.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Recent Orders */}
          <section className="bg-white rounded-2xl border border-cream-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-cream-200 flex items-center justify-between">
              <h2 className="text-base font-semibold text-charcoal-900">Recent Corporate Orders</h2>
              <Link
                to="/admin/orders"
                className="text-xs font-semibold text-forest-800 hover:underline"
              >
                Manage All Orders →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-cream-50 border-b border-cream-200 text-xs font-semibold text-charcoal-500">
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Company</th>
                    <th className="py-3 px-4">Hampers</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-sm">
                  {(stats?.recentOrders || []).map((o) => (
                    <tr key={o._id} className="hover:bg-cream-50/50">
                      <td className="py-3 px-4 font-semibold text-forest-900">{o.orderNumber}</td>
                      <td className="py-3 px-4 text-charcoal-800">{o.companyName}</td>
                      <td className="py-3 px-4 text-charcoal-700">{o.quantity}</td>
                      <td className="py-3 px-4 text-charcoal-500">{formatDate(o.createdAt)}</td>
                      <td className="py-3 px-4 font-semibold text-charcoal-900">
                        {formatINR(o.totalAmount)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={o.orderStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </AdminDashboardShell>
  );
};

export default AdminOverviewPage;
