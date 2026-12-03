import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream-50 text-forest-800 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-forest-700" />
        <p className="text-sm font-medium text-charcoal-700">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-2.5 text-forest-800">
      <Loader2 className="h-7 w-7 animate-spin text-forest-700" />
      <p className="text-sm text-charcoal-500">{label}</p>
    </div>
  );
};

export default LoadingSpinner;
