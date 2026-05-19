import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/solid';
import { ShieldCheckIcon, BoltIcon } from '@heroicons/react/24/outline';

const PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 499,
    duration: '1 Month',
    slots: 1,
    icon: '🌱',
    features: [
      { text: '1 featured listing slot', included: true },
      { text: 'Top of search results', included: true },
      { text: 'Featured badge on listing', included: true },
      { text: 'Email support', included: true },
      { text: 'Multiple listing slots', included: false },
      { text: 'Analytics dashboard', included: false },
    ],
    popular: false,
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 1299,
    duration: '3 Months',
    slots: 3,
    icon: '🚀',
    features: [
      { text: '3 featured listing slots', included: true },
      { text: 'Top of search results', included: true },
      { text: 'Featured badge on listings', included: true },
      { text: 'Priority support', included: true },
      { text: 'Analytics dashboard', included: true },
      { text: 'Unlimited slots', included: false },
    ],
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 3999,
    duration: '1 Year',
    slots: '∞',
    icon: '👑',
    features: [
      { text: 'Unlimited featured slots', included: true },
      { text: 'Top of search results', included: true },
      { text: 'Featured badge on all listings', included: true },
      { text: 'Dedicated support', included: true },
      { text: 'Analytics dashboard', included: true },
      { text: 'TIN verification priority', included: true },
    ],
    popular: false,
  },
];

const FAQ = [
  { q: 'What is a featured listing?', a: 'Featured listings appear at the top of all search results with a gold "Featured" badge, giving them maximum visibility to buyers and renters.' },
  { q: 'How does payment work?', a: "Payments are processed securely via Chapa in Ethiopian Birr (ETB). You'll be redirected to Chapa's secure checkout page." },
  { q: 'Can I cancel my plan?', a: 'Plans are non-refundable but you can let them expire naturally. Your featured status remains active until the expiry date.' },
  { q: 'What happens when my plan expires?', a: "You'll receive an email 7 days before expiry. After expiry, your listings remain active but lose featured placement." },
  { q: 'Can I upgrade mid-plan?', a: 'Yes! You can upgrade at any time. The new plan activates immediately after payment.' },
];

export default function Pricing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

  const handleSubscribe = async (planId) => {
    if (!user) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }
    if (user.role !== 'agent') {
      toast.error('Only agents can subscribe. Register as an agent first.');
      return;
    }
    setLoading(planId);
    try {
      const res = await api.post('/payments/initiate', { plan: planId });
      if (res.data.checkoutUrl) {
        window.location.href = res.data.checkoutUrl;
      } else {
        toast.error('Could not get checkout URL. Check Chapa configuration.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to initiate payment';
      toast.error(msg);
      console.error('Payment error:', err.response?.data);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen">

      {/* ── Header ── */}
      <section className="relative bg-navy-light py-16 overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-gold/5 rounded-full blur-3xl" />
        <div className="page-container text-center relative z-10">
          <p className="tag mb-3">Featured Listing Plans</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Simple, Transparent{' '}
            <span className="bg-gradient-to-r from-gold to-yellow-300 bg-clip-text text-transparent">
              Pricing
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Boost your listings to the top of search results. Reach more buyers and renters across Ethiopia.
          </p>

          {/* Active plan badge */}
          {user?.featuredPlan?.expiresAt && new Date(user.featuredPlan.expiresAt) > new Date() && (
            <div className="inline-flex items-center gap-2 bg-emerald/10 border border-emerald/30 text-emerald px-4 py-2 rounded-full mt-6 text-sm font-medium">
              ✓ Active {user.featuredPlan.plan} plan — expires {new Date(user.featuredPlan.expiresAt).toLocaleDateString()}
            </div>
          )}
        </div>
      </section>

      {/* ── Plans ── */}
      <section className="section-padding">
        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {PLANS.map(plan => (
              <div key={plan.id} className={`relative rounded-xl border p-8 transition-all ${
                plan.popular
                  ? 'bg-gold/5 border-gold shadow-lg shadow-gold/20 scale-105'
                  : 'card-dark hover:border-gold/40'
              }`}>
                {/* Popular badge */}
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-gold text-white text-xs font-bold px-4 py-1.5 rounded-full">
                      ⭐ Most Popular
                    </span>
                  </div>
                )}

                {/* Plan header */}
                <div className="text-4xl mb-4">{plan.icon}</div>
                <h3 className="font-heading text-2xl font-bold text-white mb-1">{plan.name}</h3>
                <p className="text-gray-400 text-sm mb-6">{plan.duration}</p>

                {/* Price */}
                <div className="mb-6">
                  <span className="font-heading text-5xl font-bold text-gold">
                    {plan.price.toLocaleString()}
                  </span>
                  <span className="text-gray-400 ml-2 text-sm">ETB</span>
                </div>

                {/* Slots */}
                <div className="flex items-center gap-3 bg-navy-light rounded-lg px-4 py-3 mb-6">
                  <span className="text-2xl">{typeof plan.slots === 'number' ? '📦' : '♾️'}</span>
                  <div>
                    <p className="text-white font-semibold text-sm">
                      {plan.slots} featured slot{plan.slots !== 1 ? 's' : ''}
                    </p>
                    <p className="text-gray-400 text-xs">listing visibility boost</p>
                  </div>
                </div>

                {/* Features */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f.text} className={`flex items-center gap-3 text-sm ${f.included ? 'text-gray-300' : 'text-gray-600'}`}>
                      {f.included
                        ? <CheckIcon className="h-4 w-4 text-emerald flex-shrink-0" />
                        : <XMarkIcon className="h-4 w-4 text-gray-600 flex-shrink-0" />}
                      {f.text}
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={loading === plan.id}
                  className={`w-full py-3 rounded-lg font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                    plan.popular
                      ? 'bg-gold hover:bg-gold-dark text-white shadow-lg shadow-gold/20'
                      : 'border border-gold text-gold hover:bg-gold hover:text-white'
                  }`}>
                  {loading === plan.id ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : !user ? 'Login to Subscribe'
                    : user.role !== 'agent' ? 'Register as Agent'
                    : 'Get Started'}
                </button>
              </div>
            ))}
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap justify-center gap-8 mt-12">
            {[
              { icon: <ShieldCheckIcon className="h-5 w-5 text-emerald" />, text: 'Secure Chapa Payments' },
              { icon: <BoltIcon className="h-5 w-5 text-gold" />, text: 'Instant Activation' },
              { icon: <span>📧</span>, text: 'Email Receipt Included' },
              { icon: <span>🔄</span>, text: 'Auto-expiry Notifications' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-gray-400 text-sm">
                {item.icon} {item.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Free tier callout ── */}
      <section className="py-12 bg-navy-light">
        <div className="page-container max-w-3xl mx-auto">
          <div className="card-dark p-8 rounded-xl text-center border border-gold/20">
            <p className="text-4xl mb-4">🎁</p>
            <h3 className="font-heading text-2xl font-bold text-white mb-3">
              Start Free — No Credit Card Needed
            </h3>
            <p className="text-gray-400 mb-6">
              Every agent gets <strong className="text-white">1 free listing</strong> to get started.
              Upgrade only when you need more reach.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/register" className="btn-primary">Create Free Account</Link>
              <Link to="/search" className="btn-secondary">Browse Properties</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="section-padding">
        <div className="page-container max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <p className="tag mb-2">Got Questions?</p>
            <h2 className="section-title">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQ.map((item, i) => (
              <div key={i} className="card-dark rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-white/5 transition-colors">
                  <span className="text-white font-medium text-sm pr-4">{item.q}</span>
                  <span className={`text-gold text-xl font-light flex-shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-45' : ''}`}>
                    +
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-gray-400 text-sm leading-relaxed border-t border-navy-light pt-4">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Chapa note ── */}
      <section className="pb-12">
        <div className="page-container max-w-3xl mx-auto text-center">
          <p className="text-gray-500 text-sm">
            Payments are processed securely via{' '}
            <span className="text-gold font-semibold">Chapa</span> in Ethiopian Birr (ETB).
            All plans include automatic expiry notifications 7 days before renewal.
          </p>
        </div>
      </section>

    </div>
  );
}
