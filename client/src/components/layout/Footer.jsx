import { Link } from 'react-router-dom';
import { HomeIcon } from '@heroicons/react/24/outline';

export default function Footer() {
  return (
    <footer className="bg-navy-light border-t border-navy-card mt-16">
      <div className="page-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center">
                <HomeIcon className="h-5 w-5 text-white" />
              </div>
              <span className="font-heading text-lg font-bold text-white">
                Ethiopia <span className="text-gold">Real Estate</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed">
              Ethiopia's premier platform for buying, selling, and renting properties across all regions.
            </p>
          </div>

          {/* Properties */}
          <div>
            <h4 className="font-semibold text-white mb-4">Properties</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/search?propertyType=villa" className="hover:text-gold transition-colors">Villas</Link></li>
              <li><Link to="/search?propertyType=apartment" className="hover:text-gold transition-colors">Apartments</Link></li>
              <li><Link to="/search?propertyType=land" className="hover:text-gold transition-colors">Land</Link></li>
              <li><Link to="/search?propertyType=commercial" className="hover:text-gold transition-colors">Commercial</Link></li>
            </ul>
          </div>

          {/* Tools */}
          <div>
            <h4 className="font-semibold text-white mb-4">Tools</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/mortgage-calculator" className="hover:text-gold transition-colors">Mortgage Calculator</Link></li>
              <li><Link to="/compare" className="hover:text-gold transition-colors">Compare Properties</Link></li>
              <li><Link to="/pricing" className="hover:text-gold transition-colors">Featured Listings</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-semibold text-white mb-4">Account</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/register" className="hover:text-gold transition-colors">Register</Link></li>
              <li><Link to="/login" className="hover:text-gold transition-colors">Login</Link></li>
              <li><Link to="/agent/dashboard" className="hover:text-gold transition-colors">Agent Dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-navy-card mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">© {new Date().getFullYear()} Ethiopia Real Estate. All rights reserved.</p>
          <p className="text-gray-500 text-sm">Payments secured by <span className="text-gold font-medium">Chapa</span></p>
        </div>
      </div>
    </footer>
  );
}
