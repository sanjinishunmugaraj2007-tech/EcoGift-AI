import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, Plus, Truck, XCircle } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import UserDashboardShell from './UserDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate, formatINR } from '../../utils/formatters';

const STATUS_FILTERS = [
  'All',
  'Pending',
  'Approved',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Rejected',
];

const OrdersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();

  const [orders, setOrders] = useState([]);
  const [hampers, setHampers] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const minDeliveryDate = new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0];

  const [orderForm, setOrderForm] = useState({
    sourceType: 'quotation',
    quotationId: '',
    hamperId: '',
    companyName: user?.companyName || '',
    contactPerson: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    quantity: 25,
    requestedDeliveryDate: minDeliveryDate,
    customizationInstructions: '',
    deliveryAddress: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
    },
  });

  const loadOrdersAndSources = async () => {
    setLoading(true);
    try {
      const [ordRes, hampRes, quoteRes] = await Promise.all([
        api.get(`/orders?status=${encodeURIComponent(statusFilter)}`),
        api.get('/hampers'),
        api.get('/quotations'),
      ]);
      setOrders(ordRes.data.data || []);
      setHampers(hampRes.data.data || []);
      setQuotations((quoteRes.data.data || []).filter((q) => q.status !== 'Converted'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrdersAndSources();
  }, [statusFilter]);

  useEffect(() => {
    const qId = searchParams.get('quotationId');
    const hId = searchParams.get('hamperId');
    if (qId) {
      const found = quotations.find((q) => q._id === qId);
      setOrderForm((prev) => ({
        ...prev,
        sourceType: 'quotation',
        quotationId: qId,
        quantity: found?.recipientCount || prev.quantity,
      }));
      setShowOrderModal(true);
    } else if (hId) {
      const found = hampers.find((h) => h._id === hId);
      setOrderForm((prev) => ({
        ...prev,
        sourceType: 'hamper',
        hamperId: hId,
        quantity: found?.hamperCount || prev.quantity,
      }));
      setShowOrderModal(true);
    }
  }, [searchParams, quotations.length, hampers.length]);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        companyName: orderForm.companyName,
        contactPerson: orderForm.contactPerson,
        phone: orderForm.phone,
        email: orderForm.email,
        quantity: Number(orderForm.quantity),
        requestedDeliveryDate: orderForm.requestedDeliveryDate,
        customizationInstructions: orderForm.customizationInstructions,
        deliveryAddress: orderForm.deliveryAddress,
        ...(orderForm.sourceType === 'quotation'
          ? { quotationId: orderForm.quotationId }
          : { hamperId: orderForm.hamperId }),
      };

      const { data } = await api.post('/orders', payload);
      toast.success(data.message);
      setShowOrderModal(false);
      setSearchParams({});
      loadOrdersAndSources();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!cancelTarget) return;
    try {
      const { data } = await api.patch(`/orders/${cancelTarget._id}/cancel`);
      toast.success(data.message);
      loadOrdersAndSources();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelTarget(null);
    }
  };

  const openNewOrderModal = () => {
    const defaultQuote = quotations[0];
    const defaultHamper = hampers[0];
    setOrderForm((prev) => ({
      ...prev,
      companyName: user?.companyName || prev.companyName,
      contactPerson: user?.name || prev.contactPerson,
      phone: user?.phone || prev.phone,
      email: user?.email || prev.email,
      sourceType: defaultQuote ? 'quotation' : 'hamper',
      quotationId: defaultQuote?._id || '',
      hamperId: defaultHamper?._id || '',
      quantity: defaultQuote?.recipientCount || defaultHamper?.hamperCount || 25,
    }));
    setShowOrderModal(true);
  };

  return (
    <UserDashboardShell
      title="My Bulk Orders"
      subtitle="Submit corporate gifting orders and track live fulfillment progress"
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-cream-200 p-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  statusFilter === st
                    ? 'bg-forest-800 text-cream-50'
                    : 'bg-cream-50 text-charcoal-700 hover:bg-sage-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openNewOrderModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Place Bulk Order</span>
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your orders..." />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No bulk orders found"
            description="Create a custom hamper or select an existing quotation to place a corporate bulk order."
            action={
              <button
                type="button"
                onClick={openNewOrderModal}
                className="px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold"
              >
                Place Your First Bulk Order
              </button>
            }
          />
        ) : (
          <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-cream-50 border-b border-cream-200 text-xs font-semibold text-charcoal-500">
                    <th className="py-3.5 px-4">Order #</th>
                    <th className="py-3.5 px-4">Occasion</th>
                    <th className="py-3.5 px-4">Quantity</th>
                    <th className="py-3.5 px-4">Requested Delivery</th>
                    <th className="py-3.5 px-4">Total Amount</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-sm">
                  {orders.map((order) => (
                    <tr key={order._id} className="hover:bg-cream-50/50">
                      <td className="py-3.5 px-4 font-semibold text-forest-900">
                        {order.orderNumber}
                      </td>
                      <td className="py-3.5 px-4 text-charcoal-700">{order.occasion}</td>
                      <td className="py-3.5 px-4 text-charcoal-700">{order.quantity} hampers</td>
                      <td className="py-3.5 px-4 text-charcoal-500">
                        {formatDate(order.requestedDeliveryDate)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-charcoal-900">
                        {formatINR(order.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={order.orderStatus} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cream-200 text-xs font-semibold text-charcoal-700 hover:bg-cream-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Track</span>
                          </button>
                          {order.orderStatus === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(order)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </button>
                          )}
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

      {/* Place Bulk Order Modal */}
      <Modal
        open={showOrderModal}
        onClose={() => setShowOrderModal(false)}
        title="Submit Corporate Bulk Order"
        subtitle="Final totals and inventory availability are verified automatically"
        maxWidth="max-w-2xl"
      >
        {quotations.length === 0 && hampers.length === 0 ? (
          <EmptyState
            title="No saved hamper or quotation available"
            description="Please build and save a custom hamper before submitting a bulk order."
          />
        ) : (
          <form onSubmit={handleSubmitOrder} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Order Source
                </label>
                <select
                  value={orderForm.sourceType}
                  onChange={(e) => setOrderForm({ ...orderForm, sourceType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm bg-white"
                >
                  {quotations.length > 0 && <option value="quotation">Saved Quotation</option>}
                  {hampers.length > 0 && <option value="hamper">Saved Custom Hamper</option>}
                </select>
              </div>

              {orderForm.sourceType === 'quotation' ? (
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Select Quotation *
                  </label>
                  <select
                    required
                    value={orderForm.quotationId}
                    onChange={(e) => {
                      const q = quotations.find((item) => item._id === e.target.value);
                      setOrderForm({
                        ...orderForm,
                        quotationId: e.target.value,
                        quantity: q?.recipientCount || orderForm.quantity,
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm bg-white"
                  >
                    <option value="">Choose quotation...</option>
                    {quotations.map((q) => (
                      <option key={q._id} value={q._id}>
                        {q.quotationNumber} ({q.recipientCount} hampers • {formatINR(q.total)})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Select Hamper *
                  </label>
                  <select
                    required
                    value={orderForm.hamperId}
                    onChange={(e) => {
                      const h = hampers.find((item) => item._id === e.target.value);
                      setOrderForm({
                        ...orderForm,
                        hamperId: e.target.value,
                        quantity: h?.hamperCount || orderForm.quantity,
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm bg-white"
                  >
                    <option value="">Choose hamper...</option>
                    {hampers.map((h) => (
                      <option key={h._id} value={h._id}>
                        {h.name} ({h.hamperCount} hampers • {formatINR(h.totalPrice)})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={orderForm.companyName}
                  onChange={(e) => setOrderForm({ ...orderForm, companyName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Contact Person *
                </label>
                <input
                  type="text"
                  required
                  value={orderForm.contactPerson}
                  onChange={(e) => setOrderForm({ ...orderForm, contactPerson: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={orderForm.phone}
                  onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={orderForm.email}
                  onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Number of Hampers *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={orderForm.quantity}
                  onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Requested Delivery Date *
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={orderForm.requestedDeliveryDate}
                  onChange={(e) =>
                    setOrderForm({ ...orderForm, requestedDeliveryDate: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <p className="text-xs font-semibold text-charcoal-700">Delivery Address *</p>
              <input
                type="text"
                required
                placeholder="Street / Business Park / Floor"
                value={orderForm.deliveryAddress.street}
                onChange={(e) =>
                  setOrderForm({
                    ...orderForm,
                    deliveryAddress: { ...orderForm.deliveryAddress, street: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={orderForm.deliveryAddress.city}
                  onChange={(e) =>
                    setOrderForm({
                      ...orderForm,
                      deliveryAddress: { ...orderForm.deliveryAddress, city: e.target.value },
                    })
                  }
                  className="px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={orderForm.deliveryAddress.state}
                  onChange={(e) =>
                    setOrderForm({
                      ...orderForm,
                      deliveryAddress: { ...orderForm.deliveryAddress, state: e.target.value },
                    })
                  }
                  className="px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Postal Code"
                  value={orderForm.deliveryAddress.postalCode}
                  onChange={(e) =>
                    setOrderForm({
                      ...orderForm,
                      deliveryAddress: {
                        ...orderForm.deliveryAddress,
                        postalCode: e.target.value,
                      },
                    })
                  }
                  className="px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Customization & Dispatch Instructions
              </label>
              <textarea
                rows={2}
                value={orderForm.customizationInstructions}
                onChange={(e) =>
                  setOrderForm({ ...orderForm, customizationInstructions: e.target.value })
                }
                placeholder="Delivery dock timings, ribbon color, or recipient distribution notes..."
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowOrderModal(false)}
                className="px-4 py-2 rounded-xl border border-cream-200 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? 'Submitting Order...' : 'Confirm & Place Bulk Order'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Order Tracking Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.orderNumber || ''}`}
        subtitle={
          selectedOrder
            ? `${selectedOrder.companyName} • ${selectedOrder.quantity} hampers`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-cream-50 border border-cream-200">
              <div>
                <p className="text-xs text-charcoal-500">Current Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedOrder.orderStatus} />
                </div>
                {selectedOrder.rejectionReason && (
                  <p className="text-xs text-red-700 mt-1.5 font-medium">
                    Reason: {selectedOrder.rejectionReason}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-charcoal-500">Order Total</p>
                <p className="text-lg font-bold text-forest-900">
                  {formatINR(selectedOrder.totalAmount)}
                </p>
              </div>
            </div>

            {/* Status Timeline */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500 mb-3">
                Fulfillment Timeline
              </h4>
              <div className="space-y-3">
                {(selectedOrder.statusHistory || []).map((entry, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="h-4 w-4 text-forest-700 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-charcoal-900">
                        {entry.status}{' '}
                        <span className="font-normal text-charcoal-400">
                          • {formatDate(entry.updatedAt)}
                        </span>
                      </p>
                      <p className="text-charcoal-600">{entry.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Items */}
            <div className="border border-cream-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream-50 border-b border-cream-200 text-charcoal-500">
                  <tr>
                    <th className="py-2 px-3">Item</th>
                    <th className="py-2 px-3 text-center">Total Units</th>
                    <th className="py-2 px-3 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {selectedOrder.itemsSnapshot.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-medium">{item.name}</td>
                      <td className="py-2 px-3 text-center">{item.totalProductUnits}</td>
                      <td className="py-2 px-3 text-right font-semibold">
                        {formatINR(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelOrder}
        title="Cancel Pending Order"
        message={`Are you sure you want to cancel order ${cancelTarget?.orderNumber}? Reserved inventory will be released immediately.`}
        confirmLabel="Cancel Order"
      />
    </UserDashboardShell>
  );
};

export default OrdersPage;
