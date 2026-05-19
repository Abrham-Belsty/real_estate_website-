import { useState, useEffect } from 'react';
import api from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyCardSkeleton from '../../components/property/PropertyCardSkeleton';
import ComparisonTray from '../../components/comparison/ComparisonTray';
import { HeartIcon } from '@heroicons/react/24/solid';

export default function SavedProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/saved-properties')
      .then(res => setProperties(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-8">
        <HeartIcon className="h-8 w-8 text-red-500" />
        <h1 className="font-heading text-3xl font-bold text-white">Saved Properties</h1>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array(8).fill(0).map((_, i) => <PropertyCardSkeleton key={i} />)}
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-20">
          <HeartIcon className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h3 className="font-heading text-2xl text-white mb-2">No saved properties</h3>
          <p className="text-gray-400">Browse properties and click the heart icon to save them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {properties.map(p => (
            <div key={p._id} className="relative">
              {(p.isDeleted || p.status === 'sold') && (
                <div className="absolute inset-0 bg-black/60 z-10 rounded-xl flex items-center justify-center">
                  <span className="text-white font-semibold text-sm bg-red-500 px-3 py-1 rounded-full">
                    {p.isDeleted ? 'No longer available' : 'Sold'}
                  </span>
                </div>
              )}
              <PropertyCard property={p} savedIds={[p._id]} />
            </div>
          ))}
        </div>
      )}
      <ComparisonTray />
    </div>
  );
}
