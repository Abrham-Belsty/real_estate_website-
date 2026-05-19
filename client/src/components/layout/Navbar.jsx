import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useComparison } from '../../context/ComparisonContext';
import {
  Bars3Icon, XMarkIcon, HomeIcon, UserCircleIcon,
  ChevronDownIcon, ArrowRightOnRectangleIcon, ScaleIcon,
  PlusCircleIcon, Cog6ToothIcon, HeartIcon, BookmarkIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { compareList } = useComparison();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); setUserMenuOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/', { replace: true });
  };

  const dashboardLink = user?.role === 'admin' ? '/admin' : user?.role === 'agent' ? '/agent/dashboard' : '/profile';
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? 'bg-navy/95 backdrop-blur-md shadow-xl border-b border-navy-light' : 'bg-navy-light border-b border-navy-card'}`}>
      <div className="page-container">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 bg-gold rounded-xl flex items-center justify-center shadow-lg shadow-gold/30">
              <HomeIcon className="h-5 w-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="font-heading text-lg font-bold text-white">Ethiopia </span>
              <span className="font-heading text-lg font-bold text-gold">Real Estate</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {[
              { to: '/search', label: 'Browse' },
              { to: '/mortgage-calculator', label: 'Calculator' },
              { to: '/pricing', label: 'Pricing' },
            ].map(link => (
              <Link key={link.to} to={link.to}
                className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors ${isActive(link.to) ? 'text-gold bg-gold/10' : 'text-gray-300 hover:text-white hover:bg-white/5'}`}>
                {link.label}
              </Link>
            ))}
            {compareList.length > 0 && (
              <Link to="/compare" className="text-sm font-medium px-4 py-2 rounded-lg text-gold bg-gold/10 flex items-center gap-1.5">
                <ScaleIcon className="h-4 w-4" />
                Compare
                <span className="bg-gold text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {compareList.length}
                </span>
              </Link>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-white/5 transition-colors">
                  {user.profilePhoto ? (
                    <img src={user.profilePhoto} alt={user.name} className="w-8 h-8 rounded-full object-cover ring-2 ring-gold/50" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm ring-2 ring-gold/30">
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <span className="hidden md:block text-sm font-medium text-white max-w-[100px] truncate">{user.name}</span>
                  <ChevronDownIcon className={`h-4 w-4 text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-navy-card border border-navy-light rounded-xl shadow-2xl py-2 z-50 animate-fade-in-up">
                    <div className="px-4 py-3 border-b border-navy-light mb-1">
                      <p className="text-white font-semibold text-sm truncate">{user.name}</p>
                      <p className="text-gray-400 text-xs truncate">{user.email}</p>
                      <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                        user.role === 'admin' ? 'bg-red-500/20 text-red-400' :
                        user.role === 'agent' ? 'bg-gold/20 text-gold' : 'bg-blue-500/20 text-blue-400'
                      }`}>{user.role}</span>
                    </div>

                    <Link to={dashboardLink} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                      <Cog6ToothIcon className="h-4 w-4" /> Dashboard
                    </Link>
                    {user.role === 'agent' && (
                      <>
                        <Link to="/agent/listings/new" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                          <PlusCircleIcon className="h-4 w-4" /> New Listing
                        </Link>
                        <Link to="/agent/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                          <UserCircleIcon className="h-4 w-4" /> My Profile
                        </Link>
                      </>
                    )}
                    {user.role === 'seeker' && (
                      <>
                        <Link to="/profile/saved" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                          <HeartIcon className="h-4 w-4" /> Saved Properties
                        </Link>
                        <Link to="/profile/saved-searches" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                          <BookmarkIcon className="h-4 w-4" /> Saved Searches
                        </Link>
                      </>
                    )}
                    <div className="border-t border-navy-light mt-1 pt-1">
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors">
                        <ArrowRightOnRectangleIcon className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium px-4 py-2 text-gray-300 hover:text-white rounded-lg hover:bg-white/5 transition-colors">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-5">Register</Link>
              </div>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-gray-300 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
              {mobileOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-navy-card border-t border-navy-light animate-fade-in-up">
          <div className="page-container py-4 space-y-1">
            {[
              { to: '/search', label: '🔍 Browse Properties' },
              { to: '/mortgage-calculator', label: '🏦 Mortgage Calculator' },
              { to: '/pricing', label: '⭐ Pricing Plans' },
            ].map(link => (
              <Link key={link.to} to={link.to}
                className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive(link.to) ? 'bg-gold/10 text-gold' : 'text-gray-300 hover:text-white hover:bg-white/5'}`}>
                {link.label}
              </Link>
            ))}
            {compareList.length > 0 && (
              <Link to="/compare" className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium text-gold bg-gold/10">
                <ScaleIcon className="h-4 w-4" /> Compare ({compareList.length})
              </Link>
            )}
            <div className="border-t border-navy-light pt-3 mt-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold">
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{user.name}</p>
                      <p className="text-gray-400 text-xs capitalize">{user.role}</p>
                    </div>
                  </div>
                  <Link to={dashboardLink} className="block px-4 py-3 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5">Dashboard</Link>
                  {user.role === 'agent' && (
                    <Link to="/agent/listings/new" className="block px-4 py-3 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5">+ New Listing</Link>
                  )}
                  <button onClick={handleLogout} className="w-full text-left px-4 py-3 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-3 px-4">
                  <Link to="/login" className="flex-1 btn-secondary text-sm py-2.5 text-center">Login</Link>
                  <Link to="/register" className="flex-1 btn-primary text-sm py-2.5 text-center">Register</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
