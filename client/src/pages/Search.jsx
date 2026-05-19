import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import PropertyCard from '../components/property/PropertyCard';
import PropertyCardSkeleton from '../components/property/PropertyCardSkeleton';
import FilterPanel from '../components/search/FilterPanel';
import Pagination from '../components/common/Pagination';
import ComparisonTray from '../components/comparison/ComparisonTray';
import { SearchMap } from '../components/property/PropertyMap';
import { useAuth } from '../context/AuthContext';
import { AdjustmentsHorizontalIcon, MapIcon, Squares2X2Icon, BookmarkIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'most_viewed', label: 'Most Viewed' },
];

const paramsToFilters = (params) => ({
  keyword: params.get('keyword') || '',
  status: params.get('status') || '',
  propertyType: params.get('propertyType') ? params.get('propertyType').split(',') : [],
  priceMin: params.get('priceMin') || '',
  priceMax: params.get('priceMax') || '',
  bedroomsMin: params.get('bedroomsMin') || '',
  bathroomsMin: params.get('bathroomsMin') || '',
  areaMin: params.get('areaMin') || '',
  areaMax: params.get('areaMax') || '',
  region: params.get('region') || '',
  city: params.get('city') || '',
});

const EMPTY = { keyword:'', status:'', propertyType:[], priceMin:'', priceMax:'', bedroomsMin:'', bathroomsMin:'', areaMin:'', areaMax:'', region:'', city:'' };

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [filters, setFilters] = useState(() => paramsToFilters(searchParams));
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saveSearchName, setSaveSearchName] = useState('');
  const [showSaveSearch, setShowSaveSearch] = useState(false);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v && (Array.isArray(v) ? v.length > 0 : true)) params.set(k, Array.isArray(v) ? v.join(',') : v);
      });
      params.set('sort', sort);
      params.set('page', page);
      params.set('limit', 12);
      const res = await api.get(`/search?${params.toString()}`);
      setProperties(res.data.properties);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  }, [filters, sort, page]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && (Array.isArray(v) ? v.length > 0 : true)) params.set(k, Array.isArray(v) ? v.join(',') : v);
    });
    params.set('sort', sort);
    if (page > 1) params.set('page', page);
    setSearchParams(params, { replace: true });
  }, [filters, sort, page]);

  const handleFilterChange = (f) => { setFilters(f); setPage(1); };
  const handleReset = () => { setFilters(EMPTY); setPage(1); };

  const handleSaveSearch = async () => {
    if (!user) { navigate('/login'); return; }
    if (!saveSearchName.trim()) { toast.error('Enter a name for this search'); return; }
    try {
      await api.post('/users/saved-searches', { name: saveSearchName, filters });
      toast.success('Search saved');
      setShowSaveSearch(false);
      setSaveSearchName('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save search');
    }
  };

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Browse Properties</h1>
          <p className="text-gray-400 mt-1">
            {loading ? '...' : <span><strong className="text-white">{total.toLocaleString()}</strong> properties found</span>}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {user?.role === 'seeker' && (
            <div className="relative">
              <button onClick={() => setShowSaveSearch(!showSaveSearch)}
                className="btn-ghost text-sm flex items-center gap-1">
                <BookmarkIcon className="h-4 w-4" /> Save Search
              </button>
              {showSaveSearch && (
                <div className="absolute right-0 top-8 bg-navy-card border border-navy-light rounded-xl p-4 w-64 z-20 shadow-xl">
                  <input className="input mb-2" placeholder="Search name..."
                    value={saveSearchName} onChange={e => setSaveSearchName(e.target.value)} />
                  <button onClick={handleSaveSearch} className="btn-primary w-full text-sm py-2">Save</button>
                </div>
              )}
            </div>
          )}
          <select className="input w-auto text-sm py-2" value={sort}
            onChange={e => { setSort(e.target.value); setPage(1); }}>
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <div className="flex border border-navy-light rounded-lg overflow-hidden">
            <button onClick={() => setViewMode('grid')}
              className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-gold text-white' : 'text-gray-400 hover:text-white'}`}>
              <Squares2X2Icon className="h-5 w-5" />
            </button>
            <button onClick={() => setViewMode('map')}
              className={`p-2 transition-colors ${viewMode === 'map' ? 'bg-gold text-white' : 'text-gray-400 hover:text-white'}`}>
              <MapIcon className="h-5 w-5" />
            </button>
          </div>
          <button onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden btn-secondary text-sm py-2 flex items-center gap-1">
            <AdjustmentsHorizontalIcon className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        <aside className={`w-72 flex-shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="sticky top-20">
            <FilterPanel filters={filters} onChange={handleFilterChange} onReset={handleReset} />
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          {viewMode === 'map' ? (
            <div className="h-[600px] rounded-xl overflow-hidden">
              <SearchMap properties={properties} />
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array(12).fill(0).map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
          ) : properties.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-6xl mb-4">🏠</p>
              <h3 className="font-heading text-2xl text-white mb-2">No properties found</h3>
              <p className="text-gray-400">Try adjusting your filters</p>
              <button onClick={handleReset} className="btn-primary mt-4">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {properties.map(p => <PropertyCard key={p._id} property={p} />)}
              </div>
              <Pagination page={page} pages={pages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      <ComparisonTray />
    </div>
  );
}
