import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  FileText,
  Gift,
  Leaf,
  Package,
  ShieldCheck,
  Sparkles,
  Trees,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useHamper } from '../../context/HamperContext';
import { useToast } from '../../context/ToastContext';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import ProductCard from '../../components/products/ProductCard';
import ProductDetailModal from '../../components/products/ProductDetailModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Share your requirements',
    desc: 'Tell us your occasion, budget per hamper, recipient count, and sustainability priorities.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Discover personalized recommendations',
    desc: 'Receive smart, budget-aligned sustainable gift suggestions tailored to your teams and clients.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: 'Create your hamper',
    desc: 'Fine-tune items, quantities, greeting messages, and corporate logo branding in one builder.',
    icon: Gift,
  },
  {
    step: '04',
    title: 'Generate your quotation',
    desc: 'Download an executive PDF quotation immediately and place bulk orders with live tracking.',
    icon: FileText,
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      'Switching our annual welcome kits to EcoGift AI simplified procurement across three regional offices while staying within budget.',
    author: 'Ananya Deshmukh',
    role: 'People Operations Lead, Sample Enterprise',
  },
  {
    quote:
      'Having instant quotations with itemized eco scores made executive sign-off effortless for our festive client gifting.',
    author: 'Rohan Kulkarni',
    role: 'Procurement Manager, Sample Tech Corp',
  },
  {
    quote:
      'Our new hires genuinely loved the bamboo drinkware and cork journals—zero plastic waste from unboxing to desk.',
    author: 'Meera Nair',
    role: 'Workplace Experience Head, Sample FinServe',
  },
];

const LandingPage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const { isAuthenticated, isCustomer } = useAuth();
  const { addProduct } = useHamper();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get('/products?limit=6&sort=popularity&inStockOnly=true'),
          api.get('/categories'),
        ]);
        setFeaturedProducts(prodRes.data.data || []);
        setCategories(catRes.data.data || []);
      } catch {
        // Keep page clean if catalog is temporarily unavailable
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleAddToHamper = (product) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save items to your custom hamper.');
      navigate('/login');
      return;
    }
    if (!isCustomer) {
      toast.info('Switch to a customer account to build hampers.');
      return;
    }
    addProduct(product, 1);
    toast.success(`Added "${product.name}" to your hamper.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <PublicNavbar />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="relative overflow-hidden border-b border-cream-200 bg-gradient-to-br from-cream-50 via-sage-50/60 to-cream-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-100 text-forest-900 text-xs font-semibold border border-sage-200">
                <Leaf className="h-3.5 w-3.5 text-forest-700" />
                <span>Intelligent Sustainable Corporate Gifting</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-forest-900 leading-tight">
                Thoughtful Gifting. Sustainable Impact.
              </h1>

              <p className="text-base sm:text-lg text-charcoal-700 max-w-xl leading-relaxed">
                Discover, personalize and manage corporate gifts effortlessly. Curate plastic-free
                hampers, receive tailored gift suggestions, and generate instant bulk quotations.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold shadow-sm transition-colors"
                >
                  <span>Explore Gifts</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={isCustomer ? '/dashboard/hamper-builder' : '/register'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-cream-100 text-forest-900 border border-forest-800/20 text-sm font-semibold transition-colors"
                >
                  <Gift className="h-4 w-4 text-gold-600" />
                  <span>Create Your Hamper</span>
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap gap-6 text-xs sm:text-sm text-charcoal-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-forest-700" />
                  <span>100% Plastic-Free Packaging</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-forest-700" />
                  <span>Instant Bulk PDF Quotations</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-forest-700" />
                  <span>Custom Brand Logo Engraving</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-cream-200 p-6 shadow-md space-y-5">
                <div className="flex items-center justify-between border-b border-cream-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                      Curated Corporate Preview
                    </p>
                    <h2 className="text-lg font-bold text-charcoal-900 mt-0.5">
                      Executive Eco-Welcome Kit
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-forest-800 text-cream-50 text-xs font-semibold">
                    Eco Score 94/100
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    { name: 'Bamboo-Clad Vacuum Flask', mat: 'Moso Bamboo & Steel', price: '₹540' },
                    { name: 'Cork Hardcover A5 Notebook', mat: 'Natural Cork & Recycled Paper', price: '₹290' },
                    { name: 'Organic Cotton Conference Tote', mat: 'Unbleached Organic Cotton', price: '₹240' },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-cream-50 border border-cream-200/70"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-charcoal-900 truncate">{item.name}</p>
                        <p className="text-xs text-charcoal-500 truncate">{item.mat}</p>
                      </div>
                      <span className="text-sm font-bold text-forest-800 shrink-0">
                        {item.price}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex items-center justify-between text-xs text-charcoal-500">
                  <span>Volume pricing available for 50+ hampers</span>
                  <Link
                    to={isCustomer ? '/dashboard/recommendations' : '/login'}
                    className="font-semibold text-forest-800 hover:underline"
                  >
                    Try Smart Curation →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Featured Sustainable Products */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-forest-700 mb-1">
                Catalogue Highlights
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
                Featured Sustainable Products
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:text-forest-900"
            >
              <span>View Full Catalogue</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading sustainable gifts..." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onViewDetails={setSelectedProduct}
                  onAddToHamper={handleAddToHamper}
                />
              ))}
            </div>
          )}
        </section>

        {/* 3. Product Categories */}
        <section className="bg-white border-y border-cream-200 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest-700 mb-1">
                Thoughtful Collections
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
                Explore by Sustainable Category
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/explore?category=${cat._id}`}
                  className="group p-5 rounded-2xl bg-cream-50 hover:bg-sage-50 border border-cream-200 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="h-10 w-10 rounded-xl bg-white border border-cream-200 text-forest-800 flex items-center justify-center mb-3 group-hover:bg-forest-800 group-hover:text-cream-50 transition-colors">
                      <Package className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-charcoal-900 mb-1">{cat.name}</h3>
                    <p className="text-xs text-charcoal-500 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-cream-200/70 flex items-center justify-between text-xs font-semibold text-forest-800">
                    <span>{cat.productCount || 0} gifts</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 4. How It Works */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest-700 mb-1">
              Seamless Corporate Workflow
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
              How EcoGift AI Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white rounded-2xl border border-cream-200 p-6 shadow-xs flex flex-col"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-11 w-11 rounded-xl bg-sage-50 text-forest-800 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold text-gold-600 tracking-widest">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-charcoal-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-charcoal-500 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Why Choose EcoGift AI & 6. Sustainability Highlights */}
        <section className="bg-forest-900 text-cream-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-500">
                Why Choose EcoGift AI
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                Built for Enterprise Procurement & Planet-First Brands
              </h2>
              <p className="text-sm sm:text-base text-sage-200/85 leading-relaxed">
                Replace fragmented spreadsheets and generic plastic swag with transparent
                sustainability scoring, curated hampers, and reliable bulk fulfillment.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Transparent Eco Scoring',
                    desc: 'Every product carries a 0–100 sustainability rating and material breakdown.',
                  },
                  {
                    icon: Award,
                    title: 'Executive Branding',
                    desc: 'Add custom company logos, welcome cards, and bespoke packaging sleeves.',
                  },
                ].map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="p-4 rounded-2xl bg-forest-800/70 border border-forest-700"
                    >
                      <Icon className="h-5 w-5 text-gold-500 mb-2" />
                      <h3 className="text-sm font-semibold mb-1">{feat.title}</h3>
                      <p className="text-xs text-sage-200/80 leading-relaxed">{feat.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-forest-800/80 border border-forest-700 rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-sage-500/20 text-sage-200 flex items-center justify-center">
                  <Trees className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Sustainability Highlights</h3>
                  <p className="text-xs text-sage-200/75">
                    Design principles behind every EcoGift AI hamper
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: '100%', label: 'Plastic-Free Packaging Options' },
                  { value: '42+', label: 'Eco-Rated Corporate Products' },
                  { value: '75–98', label: 'Catalogue Eco Score Range' },
                  { value: 'Up to 10%', label: 'Bulk Volume Tier Savings' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-4 rounded-2xl bg-forest-900/60 border border-forest-700/80"
                  >
                    <p className="text-xl sm:text-2xl font-bold text-gold-500">{stat.value}</p>
                    <p className="text-xs text-sage-200/85 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Sample Customer Testimonials */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block px-3 py-1 rounded-full bg-cream-100 border border-cream-200 text-[11px] font-semibold text-charcoal-500 uppercase tracking-wider mb-2">
              Sample Client Feedback
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
              Designed for Modern Teams
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <blockquote
                key={t.author}
                className="bg-white rounded-2xl border border-cream-200 p-6 shadow-xs flex flex-col justify-between"
              >
                <p className="text-sm text-charcoal-700 leading-relaxed mb-5">“{t.quote}”</p>
                <footer className="pt-4 border-t border-cream-100">
                  <p className="text-sm font-semibold text-charcoal-900">{t.author}</p>
                  <p className="text-xs text-charcoal-500">{t.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />

      <ProductDetailModal
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        onAddToHamper={handleAddToHamper}
      />
    </div>
  );
};

export default LandingPage;
