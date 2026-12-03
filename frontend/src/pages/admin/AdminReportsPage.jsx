import { useEffect, useState } from 'react';
import { BarChart3, IndianRupee, Package, TrendingUp } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import AdminDashboardShell from './AdminDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatINR } from '../../utils/formatters';

const AdminReportsPage = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api
      .get('/admin/reports')
      .then((res) => setReports(res.data.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const summary = reports?.summary || {};
  const maxCatRev = Math.max(
    1,
    ...(reports?.categorySales || []).map((c) => c.revenue || 0)
  );

  return (
    <AdminDashboardShell
      title="Reports & Analytics"
      subtitle="Live revenue, category sales, popular products, and customer order statistics"
    >
      {loading ? (
        <LoadingSpinner label="Generating live reports..." />
      ) : (
        <div className="space-y-8">
          {/* Top Metrics */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Total Confirmed Sales',
                value: formatINR(summary.totalSales || 0),
                icon: IndianRupee,
              },
              {
                label: 'Active Orders',
                value: summary.totalOrders || 0,
                icon: BarChart3,
              },
              {
                label: 'Total Hampers Sold',
                value: summary.totalHampers || 0,
                icon: Package,
              },
              {
                label: 'Average Order Value',
                value: formatINR(summary.avgOrderValue || 0),
                icon: TrendingUp,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="bg-white rounded-2xl border border-cream-200 p-5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-charcoal-500">{card.label}</p>
                    <p className="text-xl font-bold text-charcoal-900 mt-1">{card.value}</p>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-sage-50 text-forest-800 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category-wise Sales */}
            <div className="bg-white rounded-2xl border border-cream-200 p-6 space-y-4">
              <h2 className="text-base font-semibold text-charcoal-900">Category-Wise Sales</h2>
              {!reports?.categorySales?.length ? (
                <p className="text-sm text-charcoal-500">No category sales recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {reports.categorySales.map((cat) => (
                    <div key={cat.category} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-charcoal-800">{cat.category}</span>
                        <span className="text-charcoal-600">
                          {cat.unitsSold} units •{' '}
                          <strong className="text-forest-900">{formatINR(cat.revenue)}</strong>
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-cream-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-forest-700"
                          style={{
                            width: `${Math.max(8, Math.round((cat.revenue / maxCatRev) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Order Status Stats */}
            <div className="bg-white rounded-2xl border border-cream-200 p-6 space-y-4">
              <h2 className="text-base font-semibold text-charcoal-900">Order Status Breakdown</h2>
              {!reports?.orderStatusStats?.length ? (
                <p className="text-sm text-charcoal-500">No orders placed yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {reports.orderStatusStats.map((st) => (
                    <div
                      key={st.status}
                      className="flex items-center justify-between p-3 rounded-xl bg-cream-50 border border-cream-200"
                    >
                      <StatusBadge status={st.status} />
                      <div className="text-right text-xs">
                        <p className="font-bold text-charcoal-900">{st.count} order(s)</p>
                        <p className="text-charcoal-500">{formatINR(st.totalAmount)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Popular Products */}
            <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-cream-200">
                <h2 className="text-base font-semibold text-charcoal-900">
                  Top Selling Products
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-cream-50 border-b border-cream-200 text-charcoal-500">
                    <tr>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4 text-center">Units</th>
                      <th className="py-3 px-4 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {(reports?.popularProducts || []).map((p) => (
                      <tr key={p._id}>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-charcoal-900">{p.name}</p>
                          <p className="text-charcoal-500">{p.productCode}</p>
                        </td>
                        <td className="py-3 px-4 text-center font-medium">{p.unitsSold}</td>
                        <td className="py-3 px-4 text-right font-bold text-forest-900">
                          {formatINR(p.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Customer Order Statistics */}
            <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-cream-200">
                <h2 className="text-base font-semibold text-charcoal-900">
                  Top Corporate Customers
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-cream-50 border-b border-cream-200 text-charcoal-500">
                    <tr>
                      <th className="py-3 px-4">Company</th>
                      <th className="py-3 px-4 text-center">Orders</th>
                      <th className="py-3 px-4 text-center">Hampers</th>
                      <th className="py-3 px-4 text-right">Total Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {(reports?.customerOrderStats || []).map((c) => (
                      <tr key={c._id}>
                        <td className="py-3 px-4 font-semibold text-charcoal-900">
                          {c.companyName}
                        </td>
                        <td className="py-3 px-4 text-center">{c.orderCount}</td>
                        <td className="py-3 px-4 text-center">{c.totalHampers}</td>
                        <td className="py-3 px-4 text-right font-bold text-forest-900">
                          {formatINR(c.totalSpent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}
    </AdminDashboardShell>
  );
};

export default AdminReportsPage;
