import { useEffect, useState } from 'react';
import { Download, Eye } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import AdminDashboardShell from './AdminDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, formatINR } from '../../utils/formatters';

const QUOTATION_STATUSES = ['All', 'Generated', 'Reviewed', 'Approved', 'Converted', 'Expired'];

const AdminQuotationsPage = () => {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [editStatus, setEditStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const toast = useToast();

  const loadQuotations = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const { data } = await api.get(`/admin/quotations${params}`);
      setQuotations(data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuotations();
  }, [statusFilter]);

  const openModal = (q) => {
    setSelectedQuote(q);
    setEditStatus(q.status);
    setAdminNotes(q.adminNotes || '');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedQuote) return;
    setSaving(true);
    try {
      await api.patch(`/admin/quotations/${selectedQuote._id}/status`, {
        status: editStatus,
        adminNotes,
      });
      toast.success('Quotation status updated.');
      setSelectedQuote(null);
      loadQuotations();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async (q) => {
    try {
      const response = await api.get(`/quotations/${q._id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${q.quotationNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AdminDashboardShell
      title="Quotation Management"
      subtitle="Review customer-generated quotations, download PDFs, and track conversion status"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-cream-200 p-4 flex items-center gap-2 overflow-x-auto">
          {QUOTATION_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-forest-800 text-cream-50'
                  : 'bg-cream-50 text-charcoal-700 hover:bg-sage-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading quotations..." />
        ) : quotations.length === 0 ? (
          <EmptyState
            title="No quotations found"
            description="No quotations match the selected filter."
          />
        ) : (
          <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-cream-50 border-b border-cream-200 text-xs font-semibold text-charcoal-500">
                    <th className="py-3.5 px-4">Quotation #</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Hampers</th>
                    <th className="py-3.5 px-4">Valid Until</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-sm">
                  {quotations.map((q) => (
                    <tr key={q._id} className="hover:bg-cream-50/50">
                      <td className="py-3.5 px-4 font-semibold text-forest-900">
                        {q.quotationNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-charcoal-900">
                          {q.customerSnapshot?.companyName}
                        </p>
                        <p className="text-xs text-charcoal-500">{q.customerSnapshot?.name}</p>
                      </td>
                      <td className="py-3.5 px-4 text-charcoal-700">{q.recipientCount}</td>
                      <td className="py-3.5 px-4 text-charcoal-500">{formatDate(q.validUntil)}</td>
                      <td className="py-3.5 px-4 font-bold text-charcoal-900">
                        {formatINR(q.total)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={q.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openModal(q)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-cream-200 text-xs font-semibold text-charcoal-700 hover:bg-cream-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Inspect</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadPdf(q)}
                            className="p-1.5 rounded-lg border border-forest-800/30 text-forest-800 hover:bg-sage-50"
                            title="Download PDF"
                          >
                            <Download className="h-4 w-4" />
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
        open={Boolean(selectedQuote)}
        onClose={() => setSelectedQuote(null)}
        title={`Quotation ${selectedQuote?.quotationNumber || ''}`}
        subtitle={
          selectedQuote
            ? `${selectedQuote.customerSnapshot?.companyName} • ${selectedQuote.recipientCount} hampers`
            : ''
        }
        maxWidth="max-w-xl"
      >
        {selectedQuote && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 text-xs space-y-1">
              <p className="font-semibold text-charcoal-900">
                {selectedQuote.customerSnapshot?.name} ({selectedQuote.customerSnapshot?.email})
              </p>
              <p className="text-charcoal-600">
                Occasion: {selectedQuote.occasion} • Total: {formatINR(selectedQuote.total)}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Quotation Status
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm bg-white"
              >
                {['Generated', 'Reviewed', 'Approved', 'Converted', 'Expired'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Internal Review Notes
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-cream-200 text-sm"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedQuote(null)}
                className="px-4 py-2 rounded-xl border border-cream-200 text-sm font-medium"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Update Quotation'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </AdminDashboardShell>
  );
};

export default AdminQuotationsPage;
