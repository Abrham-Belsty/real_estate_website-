import { useComparison } from '../context/ComparisonContext';
import { Link } from 'react-router-dom';
import { formatETB } from '../utils/formatETB';
import { XMarkIcon } from '@heroicons/react/24/outline';

const FIELDS = [
  { key: 'price', label: 'Price', format: (v) => formatETB(v) },
  { key: 'propertyType', label: 'Type', format: (v) => v?.charAt(0).toUpperCase() + v?.slice(1) },
  { key: 'status', label: 'Status', format: (v) => v?.replace('_', ' ') },
  { key: 'bedrooms', label: 'Bedrooms', format: (v) => v ?? '—' },
  { key: 'bathrooms', label: 'Bathrooms', format: (v) => v ?? '—' },
  { key: 'area', label: 'Area (sqm)', format: (v) => v ? `${v} m²` : '—' },
  { key: 'location.city', label: 'City', format: (v, p) => p?.location?.city ?? '—' },
  { key: 'location.region', label: 'Region', format: (v, p) => p?.location?.region ?? '—' },
  { key: 'amenities', label: 'Amenities', format: (v) => v?.length > 0 ? v.join(', ') : '—' },
  { key: 'viewCount', label: 'Views', format: (v) => v ?? 0 },
];

export default function Compare() {
  const { compareList, removeFromCompare, clearCompare } = useComparison();

  if (compareList.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-6xl mb-4">⚖️</p>
        <h2 className="font-heading text-3xl text-white mb-4">No properties to compare</h2>
        <p className="text-gray-400 mb-8">Add properties to your comparison list from the search results or property pages.</p>
        <Link to="/search" className="btn-primary">Browse Properties</Link>
      </div>
    );
  }

  // Find values that differ across properties
  const isDifferent = (field) => {
    const values = compareList.map(p => {
      if (field.includes('.')) {
        const [a, b] = field.split('.');
        return p[a]?.[b];
      }
      return p[field];
    });
    return new Set(values.map(v => JSON.stringify(v))).size > 1;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading text-3xl font-bold text-white">Property Comparison</h1>
        <button onClick={clearCompare} className="btn-ghost text-sm text-red-400 hover:text-red-300">
          Clear All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="text-left py-4 pr-4 text-gray-400 font-medium w-36">Property</th>
              {compareList.map(p => (
                <th key={p._id} className="py-4 px-4 min-w-[220px]">
                  <div className="relative">
                    <button
                      onClick={() => removeFromCompare(p._id)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600"
                    >
                      <XMarkIcon className="h-3 w-3" />
                    </button>
                    <Link to={`/properties/${p._id}`}>
                      <img
                        src={p.images?.[0] || 'https://via.placeholder.com/200x130?text=No+Image'}
                        alt={p.title}
                        className="w-full h-32 object-cover rounded-xl mb-2"
                      />
                      <p className="text-white font-semibold text-sm text-left hover:text-gold transition-colors line-clamp-2">
                        {p.title}
                      </p>
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FIELDS.map(field => {
              const diff = isDifferent(field.key);
              return (
                <tr key={field.key} className={`border-t border-navy-light ${diff ? 'bg-gold/5' : ''}`}>
                  <td className="py-3 pr-4 text-gray-400 text-sm font-medium">
                    {field.label}
                    {diff && <span className="ml-1 text-gold text-xs">●</span>}
                  </td>
                  {compareList.map(p => {
                    const rawVal = field.key.includes('.')
                      ? p[field.key.split('.')[0]]?.[field.key.split('.')[1]]
                      : p[field.key];
                    const val = field.format(rawVal, p);
                    return (
                      <td key={p._id} className={`py-3 px-4 text-sm ${diff ? 'text-white font-medium' : 'text-gray-300'}`}>
                        {val}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-gray-500 text-xs mt-4">
        <span className="text-gold">●</span> Highlighted rows indicate differences between properties
      </p>
    </div>
  );
}
