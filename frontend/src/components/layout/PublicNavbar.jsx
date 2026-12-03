import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Leaf, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PublicNavbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin, user } = useAuth();
  const navigate = useNavigate();

  const navLinkCls = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-forest-800 font-semibold' : 'text-charcoal-700 hover:text-forest-800'
    }`;

  const dashboardPath = isAdmin ? '/admin' : '/dashboard';

  const handleHowItWorksClick = (e) => {
    setMobileOpen(false);
    if (window.location.pathname === '/') {
      e.preventDefault();
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#how-it-works');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-cream-50/95 backdrop-blur border-b border-cream-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-forest-800 text-cream-50 flex items-center justify-center shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-forest-900 block leading-none">
              EcoGift AI
            </span>
            <span className="text-[11px] text-charcoal-500 hidden sm:block">
              Corporate Gifting Platform
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          <NavLink to="/" end className={navLinkCls}>
            Home
          </NavLink>
          <NavLink to="/explore" className={navLinkCls}>
            Explore Gifts
          </NavLink>
          <a
            href="/#how-it-works"
            onClick={handleHowItWorksClick}
            className="text-sm font-medium text-charcoal-700 hover:text-forest-800 transition-colors"
          >
            How It Works
          </a>
          <NavLink to="/about" className={navLinkCls}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkCls}>
            Contact
          </NavLink>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to={dashboardPath}
              className="px-4 py-2 rounded-lg bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold transition-colors"
            >
              {isAdmin ? 'Admin Portal' : `${user?.name?.split(' ')[0] || 'My'} Dashboard`}
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-forest-800 hover:bg-sage-50 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="lg:hidden p-2 rounded-lg text-charcoal-700 hover:bg-cream-100"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-cream-200 bg-cream-50 px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2.5">
            <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-1">
              Home
            </Link>
            <Link
              to="/explore"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium py-1"
            >
              Explore Gifts
            </Link>
            <a
              href="/#how-it-works"
              onClick={handleHowItWorksClick}
              className="text-sm font-medium py-1"
            >
              How It Works
            </a>
            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium py-1"
            >
              About
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium py-1"
            >
              Contact
            </Link>
          </div>
          <div className="pt-3 border-t border-cream-200 flex flex-col gap-2">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg bg-forest-800 text-cream-50 text-sm font-semibold"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg border border-forest-800 text-forest-800 text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-forest-800 text-cream-50 text-sm font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
