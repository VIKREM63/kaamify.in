import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Dumbbell,
  GraduationCap,
  HardHat,
  Home,
  LayoutGrid,
  PartyPopper,
  PawPrint,
  Scale,
  Shirt,
  Users,
  Video,
  Wrench,
} from 'lucide-react';
import { SERVICES } from '../data/services';
import { PageRoute, ServiceGroup } from '../types/marketplace';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface CategoryQuickBarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

interface QuickBarItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  route: PageRoute;
  isActive: (route: PageRoute) => boolean;
}

const GROUP_QUICK_ITEMS: {
  group: ServiceGroup;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
}[] = [
  { group: 'Events & Celebrations', label: 'Events', icon: PartyPopper, iconColor: 'text-rose-500 dark:text-rose-400' },
  { group: 'Fashion & Personal Services', label: 'Fashion', icon: Shirt, iconColor: 'text-purple-500 dark:text-purple-400' },
  { group: 'Education & Guidance', label: 'Education', icon: GraduationCap, iconColor: 'text-[#0879D9] dark:text-sky-400' },
  { group: 'Legal & Financial Services', label: 'Legal & CA', icon: Scale, iconColor: 'text-indigo-500 dark:text-indigo-400' },
  { group: 'Real Estate & Design', label: 'Design', icon: Building2, iconColor: 'text-amber-600 dark:text-amber-400' },
  { group: 'Fitness & Wellness', label: 'Fitness', icon: Dumbbell, iconColor: 'text-emerald-600 dark:text-emerald-400' },
  { group: 'Digital & Creative Services', label: 'Digital', icon: Code2, iconColor: 'text-violet-600 dark:text-violet-400' },
  { group: 'Home & Maintenance', label: 'Home Care', icon: Wrench, iconColor: 'text-[#0B9B9A] dark:text-teal-400' },
  { group: 'Pet & Other Services', label: 'Pets & More', icon: PawPrint, iconColor: 'text-[#E06D22] dark:text-orange-400' },
];

const QUICK_BAR_ITEMS: QuickBarItem[] = [
  {
    id: 'home',
    label: 'Home',
    icon: Home,
    iconColor: 'text-[#0E76BD] dark:text-[#5BA8DF]',
    route: { name: 'home' },
    isActive: (r) => r.name === 'home',
  },
  {
    id: 'all-services',
    label: `All ${SERVICES.length}`,
    icon: LayoutGrid,
    iconColor: 'text-[#0D8A7E] dark:text-[#4CC3B7]',
    route: { name: 'services', initialGroup: 'all' },
    isActive: (r) =>
      r.name === 'services' && (!r.initialGroup || r.initialGroup === 'all'),
  },
  ...GROUP_QUICK_ITEMS.map((item) => ({
    id: `grp-${item.group}`,
    label: item.label,
    icon: item.icon,
    iconColor: item.iconColor,
    route: { name: 'services' as const, initialGroup: item.group },
    isActive: (r: PageRoute) =>
      r.name === 'services' && r.initialGroup === item.group,
  })),
  {
    id: 'professionals',
    label: 'Find Pros',
    icon: Users,
    iconColor: 'text-[#0879D9] dark:text-sky-400',
    route: { name: 'professionals' },
    isActive: (r) => r.name === 'professionals' || r.name === 'professional-profile',
  },
  {
    id: 'self-help',
    label: 'Self Help',
    icon: HardHat,
    iconColor: 'text-amber-600 dark:text-amber-400',
    route: { name: 'rentals' },
    isActive: (r) => r.name === 'rentals' || r.name === 'rental-detail',
  },
  {
    id: 'survey',
    label: 'Survey Videos',
    icon: Video,
    iconColor: 'text-[#E06D22] dark:text-orange-400',
    route: { name: 'survey' },
    isActive: (r) => r.name === 'survey',
  },
];

export const CategoryQuickBar: React.FC<CategoryQuickBarProps> = ({
  currentRoute,
  onNavigate,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const scrollByAmount = (delta: number) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div
      className="relative z-30 bg-white/90 dark:bg-[#091526]/92 backdrop-blur-md border-b border-[#0E2440]/10 dark:border-slate-800/80 transition-colors"
      aria-label="Category and section quick bar"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative flex items-center gap-1">
        <button
          type="button"
          onClick={() => scrollByAmount(-240)}
          aria-label="Scroll categories left"
          className="hidden md:inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#0E2440]/65 dark:text-slate-300 hover:bg-[#F0F5FA] dark:hover:bg-[#13233B] shrink-0 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div
          ref={scrollerRef}
          role="navigation"
          aria-label="Service categories quick bar"
          className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar py-2 scroll-smooth"
        >
          {QUICK_BAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.isActive(currentRoute);
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
                onClick={() => onNavigate(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0E2440] dark:text-white'
                    : 'text-[#202B38]/72 dark:text-slate-300 hover:text-[#0E2440] dark:hover:text-white hover:bg-[#F1F6FB]/80 dark:hover:bg-[#13233B]/75'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="quickbar-active-pill"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-[#EBF4FC] dark:bg-[#132842] border border-[#0E76BD]/25 dark:border-[#4CC3B7]/35"
                  />
                )}
                <Icon
                  className={`relative z-10 w-3.5 h-3.5 shrink-0 ${
                    active ? 'text-[#0E76BD] dark:text-[#4CC3B7]' : item.iconColor
                  }`}
                  aria-hidden="true"
                />
                <span className="relative z-10">{item.label}</span>
              </motion.button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(240)}
          aria-label="Scroll categories right"
          className="hidden md:inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#0E2440]/65 dark:text-slate-300 hover:bg-[#F0F5FA] dark:hover:bg-[#13233B] shrink-0 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
