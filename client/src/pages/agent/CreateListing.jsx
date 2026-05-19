import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ETHIOPIAN_REGIONS, CITIES_BY_REGION, PROPERTY_TYPES, PROPERTY_STATUSES, AMENITIES_LIST } from '../../utils/formatETB';
import { CloudArrowUpIcon, XMarkIcon, LockClosedIcon, StarIcon, CheckIcon } from '@heroicons/react/24/outline';
import Spinner from '../../components/common/Spinner';

const STEPS = ['Details', 'Location', 'Media', 'Preview'];

export default function CreateListing() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [checkingQuota, setCheckingQuota] = useState(true);
  const [quota, setQuota] = useState(null); // { used, limit, hasPaidPlan, canAddMore }
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);

  const [form, setForm] = useState({
    title: '', description: '', price: '', propertyType: 'apartment', status: 'for_sale',
    bedrooms: '', bathrooms: '', area: '', amenities: [],
    videoTourUrl: '',
    region: '', city: '', subCity: '', address: '',
    lat: '', lng: '',
  });

  // Check listing quota on mount
  useEffect(() => {
    api.get('/properties/agent/my-listings?limit=1')
      .then(res => setQuota(res.data.quota))
      .catch(() => setQuota({ canAddMore: true }))
      .finally(() => setCheckingQuota(false));
  }, []);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    if (imageFiles.length + files.length > 20) { toast.error('Max 20 images'); return; }
    setImageFiles(prev => [...prev, ...files]);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreviews(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (i) => {
    setImageFiles(prev => prev.filter((_, idx) => idx !== i));
    setImagePreviews(prev => prev.filter((_, idx) => idx !== i));
  };

  const toggleAmenity = (a) => {
    set('amenities', form.amenities.includes(a)
      ? form.amenities.filter(x => x !== a)
      : [...form.amenities, a]);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.description || !form.price || !form.region || !form.city) {
      toast.error('Please fill all required fields'); return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'amenities') formData.append(k, JSON.stringify(v));
        else if (['lat', 'lng'].includes(k)) return;
        else formData.append(k, v);
      });
      formData.append('location', JSON.stringify({
        region: form.region, city: form.city, subCity: form.subCity,
        address: form.address,
        coordinates: form.lat && form.lng ? { lat: Number(form.lat), lng: Number(form.lng) } : undefined,
      }));
      imageFiles.forEach(f => formData.append('images', f));

      await api.post('/properties', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Listing created! Pending admin verification.');
      navigate('/agent/dashboard');
    } catch (err) {
      const data = err.response?.data;
      if (data?.requiresUpgrade) {
        toast.error('Free plan limit reached. Redirecting to pricing...');
        setTimeout(() => navigate('/pricing'), 1500);
      } else {
        toast.error(data?.message || 'Failed to create listing');
      }
    } finally {
      setLoading(false);
    }
  };

  const cities = CITIES_BY_REGION[form.region] || [];

  // ── Loading quota check ──────────────────────────────
  if (checkingQuota) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  // ── Upgrade wall ─────────────────────────────────────
  if (!quota?.canAddMore) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="card-dark rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-gold-dark to-gold p-8 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <LockClosedIcon className="h-8 w-8 text-white" />
            </div>
            <h2 className="font-heading text-3xl font-bold text-white mb-2">Free Plan Limit Reached</h2>
            <p className="text-white/80">You've used your 1 free listing slot</p>
          </div>

          {/* Body */}
          <div className="p-8">
            <div className="flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-8">
              <span className="text-2xl">📊</span>
              <div>
                <p className="text-white font-semibold">Current Usage</p>
                <p className="text-gray-400 text-sm">
                  {quota?.used} listing used · Free plan allows <strong className="text-white">1 listing</strong>
                </p>
              </div>
            </div>

            <h3 className="font-heading text-xl font-semibold text-white mb-6 text-center">
              Upgrade to add more listings
            </h3>

            {/* Plans */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {[
                { name: 'Basic', price: '499', duration: '1 month', slots: '1 extra slot', popular: false },
                { name: 'Professional', price: '1,299', duration: '3 months', slots: '3 slots', popular: true },
                { name: 'Enterprise', price: '3,999', duration: '1 year', slots: 'Unlimited', popular: false },
              ].map(plan => (
                <div key={plan.name} className={`relative rounded-xl p-5 border text-center transition-all ${
                  plan.popular
                    ? 'border-gold bg-gold/10 shadow-lg shadow-gold/20'
                    : 'border-navy-light hover:border-gold/50'
                }`}>
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-gold text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                        <StarIcon className="h-3 w-3" /> Popular
                      </span>
                    </div>
                  )}
                  <p className="text-white font-semibold mb-1">{plan.name}</p>
                  <p className="font-heading text-2xl font-bold text-gold mb-1">{plan.price} <span className="text-sm font-normal text-gray-400">ETB</span></p>
                  <p className="text-gray-400 text-xs mb-3">{plan.duration}</p>
                  <p className="text-emerald text-sm font-medium flex items-center justify-center gap-1">
                    <CheckIcon className="h-4 w-4" /> {plan.slots}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/pricing" className="btn-primary flex-1 text-center text-lg py-4">
                🚀 Upgrade Now
              </Link>
              <button onClick={() => navigate('/agent/dashboard')} className="btn-secondary flex-1 text-center">
                Back to Dashboard
              </button>
            </div>

            <p className="text-center text-gray-500 text-xs mt-4">
              Payments secured by <span className="text-gold">Chapa</span> · Cancel anytime
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Create listing form ───────────────────────────────
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Create New Listing</h1>
          {quota && (
            <p className="text-gray-400 text-sm mt-1">
              {quota.hasPaidPlan
                ? <span className="text-emerald">✓ Paid plan active — unlimited listings</span>
                : <span>Free plan · <strong className="text-white">1</strong> listing used · <strong className="text-gold">1</strong> free slot remaining</span>
              }
            </p>
          )}
        </div>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
              i < step ? 'bg-gold text-white' :
              i === step ? 'bg-gold text-white ring-4 ring-gold/30' :
              'bg-navy-card border border-navy-light text-gray-400'
            }`}>
              {i < step ? <CheckIcon className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`ml-2 text-sm hidden sm:block font-medium ${i === step ? 'text-gold' : i < step ? 'text-gray-300' : 'text-gray-500'}`}>{s}</span>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-3 transition-colors ${i < step ? 'bg-gold' : 'bg-navy-light'}`} />
            )}
          </div>
        ))}
      </div>

      <div className="card-dark p-6 sm:p-8 rounded-2xl">
        {/* Step 0: Details */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <label className="label">Title *</label>
              <input className="input" placeholder="e.g. Luxury Villa in Bole" value={form.title} onChange={e => set('title', e.target.value)} />
            </div>
            <div>
              <label className="label">Description *</label>
              <textarea className="input min-h-[120px] resize-none" placeholder="Describe the property in detail..." value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Property Type *</label>
                <select className="input" value={form.propertyType} onChange={e => set('propertyType', e.target.value)}>
                  {PROPERTY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Status *</label>
                <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                  {PROPERTY_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Price (ETB) *</label>
              <input type="number" className="input" placeholder="e.g. 5000000" value={form.price} onChange={e => set('price', e.target.value)} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="label">Bedrooms</label>
                <input type="number" className="input" min="0" placeholder="0" value={form.bedrooms} onChange={e => set('bedrooms', e.target.value)} />
              </div>
              <div>
                <label className="label">Bathrooms</label>
                <input type="number" className="input" min="0" placeholder="0" value={form.bathrooms} onChange={e => set('bathrooms', e.target.value)} />
              </div>
              <div>
                <label className="label">Area (sqm)</label>
                <input type="number" className="input" min="0" placeholder="0" value={form.area} onChange={e => set('area', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="label">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {AMENITIES_LIST.map(a => (
                  <button key={a} type="button" onClick={() => toggleAmenity(a)}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                      form.amenities.includes(a)
                        ? 'bg-gold border-gold text-white shadow-md shadow-gold/20'
                        : 'border-navy-light text-gray-400 hover:border-gold hover:text-gold'
                    }`}>
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Location */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Region *</label>
                <select className="input" value={form.region} onChange={e => { set('region', e.target.value); set('city', ''); }}>
                  <option value="">Select Region</option>
                  {ETHIOPIAN_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="label">City *</label>
                <select className="input" value={form.city} onChange={e => set('city', e.target.value)} disabled={!form.region}>
                  <option value="">Select City</option>
                  {cities.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Sub-City / Woreda</label>
              <input className="input" placeholder="e.g. Bole, Kirkos" value={form.subCity} onChange={e => set('subCity', e.target.value)} />
            </div>
            <div>
              <label className="label">Street Address</label>
              <input className="input" placeholder="e.g. Near Edna Mall" value={form.address} onChange={e => set('address', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Latitude (optional)</label>
                <input type="number" step="any" className="input" placeholder="e.g. 9.0192" value={form.lat} onChange={e => set('lat', e.target.value)} />
              </div>
              <div>
                <label className="label">Longitude (optional)</label>
                <input type="number" step="any" className="input" placeholder="e.g. 38.7525" value={form.lng} onChange={e => set('lng', e.target.value)} />
              </div>
            </div>
            <p className="text-gray-500 text-xs bg-navy-light rounded-lg p-3">
              💡 Tip: Open Google Maps, right-click your property location, and copy the coordinates.
            </p>
          </div>
        )}

        {/* Step 2: Media */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="label">Property Images (max 20, 5MB each)</label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-navy-light hover:border-gold rounded-2xl p-10 cursor-pointer transition-all hover:bg-gold/5">
                <CloudArrowUpIcon className="h-12 w-12 text-gray-400 mb-3" />
                <p className="text-white font-medium">Click to upload or drag & drop</p>
                <p className="text-gray-500 text-sm mt-1">JPEG, PNG, WebP · Max 5MB each</p>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImages} />
              </label>
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-3">
                  {imagePreviews.map((src, i) => (
                    <div key={i} className="relative group">
                      <img src={src} alt="" className="w-full h-24 object-cover rounded-xl" />
                      <button onClick={() => removeImage(i)}
                        className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center shadow-md transition-colors">
                        <XMarkIcon className="h-3.5 w-3.5 text-white" />
                      </button>
                      {i === 0 && (
                        <span className="absolute bottom-1 left-1 text-xs bg-gold text-white px-1.5 py-0.5 rounded font-medium">Main</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="label">Video Tour URL (YouTube or 360°)</label>
              <input className="input" placeholder="https://youtube.com/watch?v=..." value={form.videoTourUrl} onChange={e => set('videoTourUrl', e.target.value)} />
            </div>
          </div>
        )}

        {/* Step 3: Preview */}
        {step === 3 && (
          <div className="space-y-5">
            <h3 className="font-heading text-xl text-white mb-4">Review Your Listing</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Title', form.title], ['Type', form.propertyType], ['Status', form.status],
                ['Price', `${Number(form.price).toLocaleString()} ETB`],
                ['Bedrooms', form.bedrooms || '—'], ['Bathrooms', form.bathrooms || '—'],
                ['Area', form.area ? `${form.area} sqm` : '—'],
                ['Region', form.region], ['City', form.city],
                ['Images', `${imageFiles.length} uploaded`],
              ].map(([k, v]) => (
                <div key={k} className="bg-navy-light rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">{k}</p>
                  <p className="text-white font-medium truncate">{v}</p>
                </div>
              ))}
            </div>
            {form.amenities.length > 0 && (
              <div>
                <p className="text-gray-400 text-xs mb-2">Amenities ({form.amenities.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {form.amenities.map(a => (
                    <span key={a} className="text-xs bg-gold/20 text-gold px-2.5 py-1 rounded-full">{a}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-start gap-3">
              <span className="text-xl">⚠️</span>
              <p className="text-yellow-300 text-sm">
                Your listing will be reviewed by an admin before appearing in public search results. This usually takes less than 24 hours.
              </p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-navy-light">
          <button onClick={() => setStep(s => s - 1)} disabled={step === 0}
            className="btn-secondary disabled:opacity-30 disabled:cursor-not-allowed">
            ← Back
          </button>
          {step < STEPS.length - 1 ? (
            <button onClick={() => setStep(s => s + 1)} className="btn-primary">
              Next →
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary min-w-[140px]">
              {loading ? (
                <span className="flex items-center gap-2 justify-center">
                  <Spinner size="sm" /> Submitting...
                </span>
              ) : 'Submit Listing ✓'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
