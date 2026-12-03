import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PublicNavbar from '../../components/layout/PublicNavbar';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { loginAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Administrator email and password are required.');
      return;
    }
    setSubmitting(true);
    try {
      await loginAdmin({ email: email.trim(), password });
      toast.success('Signed in to EcoGift AI Admin Console.');
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-cream-200 p-7 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="h-11 w-11 rounded-2xl bg-forest-900 text-gold-500 flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-charcoal-900">
              Administrator Portal
            </h1>
            <p className="text-xs text-charcoal-500 mt-1">
              Restricted sign-in for EcoGift AI operations and inventory managers.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-charcoal-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-cream-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/30"
                  placeholder="admin@ecogift.ai"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-charcoal-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-cream-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/30"
                  placeholder="Enter administrator password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-cream-50 text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {submitting ? 'Verifying...' : 'Sign In as Administrator'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-cream-100 text-center text-xs text-charcoal-500">
            Looking for the customer portal?{' '}
            <Link to="/login" className="font-semibold text-forest-800 hover:underline">
              Corporate Customer Login
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLoginPage;
