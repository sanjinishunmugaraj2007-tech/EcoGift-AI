import { Link } from 'react-router-dom';
import { Leaf, Mail, Phone, MapPin } from 'lucide-react';

const PublicFooter = () => (
  <footer className="bg-forest-900 text-cream-100 border-t border-forest-800">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      <div>
        <div className="flex items-center gap-2.5 mb-3">
          <div className="h-8 w-8 rounded-lg bg-sage-400/20 text-sage-200 flex items-center justify-center">
            <Leaf className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-cream-50">EcoGift AI</span>
        </div>
        <p className="text-sm text-sage-200/80 leading-relaxed">
          Thoughtful Gifting. Sustainable Impact. Helping forward-thinking organizations curate
          memorable, planet-conscious corporate gifts.
        </p>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-500 mb-3">
          Platform
        </h3>
        <ul className="space-y-2 text-sm text-cream-100/85">
          <li>
            <Link to="/explore" className="hover:text-white transition-colors">
              Explore Gifts
            </Link>
          </li>
          <li>
            <Link to="/about" className="hover:text-white transition-colors">
              About EcoGift AI
            </Link>
          </li>
          <li>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact Sales
            </Link>
          </li>
          <li>
            <Link to="/register" className="hover:text-white transition-colors">
              Corporate Sign Up
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-500 mb-3">
          Portals
        </h3>
        <ul className="space-y-2 text-sm text-cream-100/85">
          <li>
            <Link to="/login" className="hover:text-white transition-colors">
              Corporate Customer Login
            </Link>
          </li>
          <li>
            <Link to="/admin/login" className="hover:text-white transition-colors">
              Administrator Portal
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-500 mb-3">
          Contact
        </h3>
        <ul className="space-y-2.5 text-sm text-cream-100/85">
          <li className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-sage-400 shrink-0" />
            <span>concierge@ecogift.ai</span>
          </li>
          <li className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-sage-400 shrink-0" />
            <span>+91 80 4120 9800</span>
          </li>
          <li className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-sage-400 shrink-0 mt-0.5" />
            <span>Indiranagar, Bengaluru, Karnataka 560038</span>
          </li>
        </ul>
      </div>
    </div>

    <div className="border-t border-forest-800/80 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-sage-200/70">
        <p>© {new Date().getFullYear()} EcoGift AI. All rights reserved.</p>
        <p>Plastic-free corporate gifting & bulk fulfillment.</p>
      </div>
    </div>
  </footer>
);

export default PublicFooter;
