import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Eye, FileText, Truck } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import UserDashboardShell from './UserDashboardShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { formatDate, formatINR } from '../../utils/formatters';

const QuotationsPage = () => {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/quotations')
      .then((res) => setQuotations(res.data.data || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPdf = async (quotation) => {
    setDownloadingId(quotation._id);
    try {
      const response = await api.get(`/quotations/${quotation._id}/pdf`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${quotation.quotationNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Downloaded ${quotation.quotationNumber}.pdf`);
    } catch (err) {
      toast.error(err.message || 'Unable to download PDF quotation.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <UserDashboardShell
      title="My Quotations"
      subtitle="Review formal corporate quotations, download PDFs, and convert to bulk orders"
    >
      {loading ? (
        <LoadingSpinner label="Loading your quotations..." />
      ) : quotations.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No quotations generated yet"
          description="Build a custom sustainable hamper and generate an instant downloadable PDF quotation."
          action={
            <Link
              to="/dashboard/hamper-builder"
              className="px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold"
            >
              Open Hamper Builder
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-cream-50 border-b border-cream-200 text-xs font-semibold text-charcoal-500">
                  <th className="py-3.5 px-4">Quotation #</th>
                  <th className="py-3.5 px-4">Occasion</th>
                  <th className="py-3.5 px-4">Hampers</th>
                  <th className="py-3.5 px-4">Valid Until</th>
                  <th className="py-3.5 px-4">Total (incl. GST)</th>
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
                    <td className="py-3.5 px-4 text-charcoal-700">{q.occasion}</td>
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
                          onClick={() => setSelectedQuote(q)}
                          className="p-2 rounded-lg border border-cream-200 text-charcoal-700 hover:bg-cream-50"
                          title="View Breakdown"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={downloadingId === q._id}
                          onClick={() => handleDownloadPdf(q)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-forest-800/30 text-forest-800 hover:bg-sage-50 text-xs font-semibold"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>{downloadingId === q._id ? 'Preparing...' : 'PDF'}</span>
                        </button>
                        {q.status !== 'Converted' && (
                          <button
                            type="button"
                            onClick={() => navigate(`/dashboard/orders?quotationId=${q._id}`)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-semibold"
                          >
                            <Truck className="h-3.5 w-3.5" />
                            <span>Order</span>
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

      <Modal
        open={Boolean(selectedQuote)}
        onClose={() => setSelectedQuote(null)}
        title={`Quotation ${selectedQuote?.quotationNumber || ''}`}
        subtitle={
          selectedQuote
            ? `${selectedQuote.occasion} • ${selectedQuote.recipientCount} hampers`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedQuote && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-cream-50 border border-cream-200 text-xs">
              <div>
                <p className="font-semibold text-charcoal-500">Prepared For</p>
                <p className="font-semibold text-charcoal-900 mt-0.5">
                  {selectedQuote.customerSnapshot.companyName}
                </p>
                <p className="text-charcoal-600">{selectedQuote.customerSnapshot.name}</p>
              </div>
              <div>
                <p className="font-semibold text-charcoal-500">Validity & Status</p>
                <p className="text-charcoal-900 mt-0.5">
                  Issued: {formatDate(selectedQuote.createdAt)}
                </p>
                <p className="text-charcoal-600">
                  Valid Until: {formatDate(selectedQuote.validUntil)}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto border border-cream-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream-50 border-b border-cream-200 text-charcoal-500">
                  <tr>
                    <th className="py-2.5 px-3">Product</th>
                    <th className="py-2.5 px-3 text-center">Qty/Hamper</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 text-right">Bulk Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {selectedQuote.itemsSnapshot.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-3 font-medium text-charcoal-900">{item.name}</td>
                      <td className="py-2.5 px-3 text-center">{item.quantityPerHamper}</td>
                      <td className="py-2.5 px-3 text-right">{formatINR(item.unitPrice)}</td>
                      <td className="py-2.5 px-3 text-right font-semibold">
                        {formatINR(item.lineTotalPerHamper * selectedQuote.recipientCount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-1.5 text-sm border-t border-cream-200 pt-3">
              <div className="flex justify-between text-charcoal-600">
                <span>Products Subtotal</span>
                <span>{formatINR(selectedQuote.subtotal)}</span>
              </div>
              {selectedQuote.personalizationCharge > 0 && (
                <div className="flex justify-between text-charcoal-600">
                  <span>Personalization</span>
                  <span>{formatINR(selectedQuote.personalizationCharge)}</span>
                </div>
              )}
              {selectedQuote.packagingCharge > 0 && (
                <div className="flex justify-between text-charcoal-600">
                  <span>Eco Packaging</span>
                  <span>{formatINR(selectedQuote.packagingCharge)}</span>
                </div>
              )}
              {selectedQuote.discount > 0 && (
                <div className="flex justify-between text-forest-700">
                  <span>Volume Discount</span>
                  <span>- {formatINR(selectedQuote.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-charcoal-600">
                <span>Tax (GST 18%)</span>
                <span>{formatINR(selectedQuote.tax)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-forest-900 pt-2 border-t border-cream-200">
                <span>Grand Total</span>
                <span>{formatINR(selectedQuote.total)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleDownloadPdf(selectedQuote)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </UserDashboardShell>
  );
};

export default QuotationsPage;
