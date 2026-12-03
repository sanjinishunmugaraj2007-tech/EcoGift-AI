import { Leaf } from 'lucide-react';

const SustainabilityBadge = ({ score }) => {
  const tone =
    score >= 90
      ? 'bg-forest-800 text-cream-50'
      : score >= 80
        ? 'bg-sage-100 text-forest-900 border border-sage-400/40'
        : 'bg-gold-100 text-gold-600 border border-gold-500/30';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${tone}`}
      title={`Sustainability Score: ${score} out of 100`}
    >
      <Leaf className="h-3.5 w-3.5" />
      <span>{score}/100</span>
    </span>
  );
};

export default SustainabilityBadge;
