import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import PropertyCard from '../components/property/PropertyCard';
import Spinner from '../components/common/Spinner';
import ComparisonTray from '../components/comparison/ComparisonTray';
import { PhoneIcon, EnvelopeIcon, BuildingOfficeIcon } from '@heroicons/react/24/outline';

export default function PublicAgentProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/users/${id}/public`).then(res => setData(res.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;
  if (!data) return <div className="text-center py-20 text-gray-400">Agent not found</div>;

  const { user, listings } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Agent Header */}
      <div className="card-dark p-8 rounded-2xl mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {user.profilePhoto ? (
            <img src={user.profilePhoto} alt={user.name} className="w-24 h-24 rounded-full object-cover border-2 border-gold" />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gold/20 flex items-center justify-center text-gold text-4xl font-bold border-2 border-gold">
              {user.name?.[0]}
            </div>
          )}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-heading text-3xl font-bold text-white">{user.name}</h1>
              {user.tinVerified && <span className="badge-verified">✓ Verified Agent</span>}
            </div>
            {user.agencyName && (
              <div className="flex items-center gap-2 text-gray-400 mb-2">
                <BuildingOfficeIcon className="h-4 w-4" />
                <span>{user.agencyName}</span>
              </div>
            )}
            {user.bio && <p className="text-gray-300 max-w-2xl">{user.bio}</p>}
            <p className="text-gray-500 text-sm mt-2">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
          </div>
          <div className="text-center">
            <p className="font-heading text-3xl font-bold text-gold">{listings.length}</p>
            <p className="text-gray-400 text-sm">Active Listings</p>
          </div>
        </div>
      </div>

      {/* Listings */}
      <h2 className="font-heading text-2xl font-bold text-white mb-6">Properties by {user.name}</h2>
      {listings.length === 0 ? (
        <p className="text-gray-400">No active listings</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {listings.map(p => <PropertyCard key={p._id} property={p} />)}
        </div>
      )}
      <ComparisonTray />
    </div>
  );
}
