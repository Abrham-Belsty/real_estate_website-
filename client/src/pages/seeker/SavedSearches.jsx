import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BookmarkIcon, TrashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function SavedSearches() {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/users/saved-searches')
      .then(res => setSearches(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/users/saved-searches/${id}`);
      setSearches(prev => prev.filter(s => s._id !== id));
      toast.success('Saved search deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleRun = (filters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && (Array.isArray(v) ? v.length > 0 : true)) {
        params.set(k, Array.isArray(v) ? v.join(',') : v);
      }
    });
    navigate(`/search?${params.toString()}`);
  };

  const summarizeFilters = (filters) => {
    const parts = [];
    if (filters.keyword) parts.push(`"${filters.keyword}"`);
    if (filters.region) parts.push(filters.region);
    if (filters.city) parts.push(filters.city);
    if (filters.propertyType?.length) parts.push(filters.propertyType.join(', '));
    if (filters.status) parts.push(filters.status.replace('_', ' '));
    if (filters.priceMin || filters.priceMax) {
      parts.push(`${filters.priceMin ? filters.priceMin.toLocaleString() : '0'} – ${filters.priceMax ? filters.priceMax.toLocaleString() : '∞'} ETB`);
    }
    if (filters.bedroomsMin) parts.push(`${filters.bedroomsMin}+ beds`);
    return parts.join(' · ') || 'All properties';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-8">
        <BookmarkIcon className="h-8 w-8 text-gold" />
        <h1 className="font-heading text-3xl font-bold text-white">Saved Searches</h1>
      </div>
      <p className="text-gray-400 mb-8">You'll receive email alerts when new properties match your saved searches.</p>

      {loading ? (
        <div className="space-y-4">
          {Array(3).fill(0).map((_, i) => <div key={i} className="h-20 bg-navy-card rounded-xl animate-pulse" />)}
        </div>
      ) : searches.length === 0 ? (
        <div className="text-center py-20">
          <BookmarkIcon className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h3 className="font-heading text-2xl text-white mb-2">No saved searches</h3>
          <p className="text-gray-400 mb-6">Save a search from the browse page to get email alerts.</p>
          <button onClick={() => navigate('/search')} className="btn-primary">Browse Properties</button>
        </div>
      ) : (
        <div className="space-y-4">
          {searches.map(s => (
            <div key={s._id} className="card-dark p-5 rounded-xl flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold">{s.name}</p>
                <p className="text-gray-400 text-sm mt-1 truncate">{summarizeFilters(s.filters)}</p>
                {s.lastAlertSent && (
                  <p className="text-gray-500 text-xs mt-1">Last alert: {new Date(s.lastAlertSent).toLocaleDateString()}</p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => handleRun(s.filters)} className="flex items-center gap-1 text-sm text-gold hover:text-gold-light transition-colors">
                  <MagnifyingGlassIcon className="h-4 w-4" /> Run
                </button>
                <button onClick={() => handleDelete(s._id)} className="text-gray-400 hover:text-red-400 transition-colors">
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
