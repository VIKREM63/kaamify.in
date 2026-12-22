import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { PROFESSIONALS } from '../data/professionals';
import { SERVICES } from '../data/services';
import { PageRoute } from '../types/marketplace';

interface PageContextBarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

interface Crumb {
  label: string;
  route?: PageRoute;
}

function buildBreadcrumbs(route: PageRoute): Crumb[] {
  switch (route.name) {
    case 'services':
      return route.initialGroup && route.initialGroup !== 'all'
        ? [
            { label: 'Explore Services', route: { name: 'services', initialGroup: 'all' } },
            { label: route.initialGroup },
          ]
        : [{ label: 'Explore Services' }];
    case 'service-detail': {
      const svc = SERVICES.find((s) => s.slug === route.slug);
      return [
        { label: 'Explore Services', route: { name: 'services', initialGroup: 'all' } },
        { label: svc?.shortName || svc?.name || 'Service Details' },
      ];
    }
    case 'professionals':
      return [{ label: 'Find Professionals' }];
    case 'professional-profile': {
      const pro = PROFESSIONALS.find((p) => p.id === route.id);
      return [
        { label: 'Find Professionals', route: { name: 'professionals' } },
        { label: pro?.name || 'Specialist Profile' },
      ];
    }
    case 'book':
      return [{ label: 'Book a Service' }];
    case 'how-it-works':
      return [{ label: 'How It Works' }];
    case 'about':
      return [{ label: 'About Us' }];
    case 'contact':
      return [{ label: 'Contact' }];
    case 'account':
      return [{ label: 'My Account' }];
    case 'login':
      return [{ label: 'Log In' }];
    case 'signup':
      return [{ label: 'Sign Up' }];
    case 'reset-password':
      return [{ label: 'Reset Password' }];
    case 'privacy':
      return [{ label: 'Privacy Policy' }];
    case 'terms':
      return [{ label: 'Terms & Conditions' }];
    case 'rentals':
      return [{ label: 'Self Help (Rent & Buy)' }];
    case 'rental-detail':
      return [
        { label: 'Self Help (Rent & Buy)', route: { name: 'rentals' } },
        { label: 'Equipment Details' },
      ];
    case 'survey':
      return [{ label: 'Field Survey Videos' }];
    default:
      return [];
  }
}

export const PageContextBar: React.FC<PageContextBarProps> = ({
  currentRoute,
  onNavigate,
}) => {
  if (currentRoute.name === 'home') return null;

  const crumbs = buildBreadcrumbs(currentRoute);
  if (crumbs.length === 0) return null;

  return (
    <div className="bg-[#F1F6FB]/90 dark:bg-[#0B1728]/90 border-b border-[#0E2440]/8 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="inline-flex items-center gap-1 font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:text-[#0E2440] dark:hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Home</span>
          </button>

          {crumbs.map((crumb, idx) => {
            const isLast = idx === crumbs.length - 1;
            return (
              <React.Fragment key={crumb.label}>
                <ChevronRight
                  className="w-3.5 h-3.5 text-[#202B38]/35 dark:text-slate-600 shrink-0"
                  aria-hidden="true"
                />
                {crumb.route && !isLast ? (
                  <button
                    type="button"
                    onClick={() => onNavigate(crumb.route!)}
                    className="font-medium text-[#202B38]/75 dark:text-slate-300 hover:text-[#0E2440] dark:hover:text-white truncate transition-colors cursor-pointer"
                  >
                    {crumb.label}
                  </button>
                ) : (
                  <span
                    className="font-semibold text-[#0E2440] dark:text-white truncate"
                    aria-current="page"
                  >
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        <div className="hidden sm:flex items-center gap-3 text-[11px] font-semibold shrink-0">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'services', initialGroup: 'all' })}
            className="text-[#202B38]/65 dark:text-slate-400 hover:text-[#0E76BD] dark:hover:text-[#5BA8DF] transition-colors cursor-pointer"
          >
            All Services
          </button>
          <span aria-hidden="true" className="text-[#0E2440]/20 dark:text-slate-700">|</span>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'professionals' })}
            className="text-[#202B38]/65 dark:text-slate-400 hover:text-[#0E76BD] dark:hover:text-[#5BA8DF] transition-colors cursor-pointer"
          >
            Professionals
          </button>
          <span aria-hidden="true" className="text-[#0E2440]/20 dark:text-slate-700">|</span>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'rentals' })}
            className="text-[#202B38]/65 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Self Help
          </button>
          <span aria-hidden="true" className="text-[#0E2440]/20 dark:text-slate-700">|</span>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'book' })}
            className="text-[#0D8A7E] dark:text-[#4CC3B7] hover:underline cursor-pointer"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};
