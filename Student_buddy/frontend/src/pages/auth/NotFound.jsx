import { Link } from 'react-router-dom';
import { ArrowLeft, LifeBuoy } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory-100 p-6 sm:p-8">
      <div className="text-center max-w-md">
        <p className="font-serif text-[6rem] sm:text-[8rem] leading-none font-bold bg-gradient-to-br from-[#2563EB] to-[#6366F1] bg-clip-text text-transparent tracking-tight">
          404
        </p>
        <h1 className="font-serif text-2xl font-bold text-ink mt-4 mb-2">
          Page not found
        </h1>
        <p className="text-body-sm text-mute mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="btn-primary px-5 py-2.5 text-sm gap-2 justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
            Go to Dashboard
          </Link>
          <Link
            to="/help"
            className="btn-secondary px-5 py-2.5 text-sm gap-2 justify-center"
          >
            <LifeBuoy className="w-4 h-4" />
            Get help
          </Link>
        </div>
      </div>
    </div>
  );
}