import { useEffect, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import AdminDashboardShell from './AdminDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, formatINR } from '../../utils/formatters';

const ORDER_STATUSES = [
  'All',
  'Pending',
  'Approved',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Rejected',
];

const NEXT_TRANSITIONS = {
  Pending: ['Approved', 'Rejected', 'Cancelled'],
  Approved: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
  Rejected: [],
};

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const toast = useToast();

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const { data } = await api.get(`/admin/orders?${params.toString()}`);
      setOrders(data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, search]);

  const openOrderModal = (order) => {
    setSelectedOrder(order);
    const allowed = NEXT_TRANSITIONS[order.orderStatus] || [];
    setNextStatus(allowed[0] || '');
    setRejectionReason(order.rejectionReason || '');
    setAdminNotes(order.adminNotes || '');
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedOrder || !nextStatus) return;
    if (nextStatus === 'Rejected' && !rejectionReason.trim()) {
      toast.error('Please enter a rejection reason.');
      return;
    }

    setUpdating(true);
    try {
      const { data } = await api.patch(`/admin/orders/${selectedOrder._id}/status`, {
        orderStatus: nextStatus,
        rejectionReason,
        adminNotes,
      });
      toast.success(data.message);
      setSelectedOrder(null);
      loadOrders();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <AdminDashboardShell
      title="Order Management"
      subtitle="Review bulk orders, approve or reject requests, and update fulfillment milestones"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-cream-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {ORDER_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-forest-800 text-cream-50'
                    : 'bg-cream-50 text-charcoal-700 hover:bg-sage-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="h-4 w-4 text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order # or company..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-cream-200 text-sm"
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading bulk orders..." />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders match this filter"
            description="Select another status filter or clear your search query."
          />
        ) : (
          <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="bg-cream-50 border-b border-cream-200 text-xs font-semibold text-charcoal-500">
                    <th className="py-3.5 px-4">Order #</th>
                    <th className="py-3.5 px-4">Customer / Company</th>
                    <th className="py-3.5 px-4">Hampers</th>
                    <th className="py-3.5 px-4">Delivery Target</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-sm">
                  {orders.map((order) => (
                    <tr key={order._id} className="hover:bg-cream-50/50">
                      <td className="py-3.5 px-4 font-semibold text-forest-900">
                        {order.orderNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-charcoal-900">{order.companyName}</p>
                        <p className="text-xs text-charcoal-500">
                          {order.contactPerson} • {order.phone}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-charcoal-700">{order.quantity}</td>
                      <td className="py-3.5 px-4 text-charcoal-500">
                        {formatDate(order.requestedDeliveryDate)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-charcoal-900">
                        {formatINR(order.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={order.orderStatus} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openOrderModal(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-semibold"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Review</span>
                        </button>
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
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Manage Order ${selectedOrder?.orderNumber || ''}`}
        subtitle={
          selectedOrder
            ? `${selectedOrder.companyName} • ${selectedOrder.occasion}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-cream-50 border border-cream-200 text-xs">
              <div className="space-y-1">
                <p className="font-semibold text-charcoal-500">Customer & Contact</p>
                <p className="font-semibold text-charcoal-900">{selectedOrder.companyName}</p>
                <p>{selectedOrder.contactPerson}</p>
                <p>{selectedOrder.email}</p>
                <p>{selectedOrder.phone}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-charcoal-500">Delivery Address</p>
                <p>{selectedOrder.deliveryAddress?.street}</p>
                <p>
                  {selectedOrder.deliveryAddress?.city}, {selectedOrder.deliveryAddress?.state}{' '}
                  {selectedOrder.deliveryAddress?.postalCode}
                </p>
                <p className="pt-1 font-semibold text-forest-800">
                  Requested: {formatDate(selectedOrder.requestedDeliveryDate)}
                </p>
              </div>
            </div>

            {selectedOrder.customizationInstructions && (
              <div className="p-3 rounded-xl bg-gold-100/60 border border-gold-500/20 text-xs">
                <span className="font-semibold text-charcoal-900">Customization Notes: </span>
                <span className="text-charcoal-700">
                  {selectedOrder.customizationInstructions}
                </span>
              </div>
            )}

            <div className="border border-cream-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream-50 border-b border-cream-200 text-charcoal-500">
                  <tr>
                    <th className="py-2 px-3">Hamper Item</th>
                    <th className="py-2 px-3 text-center">Qty/Hamper</th>
                    <th className="py-2 px-3 text-center">Total Units</th>
                    <th className="py-2 px-3 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {selectedOrder.itemsSnapshot.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-medium">{item.name}</td>
                      <td className="py-2 px-3 text-center">{item.quantityPerHamper}</td>
                      <td className="py-2 px-3 text-center">{item.totalProductUnits}</td>
                      <td className="py-2 px-3 text-right font-semibold">
                        {formatINR(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-sm font-bold text-forest-900 px-1">
              <span>Order Total ({selectedOrder.quantity} hampers)</span>
              <span>{formatINR(selectedOrder.totalAmount)}</span>
            </div>

            {(NEXT_TRANSITIONS[selectedOrder.orderStatus] || []).length > 0 ? (
              <form
                onSubmit={handleUpdateStatus}
                className="space-y-3 pt-4 border-t border-cream-200"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Transition Status
                    </label>
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm bg-white"
                    >
                      {NEXT_TRANSITIONS[selectedOrder.orderStatus].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Operations Note
                    </label>
                    <input
                      type="text"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Optional internal / dispatch note..."
                      className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                    />
                  </div>
                </div>

                {nextStatus === 'Rejected' && (
                  <div>
                    <label className="block text-xs font-semibold text-red-700 mb-1">
                      Rejection Reason *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Explain why this order cannot be fulfilled..."
                      className="w-full px-3.5 py-2 rounded-xl border border-red-200 text-sm"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="px-4 py-2 rounded-xl border border-cream-200 text-sm font-medium"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold disabled:opacity-60"
                  >
                    {updating ? 'Updating...' : `Update to ${nextStatus}`}
                  </button>
                </div>
              </form>
            ) : (
              <div className="pt-3 border-t border-cream-200 flex items-center justify-between text-xs text-charcoal-500">
                <span>This order is in a completed/terminal status ({selectedOrder.orderStatus}).</span>
                <StatusBadge status={selectedOrder.orderStatus} />
              </div>
            )}
          </div>
        )}
      </Modal>
    </AdminDashboardShell>
  );
};

export default AdminOrdersPage;
