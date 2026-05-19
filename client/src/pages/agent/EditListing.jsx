import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ETHIOPIAN_REGIONS, CITIES_BY_REGION, PROPERTY_TYPES, PROPERTY_STATUSES, AMENITIES_LIST } from '../../utils/formatETB';
import Spinner from '../../components/common/Spinner';

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    api.get(`/properties/${id}`).then(res => {
      const p = res.data;
      setForm({
        title: p.title, description: p.description, price: p.price,
        propertyType: p.propertyType, status: p.status,
        bedrooms: p.bedrooms || '', bathrooms: p.bathrooms || '', area: p.area || '',
        amenities: p.amenities || [], videoTourUrl: p.videoTourUrl || '',
        region: p.location?.region || '', city: p.location?.city || '',
        subCity: p.location?.subCity || '', address: p.location?.address || '',
        lat: p.location?.coordinates?.lat || '', lng: p.location?.coordinates?.lng || '',
      });
    }).catch(() => { toast.error('Property not found'); navigate('/agent/dashboard'); })
      .finally(() => setLoading(false));
  }, [id]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const toggleAmenity = (a) => {
    set('amenities', form.amenities.includes(a) ? form.amenities.filter(x => x !== a) : [...form.amenities, a]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/properties/${id}`, {
        ...form,
        location: JSON.stringify({
          region: form.region, city: form.city, subCity: form.subCity, address: form.address,
          coordinates: form.lat && form.lng ? { lat: Number(form.lat), lng: Number(form.lng) } : undefined,
        }),
        amenities: JSON.stringify(form.amenities),
      });
      toast.success('Listing updated. Pending re-verification.');
      navigate('/agent/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  const cities = CITIES_BY_REGION[form.region] || [];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold text-white mb-8">Edit Listing</h1>
      <div className="card-dark p-8 rounded-2xl space-y-5">
        <div>
          <label className="label">Title *</label>
          <input className="input" value={form.title} onChange={e => set('title', e.target.value)} />
        </div>
        <div>
          <label className="label">Description *</label>
          <textarea className="input min-h-[120px] resize-none" value={form.description} onChange={e => set('description', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Property Type</label>
            <select className="input" value={form.propertyType} onChange={e => set('propertyType', e.target.value)}>
              {PROPERTY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
              {PROPERTY_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Price (ETB)</label>
          <input type="number" className="input" value={form.price} onChange={e => set('price', e.target.value)} />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div><label className="label">Bedrooms</label><input type="number" className="input" value={form.bedrooms} onChange={e => set('bedrooms', e.target.value)} /></div>
          <div><label className="label">Bathrooms</label><input type="number" className="input" value={form.bathrooms} onChange={e => set('bathrooms', e.target.value)} /></div>
          <div><label className="label">Area (sqm)</label><input type="number" className="input" value={form.area} onChange={e => set('area', e.target.value)} /></div>
        </div>
        <div>
          <label className="label">Amenities</label>
          <div className="flex flex-wrap gap-2">
            {AMENITIES_LIST.map(a => (
              <button key={a} type="button" onClick={() => toggleAmenity(a)}
                className={`px-3 py-1 rounded-full text-sm border transition-colors ${form.amenities.includes(a) ? 'bg-gold border-gold text-white' : 'border-navy-light text-gray-400 hover:border-gold hover:text-gold'}`}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Region</label>
            <select className="input" value={form.region} onChange={e => { set('region', e.target.value); set('city', ''); }}>
              <option value="">Select Region</option>
              {ETHIOPIAN_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="label">City</label>
            <select className="input" value={form.city} onChange={e => set('city', e.target.value)}>
              <option value="">Select City</option>
              {cities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Sub-City</label>
          <input className="input" value={form.subCity} onChange={e => set('subCity', e.target.value)} />
        </div>
        <div>
          <label className="label">Video Tour URL</label>
          <input className="input" value={form.videoTourUrl} onChange={e => set('videoTourUrl', e.target.value)} />
        </div>
        <div className="flex gap-3 pt-4">
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button onClick={() => navigate('/agent/dashboard')} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  );
}
