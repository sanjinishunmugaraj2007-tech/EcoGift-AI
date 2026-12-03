import { Leaf, PackageCheck, Plus, Sparkles } from 'lucide-react';
import Modal from '../common/Modal';
import SustainabilityBadge from '../common/SustainabilityBadge';
import { formatINR, getStockLabel, resolveAssetUrl } from '../../utils/formatters';

const ProductDetailModal = ({ product, open, onClose, onAddToHamper }) => {
  if (!product) return null;
  const stockMeta = getStockLabel(product.stock);
  const outOfStock = product.stock <= 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product.name}
      subtitle={`${product.productId} • ${product.category?.name || 'Sustainable Gift'}`}
      maxWidth="max-w-2xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="aspect-square rounded-xl overflow-hidden bg-sage-50 border border-cream-200">
          <img
            src={resolveAssetUrl(product.image)}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <SustainabilityBadge score={product.sustainabilityScore} />
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  stockMeta.tone === 'danger'
                    ? 'bg-red-50 text-red-700'
                    : stockMeta.tone === 'warning'
                      ? 'bg-gold-100 text-gold-600'
                      : 'bg-sage-50 text-forest-800'
                }`}
              >
                {stockMeta.label}
              </span>
            </div>

            <div>
              <span className="text-2xl font-bold text-forest-900">{formatINR(product.price)}</span>
              <span className="text-xs text-charcoal-500 ml-1.5">per unit (excl. GST)</span>
            </div>

            <p className="text-sm text-charcoal-700 leading-relaxed">{product.description}</p>

            <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200 space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <PackageCheck className="h-4 w-4 text-forest-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-charcoal-900">Material: </span>
                  <span className="text-charcoal-700">{product.material}</span>
                </div>
              </div>
              {product.sustainabilityDetails && (
                <div className="flex items-start gap-2">
                  <Leaf className="h-4 w-4 text-forest-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-charcoal-900">Eco Impact: </span>
                    <span className="text-charcoal-700">{product.sustainabilityDetails}</span>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-charcoal-900">Corporate Branding: </span>
                  <span className="text-charcoal-700">
                    {product.customizationAvailable
                      ? 'Available for custom logo engraving / printing'
                      : 'Standard eco packaging only'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {onAddToHamper && (
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                onAddToHamper(product);
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold transition-colors disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{outOfStock ? 'Currently Out of Stock' : 'Add to Custom Hamper'}</span>
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default ProductDetailModal;
