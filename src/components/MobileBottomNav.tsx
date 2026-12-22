import React from 'react';
import { motion } from 'framer-motion';
import { CalendarPlus, Home, LayoutGrid, User, Users } from 'lucide-react';
import { CustomerAccount, PageRoute } from '../types/marketplace';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface MobileBottomNavProps {
  currentRoute: PageRoute;
  account: CustomerAccount;
  bookingCount: number;
  onNavigate: (route: PageRoute) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentRoute,
  account,
  bookingCount,
  onNavigate,
}) => {
  const items: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    route: PageRoute;
    active: boolean;
    accent?: boolean;
    badge?: number;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      route: { name: 'home' },
      active: currentRoute.name === 'home',
    },
    {
      id: 'services',
      label: 'Services',
      icon: LayoutGrid,
      route: { name: 'services', initialGroup: 'all' },
      active: currentRoute.name === 'services' || currentRoute.name === 'service-detail',
    },
    {
      id: 'book',
      label: 'Book',
      icon: CalendarPlus,
      route: { name: 'book' },
      active: currentRoute.name === 'book',
      accent: true,
    },
    {
      id: 'pros',
      label: 'Pros',
      icon: Users,
      route: { name: 'professionals' },
      active:
        currentRoute.name === 'professionals' ||
        currentRoute.name === 'professional-profile',
    },
    {
      id: 'account',
      label: account.isSignedIn ? 'Account' : 'Log In',
      icon: User,
      route: account.isSignedIn ? { name: 'account', tab: 'bookings' } : { name: 'login' },
      active:
        currentRoute.name === 'account' ||
        currentRoute.name === 'login' ||
        currentRoute.name === 'signup' ||
        currentRoute.name === 'reset-password',
      badge: account.isSignedIn && bookingCount > 0 ? bookingCount : undefined,
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 dark:bg-[#0B1728]/95 backdrop-blur-md border-t border-[#0E2440]/12 dark:border-slate-700/80 shadow-[0_-6px_20px_-8px_rgba(14,36,64,0.18)] dark:shadow-[0_-6px_22px_-8px_rgba(0,0,0,0.65)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 h-16 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              onClick={() => onNavigate(item.route)}
              aria-current={item.active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                item.active
                  ? 'text-[#0E76BD] dark:text-[#4CC3B7]'
                  : item.accent
                  ? 'text-[#0D8A7E] dark:text-[#4CC3B7]'
                  : 'text-[#202B38]/65 dark:text-slate-400 hover:text-[#0E2440] dark:hover:text-white'
              }`}
            >
              {item.active && (
                <motion.span
                  layoutId="mobile-bottom-active"
                  transition={SPRING_SNAPPY}
                  aria-hidden="true"
                  className="absolute top-0 inset-x-3 h-[3px] rounded-b-full bg-gradient-to-r from-[#0E76BD] to-[#0D8A7E] dark:from-[#5BA8DF] dark:to-[#4CC3B7]"
                />
              )}

              <span className="relative">
                {item.accent ? (
                  <span className="w-8 h-8 -mt-1 rounded-xl bg-gradient-to-br from-[#0D8A7E] to-[#0E76BD] text-white flex items-center justify-center shadow-md shadow-[#0D8A7E]/25">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                ) : (
                  <Icon className="w-5 h-5" aria-hidden="true" />
                )}
                {item.badge !== undefined && (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#E06D22] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </span>
              <span className="text-[10.5px] font-semibold leading-none mt-0.5">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};
