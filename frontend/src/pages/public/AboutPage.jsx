import { Link } from 'react-router-dom';
import { Leaf, Recycle, HeartHandshake, ArrowRight } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

const AboutPage = () => (
  <div className="min-h-screen flex flex-col bg-cream-50">
    <PublicNavbar />

    <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <section className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
          About EcoGift AI
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest-900">
          Making Corporate Appreciation Meaningful and Planet-Positive
        </h1>
        <p className="text-base text-charcoal-700 leading-relaxed max-w-3xl">
          EcoGift AI was created to help organizations move away from disposable promotional
          merchandise toward lasting, responsibly crafted corporate gifts. From employee welcome
          kits to executive client hampers, we combine intelligent curation with transparent material
          sourcing.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Leaf,
            title: 'Responsible Materials',
            desc: 'Every item in our catalogue is evaluated on material origin, durability, and end-of-life recyclability.',
          },
          {
            icon: Recycle,
            title: 'Zero-Plastic Packaging',
            desc: 'Hampers ship in FSC-aligned recycled kraft boxes printed with soy-based inks and paper cushioning.',
          },
          {
            icon: HeartHandshake,
            title: 'Artisan & Small-Maker Support',
            desc: 'Many of our botanical, ceramic, and jute collections partner directly with regional craftspeople.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-2xl border border-cream-200 p-6">
              <div className="h-10 w-10 rounded-xl bg-sage-50 text-forest-800 flex items-center justify-center mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-charcoal-900 mb-2">{card.title}</h2>
              <p className="text-sm text-charcoal-500 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </section>

      <section className="bg-forest-800 text-cream-50 rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-serif text-2xl font-bold mb-1">
            Ready to curate your next corporate gifting campaign?
          </h2>
          <p className="text-sm text-sage-200/85">
            Create an organization account to unlock smart gift recommendations and instant PDF
            quotations.
          </p>
        </div>
        <Link
          to="/register"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-white text-sm font-semibold shrink-0 transition-colors"
        >
          <span>Get Started</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </main>

    <PublicFooter />
  </div>
);

export default AboutPage;
