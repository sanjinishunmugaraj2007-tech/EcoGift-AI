import { useEffect, useState } from 'react';
import { Eye, Search, UserCheck, UserX } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import AdminDashboardShell from './AdminDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, formatINR } from '../../utils/formatters';

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [detailsModal, setDetailsModal] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);

  const toast = useToast();

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const params = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const { data } = await api.get(`/admin/customers${params}`);
      setCustomers(data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const handleViewDetails = async (customer) => {
    try {
      const { data } = await api.get(`/admin/customers/${customer._id}`);
      setDetailsModal(data.data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleStatus = async () => {
    if (!toggleTarget) return;
    try {
      const { data } = await api.patch(`/admin/customers/${toggleTarget._id}/toggle-status`);
      toast.success(data.message);
      loadCustomers();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggleTarget(null);
    }
  };

  return (
    <AdminDashboardShell
      title="Customer Management"
      subtitle="View corporate accounts, order histories, quotations, and account access"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-cream-200 p-4 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="h-4 w-4 text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, company, or email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-cream-200 text-sm"
            />
          </div>
          <span className="text-xs font-medium text-charcoal-500 shrink-0">
            {customers.length} customer(s)
          </span>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading corporate customers..." />
        ) : customers.length === 0 ? (
          <EmptyState
            title="No customers found"
            description="No registered corporate customers match your search."
          />
        ) : (
          <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-cream-50 border-b border-cream-200 text-xs font-semibold text-charcoal-500">
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Company</th>
                    <th className="py-3.5 px-4">Orders</th>
                    <th className="py-3.5 px-4">Total Spend</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-sm">
                  {customers.map((c) => (
                    <tr key={c._id} className="hover:bg-cream-50/50">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-charcoal-900">{c.name}</p>
                        <p className="text-xs text-charcoal-500">{c.email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-charcoal-800 font-medium">{c.companyName}</p>
                        <p className="text-xs text-charcoal-500">{c.phone}</p>
                      </td>
                      <td className="py-3.5 px-4 text-charcoal-700">{c.orderCount || 0}</td>
                      <td className="py-3.5 px-4 font-semibold text-charcoal-900">
                        {formatINR(c.totalSpent || 0)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={c.accountStatus} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewDetails(c)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-cream-200 text-xs font-semibold text-charcoal-700 hover:bg-cream-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setToggleTarget(c)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                              c.accountStatus === 'active'
                                ? 'border-red-200 text-red-700 hover:bg-red-50'
                                : 'border-sage-200 text-forest-800 hover:bg-sage-50'
                            }`}
                          >
                            {c.accountStatus === 'active' ? (
                              <>
                                <UserX className="h-3.5 w-3.5" />
                                <span>Disable</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5" />
                                <span>Activate</span>
                              </>
                            )}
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

      <Modal
        open={Boolean(detailsModal)}
        onClose={() => setDetailsModal(null)}
        title={detailsModal?.customer?.companyName || 'Customer Details'}
        subtitle={
          detailsModal
            ? `${detailsModal.customer.name} • ${detailsModal.customer.email}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {detailsModal && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-cream-50 border border-cream-200 text-xs">
              <div>
                <p className="text-charcoal-500">Phone</p>
                <p className="font-semibold text-charcoal-900 mt-0.5">
                  {detailsModal.customer.phone}
                </p>
              </div>
              <div>
                <p className="text-charcoal-500">Joined</p>
                <p className="font-semibold text-charcoal-900 mt-0.5">
                  {formatDate(detailsModal.customer.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-charcoal-500">Status</p>
                <div className="mt-0.5">
                  <StatusBadge status={detailsModal.customer.accountStatus} />
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500 mb-2">
                Order History ({detailsModal.orders.length})
              </h4>
              {detailsModal.orders.length === 0 ? (
                <p className="text-xs text-charcoal-500">No orders placed yet.</p>
              ) : (
                <div className="border border-cream-200 rounded-xl divide-y divide-cream-100 text-xs">
                  {detailsModal.orders.map((o) => (
                    <div key={o._id} className="p-3 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-forest-900">{o.orderNumber}</span>
                        <span className="text-charcoal-500 ml-2">
                          ({o.quantity} hampers)
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{formatINR(o.totalAmount)}</span>
                        <StatusBadge status={o.orderStatus} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500 mb-2">
                Quotations ({detailsModal.quotations.length})
              </h4>
              {detailsModal.quotations.length === 0 ? (
                <p className="text-xs text-charcoal-500">No quotations generated yet.</p>
              ) : (
                <div className="border border-cream-200 rounded-xl divide-y divide-cream-100 text-xs">
                  {detailsModal.quotations.map((q) => (
                    <div key={q._id} className="p-3 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-forest-900">{q.quotationNumber}</span>
                        <span className="text-charcoal-500 ml-2">{q.occasion}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{formatINR(q.total)}</span>
                        <StatusBadge status={q.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleToggleStatus}
        title={
          toggleTarget?.accountStatus === 'active'
            ? 'Disable Customer Account'
            : 'Reactivate Customer Account'
        }
        message={
          toggleTarget?.accountStatus === 'active'
            ? `Disable access for "${toggleTarget?.companyName}"? They will not be able to sign in until reactivated.`
            : `Restore access for "${toggleTarget?.companyName}"?`
        }
        confirmLabel={toggleTarget?.accountStatus === 'active' ? 'Disable' : 'Activate'}
        variant={toggleTarget?.accountStatus === 'active' ? 'danger' : 'primary'}
      />
    </AdminDashboardShell>
  );
};

export default AdminCustomersPage;
