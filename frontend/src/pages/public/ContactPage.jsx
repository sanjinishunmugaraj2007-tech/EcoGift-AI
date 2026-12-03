import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import { useToast } from '../../context/ToastContext';

const ContactPage = () => {
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    hampers: '50-200',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const toast = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in your name, email, and inquiry details.');
      return;
    }
    setSubmitted(true);
    toast.success('Inquiry received! Our corporate gifting team will reach out shortly.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <PublicNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-forest-700 mb-1">
                Corporate Concierge
              </p>
              <h1 className="font-serif text-3xl font-bold text-forest-900">Get in Touch</h1>
              <p className="text-sm text-charcoal-600 mt-2 leading-relaxed">
                Planning an enterprise rollout, multi-location delivery, or custom branded packaging?
                Our corporate specialists are happy to assist.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-cream-200 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-forest-700 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-charcoal-500">Email</p>
                  <p className="text-sm font-medium text-charcoal-900">concierge@ecogift.ai</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-forest-700 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-charcoal-500">Corporate Desk</p>
                  <p className="text-sm font-medium text-charcoal-900">+91 80 4120 9800</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-forest-700 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-charcoal-500">Studio & Fulfillment</p>
                  <p className="text-sm font-medium text-charcoal-900">
                    100 Feet Road, Indiranagar, Bengaluru 560038
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-cream-200 p-6 sm:p-8 shadow-xs">
              {submitted ? (
                <div className="text-center py-10 space-y-3">
                  <div className="h-12 w-12 rounded-full bg-sage-100 text-forest-800 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h2 className="text-xl font-bold text-charcoal-900">Thank You for Reaching Out</h2>
                  <p className="text-sm text-charcoal-500 max-w-md mx-auto">
                    We have noted your requirements for {form.company || 'your team'}. A dedicated
                    gifting advisor will respond within 1 business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({ name: '', company: '', email: '', hampers: '50-200', message: '' });
                    }}
                    className="mt-2 px-4 py-2 rounded-xl border border-cream-200 text-sm font-semibold text-forest-800 hover:bg-cream-50"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/30"
                        placeholder="Priya Sharma"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/30"
                        placeholder="Acme Technologies"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/30"
                        placeholder="priya@company.com"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                        Estimated Volume
                      </label>
                      <select
                        value={form.hampers}
                        onChange={(e) => setForm({ ...form, hampers: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/30"
                      >
                        <option value="1-49">Under 50 hampers</option>
                        <option value="50-200">50 – 200 hampers</option>
                        <option value="200+">200+ hampers</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      How can we help? *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-cream-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/30"
                      placeholder="Share your occasion, target delivery timeline, or branding preferences..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-50 text-sm font-semibold transition-colors"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};

export default ContactPage;
