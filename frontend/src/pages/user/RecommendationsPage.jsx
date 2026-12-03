import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Plus, ArrowRight, CheckCircle2, History } from 'lucide-react';
import api from '../../api/client';
import { useHamper } from '../../context/HamperContext';
import { useToast } from '../../context/ToastContext';
import UserDashboardShell from './UserDashboardShell';
import SustainabilityBadge from '../../components/common/SustainabilityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatINR, resolveAssetUrl } from '../../utils/formatters';

const OCCASIONS = [
  'Employee Welcome Kit',
  'Employee Appreciation',
  'Festivals',
  'Corporate Events',
  'Client Gifting',
  'Annual Celebrations',
  'Other',
];

const RecommendationsPage = () => {
  const [categories, setCategories] = useState([]);
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    occasion: 'Employee Welcome Kit',
    budgetPerHamper: 1200,
    recipients: 50,
    preferredCategories: [],
    sustainabilityPreference: 85,
    personalizationRequired: true,
    additionalPreferences: '',
  });

  const { addProduct, addRecommendedBundle } = useHamper();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/recommendations')])
      .then(([catRes, histRes]) => {
        setCategories(catRes.data.data || []);
        setHistory(histRes.data.data || []);
      })
      .catch(() => {});
  }, []);

  const toggleCategory = (name) => {
    setForm((prev) => {
      const exists = prev.preferredCategories.includes(name);
      return {
        ...prev,
        preferredCategories: exists
          ? prev.preferredCategories.filter((c) => c !== name)
          : [...prev.preferredCategories, name],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/recommendations', {
        ...form,
        budgetPerHamper: Number(form.budgetPerHamper),
        recipients: Number(form.recipients),
        sustainabilityPreference: Number(form.sustainabilityPreference),
      });
      setResult(data.data);
      toast.success('Personalized sustainable hamper recommendations ready!');
      api
        .get('/recommendations')
        .then((res) => setHistory(res.data.data || []))
        .catch(() => {});
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUseAllInHamper = () => {
    if (!result?.items?.length) return;
    addRecommendedBundle(
      result.items.map((i) => i.product),
      result.requirements
    );
    toast.success('All recommended products added to your Custom Hamper Builder!');
    navigate('/dashboard/hamper-builder');
  };

  return (
    <UserDashboardShell
      title="AI Gift Recommendations"
      subtitle="Share your corporate gifting requirements to discover budget-matched sustainable hampers"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Requirement Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-2xl border border-cream-200 p-6 space-y-4 shadow-xs"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-cream-100">
            <div className="h-9 w-9 rounded-xl bg-gold-100 text-gold-600 flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-charcoal-900">Gifting Requirements</h2>
              <p className="text-xs text-charcoal-500">Tailored to live inventory & budget</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-700 mb-1">
              Occasion *
            </label>
            <select
              value={form.occasion}
              onChange={(e) => setForm({ ...form, occasion: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm bg-white"
            >
              {OCCASIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Budget / Hamper (₹) *
              </label>
              <input
                type="number"
                min={100}
                required
                value={form.budgetPerHamper}
                onChange={(e) => setForm({ ...form, budgetPerHamper: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Recipients *
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.recipients}
                onChange={(e) => setForm({ ...form, recipients: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-700 mb-1.5">
              Preferred Categories (Optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const selected = form.preferredCategories.includes(cat.name);
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => toggleCategory(cat.name)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      selected
                        ? 'bg-forest-800 text-cream-50 border-forest-800'
                        : 'bg-cream-50 text-charcoal-700 border-cream-200 hover:bg-sage-50'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-charcoal-700">
                Minimum Sustainability Score
              </label>
              <span className="text-xs font-bold text-forest-800">
                {form.sustainabilityPreference}/100
              </span>
            </div>
            <input
              type="range"
              min={60}
              max={98}
              value={form.sustainabilityPreference}
              onChange={(e) => setForm({ ...form, sustainabilityPreference: Number(e.target.value) })}
              className="w-full accent-forest-800"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-charcoal-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.personalizationRequired}
              onChange={(e) => setForm({ ...form, personalizationRequired: e.target.checked })}
              className="rounded border-cream-200 text-forest-800 focus:ring-forest-700"
            />
            <span>Require custom logo branding / personalization</span>
          </label>

          <div>
            <label className="block text-xs font-semibold text-charcoal-700 mb-1">
              Additional Preferences
            </label>
            <textarea
              rows={3}
              value={form.additionalPreferences}
              onChange={(e) => setForm({ ...form, additionalPreferences: e.target.value })}
              placeholder="E.g., bamboo, desk accessories, herbal tea, zero-plastic welcome kit..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold transition-colors disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            <span>{submitting ? 'Analyzing Catalogue...' : 'Generate Recommendations'}</span>
          </button>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-6">
          {submitting ? (
            <div className="bg-white rounded-2xl border border-cream-200 p-8">
              <LoadingSpinner label="Matching sustainable gifts to your budget and occasion..." />
            </div>
          ) : result ? (
            <div className="bg-white rounded-2xl border border-cream-200 p-6 space-y-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cream-100">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                    Recommended Hamper Bundle
                  </span>
                  <h3 className="text-lg font-bold text-charcoal-900 mt-0.5">
                    {result.requirements.occasion} • {result.requirements.recipients} Recipients
                  </h3>
                  <p className="text-xs text-charcoal-600 mt-1">{result.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={handleUseAllInHamper}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-semibold shrink-0"
                >
                  <span>Build Hamper with All</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Budget Summary */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                  <p className="text-[11px] text-charcoal-500 font-medium">Target Budget</p>
                  <p className="text-base font-bold text-charcoal-900 mt-0.5">
                    {formatINR(result.requirements.budgetPerHamper)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200">
                  <p className="text-[11px] text-forest-800 font-medium">Est. Hamper Price</p>
                  <p className="text-base font-bold text-forest-900 mt-0.5">
                    {formatINR(result.estimatedPrice)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-gold-100/70 border border-gold-500/20">
                  <p className="text-[11px] text-gold-600 font-medium">Remaining Budget</p>
                  <p className="text-base font-bold text-charcoal-900 mt-0.5">
                    {formatINR(result.remainingBudget)}
                  </p>
                </div>
              </div>

              {/* Recommended Products */}
              <div className="space-y-3">
                {result.items.map(({ product, reason }) => (
                  <div
                    key={product._id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl border border-cream-200 bg-cream-50/40"
                  >
                    <img
                      src={resolveAssetUrl(product.image)}
                      alt={product.name}
                      className="h-20 w-20 rounded-xl object-cover bg-sage-50 border border-cream-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h4 className="text-sm font-semibold text-charcoal-900">
                          {product.name}
                        </h4>
                        <SustainabilityBadge score={product.sustainabilityScore} />
                      </div>
                      <p className="text-xs text-forest-800 font-medium mb-1">
                        <CheckCircle2 className="h-3.5 w-3.5 inline mr-1 -mt-0.5" />
                        {reason}
                      </p>
                      <p className="text-xs text-charcoal-500">
                        {product.category?.name} • Material: {product.material} • Stock:{' '}
                        {product.stock}
                      </p>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 shrink-0">
                      <span className="text-base font-bold text-forest-900">
                        {formatINR(product.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          addProduct(product, 1);
                          toast.success(`Added "${product.name}" to your hamper.`);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-forest-800/30 text-forest-800 hover:bg-sage-50 text-xs font-semibold"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Item</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-cream-200 p-8 text-center space-y-2">
              <div className="h-12 w-12 rounded-2xl bg-sage-50 text-forest-800 flex items-center justify-center mx-auto mb-2">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-charcoal-900">
                Submit Your Requirements to See Curated Matches
              </h3>
              <p className="text-sm text-charcoal-500 max-w-md mx-auto">
                Our recommendation engine evaluates product prices, available bulk stock,
                customization readiness, and sustainability ratings across our active catalogue.
              </p>
            </div>
          )}

          {/* Past Recommendations */}
          {history.length > 0 && (
            <div className="bg-white rounded-2xl border border-cream-200 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-charcoal-900">
                <History className="h-4 w-4 text-forest-700" />
                <span>Recent Gifting Analyses</span>
              </div>
              <div className="divide-y divide-cream-100">
                {history.slice(0, 4).map((rec) => (
                  <div
                    key={rec._id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-charcoal-900">
                        {rec.requirements.occasion} ({rec.requirements.recipients} recipients)
                      </p>
                      <p className="text-charcoal-500">
                        {rec.recommendedItems?.length || 0} items • Est.{' '}
                        {formatINR(rec.estimatedPrice)} per hamper
                      </p>
                    </div>
                    <span className="text-charcoal-400">{formatDate(rec.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </UserDashboardShell>
  );
};

export default RecommendationsPage;
