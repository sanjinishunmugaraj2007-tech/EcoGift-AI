const STATUS_STYLES = {
  Pending: 'bg-gold-100 text-gold-600 border-gold-500/30',
  Approved: 'bg-sage-100 text-forest-800 border-sage-400/40',
  Processing: 'bg-sky-50 text-sky-800 border-sky-200',
  Shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-gray-100 text-gray-700 border-gray-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Generated: 'bg-sage-50 text-forest-800 border-sage-200',
  Reviewed: 'bg-sky-50 text-sky-800 border-sky-200',
  Converted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Expired: 'bg-gray-100 text-gray-600 border-gray-200',
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  disabled: 'bg-red-50 text-red-700 border-red-200',
  draft: 'bg-cream-100 text-charcoal-700 border-cream-200',
  quoted: 'bg-gold-100 text-gold-600 border-gold-500/30',
  ordered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

const StatusBadge = ({ status }) => {
  const cls = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
