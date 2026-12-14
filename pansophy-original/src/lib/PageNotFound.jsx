import { useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import PansophyLogo from '@/components/PansophyLogo';

export default function PageNotFound({}) {
  const location = useLocation();
  const navigate = useNavigate();
  const pageName = location.pathname.substring(1);

  useEffect(() => { document.title = 'Page Not Found | Personality Prism'; }, []);

  // Better Auth emails password reset links as /reset-password/<token>. The app
  // routes only /reset-password, so hand the token over as a query parameter
  // instead of showing a dead 404 for a valid reset link.
  useEffect(() => {
    if (location.pathname.startsWith('/reset-password/')) {
      const token = location.pathname.slice('/reset-password/'.length);
      if (token) navigate(`/reset-password?token=${encodeURIComponent(token)}`, { replace: true });
    }
  }, [location.pathname, navigate]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-20 bg-cream">
      <div className="max-w-lg w-full text-center">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <PansophyLogo size={56} rounded="2xl" />
        </div>

        {/* 404 Error Code */}
        <div className="space-y-3 mb-8">
          <h1 className="font-heading text-7xl sm:text-8xl font-semibold text-terracotta leading-none">404</h1>
          <div className="h-0.5 w-16 bg-terracotta/40 mx-auto rounded-full" />
        </div>

        {/* Main Message */}
        <div className="space-y-3 mb-8">
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-espresso">
            This page wandered off the map
          </h2>
          <p className="text-espresso/60 leading-relaxed">
            We couldn't find <span className="font-medium text-espresso/80">"{pageName || 'this page'}"</span>. It may have moved, or it hasn't been built yet.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-cream bg-terracotta hover:bg-terracotta/90 rounded-full shadow-md transition-colors"
          >
            <Home className="w-4 h-4" /> Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
