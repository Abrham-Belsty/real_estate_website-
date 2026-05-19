import { Link } from 'react-router-dom';
import { useComparison } from '../../context/ComparisonContext';
import { XMarkIcon, ScaleIcon } from '@heroicons/react/24/outline';
import { formatETB } from '../../utils/formatETB';

export default function ComparisonTray() {
  const { compareList, removeFromCompare, clearCompare } = useComparison();

  if (compareList.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-navy-card border-t border-gold shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <div className="flex items-center gap-2 text-gold font-semibold text-sm flex-shrink-0">
          <ScaleIcon className="h-5 w-5" />
          Compare ({compareList.length}/4)
        </div>

        <div className="flex-1 flex items-center gap-3 overflow-x-auto">
          {compareList.map(property => (
            <div key={property._id} className="flex items-center gap-2 bg-navy-light rounded-lg px-3 py-2 flex-shrink-0">
              {property.images?.[0] && (
                <img src={property.images[0]} alt="" className="w-10 h-10 rounded object-cover" />
              )}
              <div className="min-w-0">
                <p className="text-white text-xs font-medium truncate max-w-[120px]">{property.title}</p>
                <p className="text-gold text-xs">{formatETB(property.price)}</p>
              </div>
              <button onClick={() => removeFromCompare(property._id)} className="text-gray-400 hover:text-red-400 ml-1">
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {compareList.length >= 2 && (
            <Link to="/compare" className="btn-primary text-sm py-2 px-4">
              Compare Now
            </Link>
          )}
          <button onClick={clearCompare} className="text-gray-400 hover:text-white text-sm transition-colors">
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
