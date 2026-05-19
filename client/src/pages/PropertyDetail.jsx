import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ImageGallery from '../components/property/ImageGallery';
import { SinglePropertyMap } from '../components/property/PropertyMap';
import MortgageCalculator from '../components/mortgage/MortgageCalculator';
import InquiryForm from '../components/inquiry/InquiryForm';
import ComparisonTray from '../components/comparison/ComparisonTray';
import { useComparison } from '../context/ComparisonContext';
import { formatETB } from '../utils/formatETB';
import { generatePropertyBrochure } from '../utils/pdfGenerator';
import Spinner from '../components/common/Spinner';
import {
  MapPinIcon, HomeIcon, ScaleIcon, ShareIcon,
  DocumentArrowDownIcon, CheckBadgeIcon, StarIcon,
  PhoneIcon, EnvelopeIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const STATUS_LABELS = { for_sale: 'For Sale', for_rent: 'For Rent', sold: 'Sold' };
const STATUS_COLORS = { for_sale: 'bg-blue-500', for_rent: 'bg-purple-500', sold: 'bg-emerald' };

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCompare, isInCompare } = useComparison();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get(`/properties/${id}`);
        setProperty(res.data);
      } catch {
        toast.error('Property not found');
        navigate('/search');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;
  if (!property) return null;

  const agent = property.agentId;
  const coords = property.location?.coordinates;

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(`Check out this property: ${property.title} - ${formatETB(property.price)}\n${window.location.href}`);
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: property.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  const isYouTube = (url) => url && (url.includes('youtube.com') || url.includes('youtu.be'));
  const getYouTubeId = (url) => {
    const match = url.match(/(?:v=|youtu\.be\/)([^&\n?#]+)/);
    return match ? match[1] : null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-gold">Home</Link>
        <span>/</span>
        <Link to="/search" className="hover:text-gold">Properties</Link>
        <span>/</span>
        <span className="text-white truncate">{property.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Gallery */}
          <ImageGallery images={property.images} />

          {/* Title & Badges */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {property.isFeatured && <span className="badge-featured">⭐ Featured</span>}
              {property.verificationStatus === 'verified' && <span className="badge-verified">✓ Verified</span>}
              <span className={`text-xs font-semibold px-3 py-1 rounded-full text-white ${STATUS_COLORS[property.status]}`}>
                {STATUS_LABELS[property.status]}
              </span>
            </div>
            <h1 className="font-heading text-3xl font-bold text-white mb-2">{property.title}</h1>
            <div className="flex items-center gap-2 text-gray-400">
              <MapPinIcon className="h-5 w-5 text-gold" />
              <span>{property.location?.address && `${property.location.address}, `}
                {property.location?.subCity && `${property.location.subCity}, `}
                {property.location?.city}, {property.location?.region}
              </span>
            </div>
          </div>

          {/* Price & Stats */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-6 bg-navy-card rounded-xl border border-navy-light">
            <div>
              <p className="text-gray-400 text-sm">Price</p>
              <p className="font-heading text-4xl font-bold text-gold">{formatETB(property.price)}</p>
            </div>
            <div className="flex gap-6 text-center">
              {property.bedrooms !== undefined && (
                <div><p className="text-2xl">🛏</p><p className="text-white font-semibold">{property.bedrooms}</p><p className="text-gray-400 text-xs">Beds</p></div>
              )}
              {property.bathrooms !== undefined && (
                <div><p className="text-2xl">🚿</p><p className="text-white font-semibold">{property.bathrooms}</p><p className="text-gray-400 text-xs">Baths</p></div>
              )}
              {property.area && (
                <div><p className="text-2xl">📐</p><p className="text-white font-semibold">{property.area}</p><p className="text-gray-400 text-xs">sqm</p></div>
              )}
              <div><p className="text-2xl">👁</p><p className="text-white font-semibold">{property.viewCount}</p><p className="text-gray-400 text-xs">Views</p></div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="font-heading text-2xl font-semibold text-white mb-4">Description</h2>
            <p className="text-gray-300 leading-relaxed whitespace-pre-line">{property.description}</p>
          </div>

          {/* Amenities */}
          {property.amenities?.length > 0 && (
            <div>
              <h2 className="font-heading text-2xl font-semibold text-white mb-4">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map(a => (
                  <span key={a} className="bg-navy-card border border-navy-light text-gray-300 px-3 py-1 rounded-full text-sm">
                    ✓ {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Video Tour */}
          {property.videoTourUrl && (
            <div>
              <h2 className="font-heading text-2xl font-semibold text-white mb-4">Virtual Tour</h2>
              {isYouTube(property.videoTourUrl) ? (
                <div className="aspect-video rounded-xl overflow-hidden">
                  <iframe
                    src={`https://www.youtube.com/embed/${getYouTubeId(property.videoTourUrl)}`}
                    className="w-full h-full"
                    allowFullScreen
                    title="Property Tour"
                  />
                </div>
              ) : (
                <a href={property.videoTourUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary inline-block">
                  View 360° Tour
                </a>
              )}
            </div>
          )}

          {/* Map */}
          <div>
            <h2 className="font-heading text-2xl font-semibold text-white mb-4">Location</h2>
            <SinglePropertyMap lat={coords?.lat} lng={coords?.lng} title={property.title} />
          </div>

          {/* Neighborhood Guide */}
          {property.neighborhoodData && (
            <div>
              <h2 className="font-heading text-2xl font-semibold text-white mb-4">Neighborhood Guide</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { key: 'schools', icon: '🏫', label: 'Schools' },
                  { key: 'hospitals', icon: '🏥', label: 'Hospitals' },
                  { key: 'markets', icon: '🛒', label: 'Markets' },
                  { key: 'transport', icon: '🚌', label: 'Transport' },
                ].map(({ key, icon, label }) => (
                  <div key={key} className="card-dark p-4 rounded-xl">
                    <p className="text-2xl mb-2">{icon}</p>
                    <p className="text-white font-semibold text-sm mb-2">{label}</p>
                    {property.neighborhoodData[key]?.length > 0 ? (
                      <ul className="space-y-1">
                        {property.neighborhoodData[key].slice(0, 3).map((poi, i) => (
                          <li key={i} className="text-xs text-gray-400">{poi.name} {poi.distance && `(${poi.distance}km)`}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-gray-500">No data available</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mortgage Calculator */}
          <MortgageCalculator defaultPrice={property.price} />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => addToCompare(property)} className={`flex items-center gap-2 text-sm px-4 py-2 rounded-lg border transition-colors ${isInCompare(property._id) ? 'bg-gold border-gold text-white' : 'border-navy-light text-gray-400 hover:border-gold hover:text-gold'}`}>
              <ScaleIcon className="h-4 w-4" /> Compare
            </button>
            <button onClick={handleWhatsApp} className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-navy-light text-gray-400 hover:border-green-500 hover:text-green-400 transition-colors">
              📱 WhatsApp
            </button>
            <button onClick={handleShare} className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-navy-light text-gray-400 hover:border-gold hover:text-gold transition-colors">
              <ShareIcon className="h-4 w-4" /> Share
            </button>
            <button onClick={() => generatePropertyBrochure(property, agent)} className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-navy-light text-gray-400 hover:border-gold hover:text-gold transition-colors">
              <DocumentArrowDownIcon className="h-4 w-4" /> Brochure
            </button>
          </div>

          {/* Agent Card */}
          {agent && (
            <div className="card-dark p-6 rounded-xl">
              <h3 className="font-heading text-lg font-semibold text-white mb-4">Listed by</h3>
              <div className="flex items-center gap-3 mb-4">
                {agent.profilePhoto ? (
                  <img src={agent.profilePhoto} alt={agent.name} className="w-14 h-14 rounded-full object-cover border-2 border-gold" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-gold/20 flex items-center justify-center text-gold text-xl font-bold">
                    {agent.name?.[0]}
                  </div>
                )}
                <div>
                  <p className="text-white font-semibold">{agent.name}</p>
                  {agent.tinVerified && <span className="badge-verified text-xs">✓ Verified Agent</span>}
                  {agent.agencyName && <p className="text-gray-400 text-sm">{agent.agencyName}</p>}
                </div>
              </div>
              <div className="space-y-2 mb-4">
                {agent.phone && (
                  <a href={`tel:${agent.phone}`} className="flex items-center gap-2 text-gray-300 hover:text-gold transition-colors text-sm">
                    <PhoneIcon className="h-4 w-4" /> {agent.phone}
                  </a>
                )}
                {agent.email && (
                  <a href={`mailto:${agent.email}`} className="flex items-center gap-2 text-gray-300 hover:text-gold transition-colors text-sm">
                    <EnvelopeIcon className="h-4 w-4" /> {agent.email}
                  </a>
                )}
              </div>
              <Link to={`/agents/${agent._id}`} className="btn-secondary w-full text-center block text-sm py-2">
                View Agent Profile
              </Link>
            </div>
          )}

          {/* Inquiry Form */}
          <InquiryForm propertyId={property._id} propertyTitle={property.title} />
        </div>
      </div>

      <ComparisonTray />
    </div>
  );
}
