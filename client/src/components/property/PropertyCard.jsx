import { Link } from 'react-router-dom';
import { HeartIcon, ScaleIcon, MapPinIcon, EyeIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { useAuth } from '../../context/AuthContext';
import { useComparison } from '../../context/ComparisonContext';
import { formatETB } from '../../utils/formatETB';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

const TYPE_ICONS = { villa: '🏡', apartment: '🏢', land: '🌿', commercial: '🏪' };
const TYPE_LABELS = { villa: 'Villa', apartment: 'Apartment', land: 'Land', commercial: 'Commercial' };
const STATUS_STYLES = {
  for_sale: 'bg-blue-500/90 text-white',
  for_rent: 'bg-purple-500/90 text-white',
  sold: 'bg-emerald/90 text-white',
};
const STATUS_LABELS = { for_sale: 'For Sale', for_rent: 'For Rent', sold: 'Sold' };

export default function PropertyCard({ property, savedIds = [] }) {
  const { user } = useAuth();
  const { addToCompare, isInCompare } = useComparison();
  const [isSaved, setIsSaved] = useState(savedIds.includes(property._id));
  const [savingLoading, setSavingLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Login to save properties'); return; }
    if (user.role !== 'seeker') { toast.error('Only seekers can save properties'); return; }
    setSavingLoading(true);
    try {
      const res = await api.post(`/properties/${property._id}/save`);
      setIsSaved(res.data.saved);
      toast.success(res.data.message);
    } catch {
      toast.error('Failed to save property');
    } finally {
      setSavingLoading(false);
    }
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCompare(property);
  };

  const mainImage = property.images?.[0];

  return (
    <Link to={`/properties/${property._id}`} className="group block">
      <div className="card card-hover">
        {/* Image */}
        <div className="relative overflow-hidden h-52 bg-navy-card">
          {mainImage ? (
            <img src={mainImage} alt={property.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-navy-card to-navy-light">
              {TYPE_ICONS[property.propertyType]}
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {property.isFeatured && <span className="badge-featured">⭐ Featured</span>}
            {property.verificationStatus === 'verified' && <span className="badge-verified">✓ Verified</span>}
          </div>

          {/* Status */}
          <div className="absolute top-3 right-12">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[property.status]}`}>
              {STATUS_LABELS[property.status]}
            </span>
          </div>

          {/* Action buttons */}
          <div className="absolute top-2 right-2 flex flex-col gap-1.5">
            <button onClick={handleSave} disabled={savingLoading}
              className="w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all hover:scale-110"
              title={isSaved ? 'Unsave' : 'Save'}>
              {isSaved ? <HeartSolid className="h-4 w-4 text-red-500" /> : <HeartIcon className="h-4 w-4 text-gray-600" />}
            </button>
            <button onClick={handleCompare}
              className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all hover:scale-110 ${isInCompare(property._id) ? 'bg-gold' : 'bg-white/90 hover:bg-white'}`}
              title="Compare">
              <ScaleIcon className={`h-4 w-4 ${isInCompare(property._id) ? 'text-white' : 'text-gray-600'}`} />
            </button>
          </div>

          <div className="absolute bottom-3 left-3 text-xl bg-black/30 backdrop-blur-sm rounded-lg px-2 py-1">
            {TYPE_ICONS[property.propertyType]}
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">
            {TYPE_LABELS[property.propertyType]}
          </p>
          <h3 className="font-heading font-semibold text-navy text-base leading-snug mb-2 line-clamp-1 group-hover:text-gold transition-colors">
            {property.title}
          </h3>
          <div className="flex items-center gap-1 text-gray-500 text-xs mb-3">
            <MapPinIcon className="h-3.5 w-3.5 flex-shrink-0 text-gold" />
            <span className="truncate">{property.location?.city}, {property.location?.region}</span>
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-500 mb-3 flex-wrap">
            {property.bedrooms !== undefined && property.bedrooms !== null && (
              <span>🛏 <span className="font-medium text-gray-600">{property.bedrooms}</span></span>
            )}
            {property.bathrooms !== undefined && property.bathrooms !== null && (
              <span>🚿 <span className="font-medium text-gray-600">{property.bathrooms}</span></span>
            )}
            {property.area && (
              <span>📐 <span className="font-medium text-gray-600">{property.area}m²</span></span>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <div>
              <p className="font-heading font-bold text-gold text-lg leading-none">{formatETB(property.price)}</p>
              {property.status === 'for_rent' && <p className="text-gray-400 text-xs mt-0.5">per month</p>}
            </div>
            {property.viewCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <EyeIcon className="h-3.5 w-3.5" /> {property.viewCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
