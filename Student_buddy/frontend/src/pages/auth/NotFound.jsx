import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory-100">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-forest-700">404</h1>
        <h2 className="text-xl font-semibold text-ink mt-4">Page not found</h2>
        <p className="text-mute mt-2">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary mt-6 inline-block">
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
