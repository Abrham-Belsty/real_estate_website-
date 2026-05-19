import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 text-center">
      <div>
        <p className="font-heading text-9xl font-bold text-gold/20">404</p>
        <h1 className="font-heading text-4xl font-bold text-white mb-4 -mt-4">Page Not Found</h1>
        <p className="text-gray-400 mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn-primary">Go Home</Link>
      </div>
    </div>
  );
}
