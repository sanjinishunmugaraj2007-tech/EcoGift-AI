import { Eye, Plus, Sparkles } from 'lucide-react';
import SustainabilityBadge from '../common/SustainabilityBadge';
import { formatINR, getStockLabel, resolveAssetUrl } from '../../utils/formatters';

const ProductCard = ({ product, onViewDetails, onAddToHamper }) => {
  const stockMeta = getStockLabel(product.stock);
  const outOfStock = product.stock <= 0;

  return (
    <article className="bg-white rounded-2xl border border-cream-200 shadow-xs hover:shadow-md transition-shadow flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] bg-sage-50 overflow-hidden">
        <img
          src={resolveAssetUrl(product.image)}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <SustainabilityBadge score={product.sustainabilityScore} />
        </div>
        {product.customizationAvailable && (
          <div
            className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 text-forest-800 text-[11px] font-semibold border border-cream-200 shadow-xs"
            title="Supports custom logo branding"
          >
            <Sparkles className="h-3 w-3 text-gold-500" />
            <span>Custom</span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-forest-700 truncate">
            {product.category?.name || 'Sustainable Gift'}
          </span>
          <span
            className={`text-[11px] font-medium whitespace-nowrap ${
              stockMeta.tone === 'danger'
                ? 'text-red-600'
                : stockMeta.tone === 'warning'
                  ? 'text-gold-600'
                  : 'text-forest-700'
            }`}
          >
            {stockMeta.label}
          </span>
        </div>

        <h3 className="text-base font-semibold text-charcoal-900 line-clamp-1 mb-1">
          {product.name}
        </h3>

        <p className="text-xs text-charcoal-500 line-clamp-2 mb-4 flex-1 leading-relaxed">
          {product.description}
        </p>

        <div className="pt-3 border-t border-cream-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-forest-900">{formatINR(product.price)}</span>
            <span className="text-[11px] text-charcoal-500 block">per unit</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className="p-2 rounded-lg border border-cream-200 text-charcoal-700 hover:bg-cream-50 hover:text-forest-800 transition-colors"
              title="View Details"
              aria-label={`View details for ${product.name}`}
            >
              <Eye className="h-4 w-4" />
            </button>
            {onAddToHamper && (
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onAddToHamper(product)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{outOfStock ? 'Unavailable' : 'Add to Hamper'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
