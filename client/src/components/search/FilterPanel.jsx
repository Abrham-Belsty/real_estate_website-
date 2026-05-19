import { useState, useEffect } from 'react';
import { ETHIOPIAN_REGIONS, CITIES_BY_REGION, PROPERTY_TYPES, PROPERTY_STATUSES } from '../../utils/formatETB';
import { AdjustmentsHorizontalIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function FilterPanel({ filters, onChange, onReset }) {
  const [cities, setCities] = useState([]);

  useEffect(() => {
    setCities(filters.region ? (CITIES_BY_REGION[filters.region] || []) : []);
  }, [filters.region]);

  const set = (key, value) => onChange({ ...filters, [key]: value });

  const toggleType = (type) => {
    const current = filters.propertyType || [];
    set('propertyType', current.includes(type) ? current.filter(t => t !== type) : [...current, type]);
  };

  return (
    <div className="card-dark p-5 rounded-xl space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold text-white flex items-center gap-2">
          <AdjustmentsHorizontalIcon className="h-5 w-5 text-gold" /> Filters
        </h3>
        <button onClick={onReset} className="text-xs text-gray-400 hover:text-gold transition-colors flex items-center gap-1">
          <XMarkIcon className="h-4 w-4" /> Reset
        </button>
      </div>

      <div>
        <label className="label">Search</label>
        <input type="text" className="input" placeholder="City, region, title, description..."
          value={filters.keyword || ''} onChange={e => set('keyword', e.target.value)} />
      </div>

      <div>
        <label className="label">Status</label>
        <select className="input" value={filters.status || ''} onChange={e => set('status', e.target.value)}>
          <option value="">All</option>
          {PROPERTY_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div>
        <label className="label">Property Type</label>
        <div className="grid grid-cols-2 gap-2">
          {PROPERTY_TYPES.map(type => (
            <button key={type.value} onClick={() => toggleType(type.value)}
              className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                (filters.propertyType || []).includes(type.value)
                  ? 'bg-gold border-gold text-white'
                  : 'border-navy-light text-gray-400 hover:border-gold hover:text-gold'
              }`}>
              {type.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Price Range (ETB)</label>
        <div className="space-y-2">
          <input type="number" className="input" placeholder="Min price"
            value={filters.priceMin || ''} onChange={e => set('priceMin', e.target.value)} />
          <input type="number" className="input" placeholder="Max price"
            value={filters.priceMax || ''} onChange={e => set('priceMax', e.target.value)} />
        </div>
      </div>

      <div>
        <label className="label">Min Bedrooms</label>
        <select className="input" value={filters.bedroomsMin || ''} onChange={e => set('bedroomsMin', e.target.value)}>
          <option value="">Any</option>
          {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}+</option>)}
        </select>
      </div>

      <div>
        <label className="label">Min Bathrooms</label>
        <select className="input" value={filters.bathroomsMin || ''} onChange={e => set('bathroomsMin', e.target.value)}>
          <option value="">Any</option>
          {[1,2,3,4].map(n => <option key={n} value={n}>{n}+</option>)}
        </select>
      </div>

      <div>
        <label className="label">Area (sqm)</label>
        <div className="space-y-2">
          <input type="number" className="input" placeholder="Min area"
            value={filters.areaMin || ''} onChange={e => set('areaMin', e.target.value)} />
          <input type="number" className="input" placeholder="Max area"
            value={filters.areaMax || ''} onChange={e => set('areaMax', e.target.value)} />
        </div>
      </div>

      <div>
        <label className="label">Region</label>
        <select className="input" value={filters.region || ''}
          onChange={e => { set('region', e.target.value); set('city', ''); }}>
          <option value="">All Regions</option>
          {ETHIOPIAN_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {cities.length > 0 && (
        <div>
          <label className="label">City</label>
          <select className="input" value={filters.city || ''} onChange={e => set('city', e.target.value)}>
            <option value="">All Cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      )}
    </div>
  );
}
