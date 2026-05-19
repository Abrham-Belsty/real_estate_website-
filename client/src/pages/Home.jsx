import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import PropertyCard from '../components/property/PropertyCard';
import PropertyCardSkeleton from '../components/property/PropertyCardSkeleton';
import ComparisonTray from '../components/comparison/ComparisonTray';
import { ETHIOPIAN_REGIONS } from '../utils/formatETB';
import { MagnifyingGlassIcon, ArrowRightIcon, StarIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

const QUICK_TYPES = [
  { label: 'Villas', value: 'villa', icon: '🏡' },
  { label: 'Apartments', value: 'apartment', icon: '🏢' },
  { label: 'Land', value: 'land', icon: '🌿' },
  { label: 'Commercial', value: 'commercial', icon: '🏪' },
];

const FEATURES = [
  { icon: '🔍', title: 'Advanced Search', desc: 'Filter by price, location, type, bedrooms and more' },
  { icon: '✅', title: 'Verified Listings', desc: 'Every property reviewed and approved by our team' },
  { icon: '🗺️', title: 'Interactive Maps', desc: 'See properties on a live map with neighborhood info' },
  { icon: '💰', title: 'Mortgage Calculator', desc: 'Calculate monthly payments in ETB instantly' },
  { icon: '📱', title: 'WhatsApp Connect', desc: 'Contact agents directly via WhatsApp' },
  { icon: '⚖️', title: 'Compare Tool', desc: 'Compare up to 4 properties side by side' },
];

const TESTIMONIALS = [
  { name: 'Selam Tesfaye', role: 'Property Buyer', text: 'Found my dream villa in Bole within a week. The platform is incredibly easy to use!', avatar: 'S' },
  { name: 'Dawit Haile', role: 'Real Estate Agent', text: 'My listings get 3x more views since I started using the featured plan. Best investment!', avatar: 'D' },
  { name: 'Meron Alemu', role: 'Property Renter', text: 'The mortgage calculator helped me plan my budget perfectly. Highly recommended.', avatar: 'M' },
];

export default function Home() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [stats, setStats] = useState({ listings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/search?sort=newest&limit=12')
      .then(res => {
        const all = res.data.properties || [];
        setFeatured(all.filter(p => p.isFeatured).slice(0, 6));
        setRecent(all.slice(0, 8));
        setStats({ listings: res.data.total });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (selectedRegion) params.set('region', selectedRegion);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy-light to-navy-card" />
        <div className="absolute inset-0 opacity-15"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-transparent to-transparent" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />

        <div className="relative page-container w-full py-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-gold/10 border border-gold/30 text-gold text-sm font-medium px-4 py-2 rounded-full mb-6">
              <StarIcon className="h-4 w-4" />
              Ethiopia's #1 Real Estate Platform
            </div>

            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Find Your Perfect<br />
              <span className="bg-gradient-to-r from-gold to-yellow-300 bg-clip-text text-transparent">
                Property in Ethiopia
              </span>
            </h1>
            <p className="text-gray-300 text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
              Browse thousands of verified villas, apartments, land and commercial properties across all Ethiopian regions.
            </p>

            {/* Search Box */}
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-2 shadow-2xl">
                <div className="flex-1 flex items-center gap-2 bg-white/10 rounded-xl px-4 py-3">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  <input type="text" placeholder="Search by city, region, neighborhood or title..."
                    className="flex-1 bg-transparent outline-none text-white placeholder-gray-400 text-sm"
                    value={keyword} onChange={e => setKeyword(e.target.value)} />
                </div>
                <select value={selectedRegion} onChange={e => setSelectedRegion(e.target.value)}
                  className="bg-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none border-0 cursor-pointer">
                  <option value="" className="bg-navy">All Regions</option>
                  {ETHIOPIAN_REGIONS.map(r => <option key={r} value={r} className="bg-navy">{r}</option>)}
                </select>
                <button type="submit" className="btn-primary rounded-xl px-6 py-3 text-sm whitespace-nowrap">
                  Search Now
                </button>
              </div>
            </form>

            {/* Quick type filters */}
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              {QUICK_TYPES.map(type => (
                <button key={type.value} onClick={() => navigate(`/search?propertyType=${type.value}`)}
                  className="flex items-center gap-2 bg-white/10 hover:bg-gold/20 border border-white/20 hover:border-gold text-white px-4 py-2.5 rounded-full text-sm font-medium transition-all hover:scale-105">
                  <span className="text-lg">{type.icon}</span> {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section className="bg-gold py-6">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: `${stats.listings.toLocaleString()}+`, label: 'Active Listings' },
              { value: '11', label: 'Regions Covered' },
              { value: '100%', label: 'Verified Properties' },
              { value: '24/7', label: 'Support Available' },
            ].map(s => (
              <div key={s.label}>
                <p className="font-heading text-3xl font-bold text-white">{s.value}</p>
                <p className="text-white/80 text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Properties ── */}
      <section className="section-padding">
        <div className="page-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="tag mb-2">Premium Listings</p>
              <h2 className="section-title">⭐ Featured Properties</h2>
              <p className="section-subtitle">Hand-picked premium listings from verified agents</p>
            </div>
            <Link to="/search" className="btn-secondary text-sm py-2.5 self-start sm:self-auto flex items-center gap-2">
              View All <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map(p => <PropertyCard key={p._id} property={p} />)}
            </div>
          ) : (
            <div className="text-center py-16 card-dark rounded-xl">
              <p className="text-5xl mb-4">🏠</p>
              <p className="text-white text-lg font-semibold mb-2">No featured listings yet</p>
              <p className="text-gray-400 mb-6">Be the first to feature your property</p>
              <Link to="/pricing" className="btn-primary">View Pricing Plans</Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Recent Properties ── */}
      <section className="section-padding bg-navy-light">
        <div className="page-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="tag mb-2">Just Added</p>
              <h2 className="section-title">🏠 Recent Listings</h2>
              <p className="section-subtitle">Newly added properties across Ethiopia</p>
            </div>
            <Link to="/search?sort=newest" className="btn-secondary text-sm py-2.5 self-start sm:self-auto flex items-center gap-2">
              View All <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array(8).fill(0).map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
          ) : recent.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recent.map(p => <PropertyCard key={p._id} property={p} />)}
            </div>
          ) : (
            <div className="text-center py-16 card-dark rounded-xl">
              <p className="text-5xl mb-4">🏗️</p>
              <p className="text-white text-lg font-semibold mb-2">No listings yet</p>
              <p className="text-gray-400 mb-6">Register as an agent to add the first listing</p>
              <Link to="/register" className="btn-primary">Become an Agent</Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="section-padding">
        <div className="page-container">
          <div className="text-center mb-12">
            <p className="tag mb-2">Why Choose Us</p>
            <h2 className="section-title">Everything You Need</h2>
            <p className="section-subtitle">Powerful tools to find, compare and secure your property</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="card-dark p-6 rounded-xl hover:border-gold/40 transition-all group">
                <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:bg-gold/20 transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-heading text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="section-padding bg-navy-light">
        <div className="page-container">
          <div className="text-center mb-12">
            <p className="tag mb-2">Reviews</p>
            <h2 className="section-title">What Our Users Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="card-dark p-6 rounded-xl">
                <div className="flex items-center gap-1 mb-4">
                  {Array(5).fill(0).map((_, i) => (
                    <StarIcon key={i} className="h-4 w-4 text-gold" style={{ fill: '#B8860B' }} />
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-navy-light">
                  <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{t.name}</p>
                    <p className="text-gray-400 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="section-padding">
        <div className="page-container">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <p className="tag mb-3">For Agents & Owners</p>
                <h2 className="font-heading text-4xl font-bold text-white mb-4">List Your Property Today</h2>
                <p className="text-gray-400 leading-relaxed mb-6">
                  Reach thousands of verified buyers and renters across Ethiopia. Get your first listing free, then upgrade for unlimited reach.
                </p>
                <ul className="space-y-3 mb-8">
                  {['1 free listing to get started', 'Featured plans from 499 ETB/month', 'Inquiry management dashboard', 'Admin-verified for trust'].map(item => (
                    <li key={item} className="flex items-center gap-3 text-gray-300 text-sm">
                      <CheckCircleIcon className="h-5 w-5 text-emerald flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link to="/register" className="btn-primary">Start Listing Free</Link>
                  <Link to="/pricing" className="btn-secondary">View Pricing</Link>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: '🏠', value: `${stats.listings}+`, label: 'Active Listings' },
                  { icon: '👁', value: '10K+', label: 'Monthly Views' },
                  { icon: '🤝', value: '500+', label: 'Successful Deals' },
                  { icon: '⭐', value: '4.9/5', label: 'Agent Rating' },
                ].map(s => (
                  <div key={s.label} className="card-dark p-5 rounded-xl text-center">
                    <p className="text-3xl mb-2">{s.icon}</p>
                    <p className="font-heading text-2xl font-bold text-gold">{s.value}</p>
                    <p className="text-gray-400 text-xs mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ComparisonTray />
    </div>
  );
}
