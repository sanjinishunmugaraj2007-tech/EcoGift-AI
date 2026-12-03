import { PackageOpen } from 'lucide-react';

const EmptyState = ({ icon: Icon = PackageOpen, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl border border-dashed border-cream-200 bg-white/70">
    <div className="h-12 w-12 rounded-full bg-sage-50 text-forest-700 flex items-center justify-center mb-4">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="text-base font-semibold text-charcoal-900 mb-1">{title}</h3>
    {description && (
      <p className="text-sm text-charcoal-500 max-w-md mb-5 leading-relaxed">{description}</p>
    )}
    {action}
  </div>
);

export default EmptyState;
