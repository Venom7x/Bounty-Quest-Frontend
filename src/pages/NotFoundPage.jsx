import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="glass-card max-w-md p-10">
        <Compass className="mx-auto mb-4 h-12 w-12 text-brand-purple" />
        <h1 className="font-display text-5xl font-bold text-white">404</h1>
        <p className="mt-2 text-base font-medium text-txt-primary">Uncharted Territory</p>
        <p className="mt-1 text-sm text-txt-secondary">
          This quest route does not exist on the guild map.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}