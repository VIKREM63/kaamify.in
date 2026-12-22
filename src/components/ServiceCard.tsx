import React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Apple,
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  Camera,
  CarFront,
  ChefHat,
  Clapperboard,
  ClipboardList,
  Code2,
  Compass,
  DraftingCompass,
  Dumbbell,
  Film,
  Flame,
  GraduationCap,
  Hammer,
  HeartHandshake,
  Home,
  KeyRound,
  Landmark,
  Laptop,
  LayoutGrid,
  Lightbulb,
  Megaphone,
  Music2,
  PackageCheck,
  Paintbrush,
  Palette,
  PartyPopper,
  PawPrint,
  PenTool,
  Receipt,
  Scale,
  Scissors,
  Share2,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sofa,
  Sparkles,
  Sprout,
  TrendingUp,
  Truck,
  Utensils,
  Video,
  Wallet,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { ServiceCategory } from '../types/marketplace';
import { formatINR } from '../utils/marketplaceLogic';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface ServiceButtonProps {
  service: ServiceCategory;
  onExplore: (slug: string) => void;
}

const CATEGORY_THEMES: Record<
  ServiceCategory['group'],
  {
    cardSurface: string;
    topBar: string;
    iconGradient: string;
    watermarkClass: string;
    arrowCircle: string;
    accentText: string;
    priceText: string;
    dividerClass: string;
    hoverBorder: string;
    shineTint: string;
  }
> = {
  'Events & Celebrations': {
    cardSurface:
      'bg-gradient-to-br from-rose-50 via-white to-orange-50/70 dark:from-rose-950/55 dark:via-[#101F35] dark:to-[#18162E]',
    topBar: 'from-rose-500 via-pink-500 to-amber-400',
    iconGradient: 'from-rose-500 to-pink-600 shadow-rose-500/35',
    watermarkClass: 'text-rose-500/12 dark:text-rose-400/12',
    arrowCircle: 'bg-rose-500/12 text-rose-600 group-hover:bg-rose-500 group-hover:text-white dark:bg-rose-400/15 dark:text-rose-300 dark:group-hover:bg-rose-500',
    accentText: 'text-rose-600 dark:text-rose-300',
    priceText: 'text-rose-700 dark:text-rose-200',
    dividerClass: 'border-rose-500/12 dark:border-rose-400/15',
    hoverBorder: 'hover:border-rose-400/60 dark:hover:border-rose-400/50',
    shineTint: 'from-rose-400/18',
  },
  'Fashion & Personal Services': {
    cardSurface:
      'bg-gradient-to-br from-purple-50 via-white to-fuchsia-50/70 dark:from-purple-950/55 dark:via-[#101F35] dark:to-[#1D1535]',
    topBar: 'from-purple-500 via-fuchsia-500 to-pink-400',
    iconGradient: 'from-purple-600 to-fuchsia-600 shadow-purple-500/35',
    watermarkClass: 'text-purple-500/12 dark:text-purple-400/12',
    arrowCircle: 'bg-purple-500/12 text-purple-600 group-hover:bg-purple-600 group-hover:text-white dark:bg-purple-400/15 dark:text-purple-300 dark:group-hover:bg-purple-500',
    accentText: 'text-purple-600 dark:text-purple-300',
    priceText: 'text-purple-800 dark:text-purple-200',
    dividerClass: 'border-purple-500/12 dark:border-purple-400/15',
    hoverBorder: 'hover:border-purple-400/60 dark:hover:border-purple-400/50',
    shineTint: 'from-purple-400/18',
  },
  'Education & Guidance': {
    cardSurface:
      'bg-gradient-to-br from-sky-50 via-white to-blue-50/75 dark:from-sky-950/55 dark:via-[#101F35] dark:to-[#0C2545]',
    topBar: 'from-[#0879D9] via-sky-500 to-cyan-400',
    iconGradient: 'from-[#0879D9] to-sky-600 shadow-sky-500/35',
    watermarkClass: 'text-[#0879D9]/12 dark:text-sky-400/12',
    arrowCircle: 'bg-[#0879D9]/12 text-[#0879D9] group-hover:bg-[#0879D9] group-hover:text-white dark:bg-sky-400/15 dark:text-sky-300 dark:group-hover:bg-[#0879D9]',
    accentText: 'text-[#0879D9] dark:text-sky-300',
    priceText: 'text-[#09477D] dark:text-sky-200',
    dividerClass: 'border-[#0879D9]/12 dark:border-sky-400/15',
    hoverBorder: 'hover:border-[#0879D9]/55 dark:hover:border-sky-400/50',
    shineTint: 'from-sky-400/18',
  },
  'Legal & Financial Services': {
    cardSurface:
      'bg-gradient-to-br from-indigo-50 via-white to-slate-50 dark:from-indigo-950/55 dark:via-[#101F35] dark:to-[#13203D]',
    topBar: 'from-indigo-600 via-blue-600 to-cyan-500',
    iconGradient: 'from-indigo-600 to-blue-700 shadow-indigo-500/35',
    watermarkClass: 'text-indigo-500/12 dark:text-indigo-400/12',
    arrowCircle: 'bg-indigo-500/12 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-400/15 dark:text-indigo-300 dark:group-hover:bg-indigo-500',
    accentText: 'text-indigo-600 dark:text-indigo-300',
    priceText: 'text-indigo-800 dark:text-indigo-200',
    dividerClass: 'border-indigo-500/12 dark:border-indigo-400/15',
    hoverBorder: 'hover:border-indigo-400/60 dark:hover:border-indigo-400/50',
    shineTint: 'from-indigo-400/18',
  },
  'Real Estate & Design': {
    cardSurface:
      'bg-gradient-to-br from-amber-50 via-white to-orange-50/70 dark:from-amber-950/50 dark:via-[#101F35] dark:to-[#241D14]',
    topBar: 'from-amber-500 via-orange-500 to-yellow-400',
    iconGradient: 'from-amber-500 to-orange-600 shadow-amber-500/35',
    watermarkClass: 'text-amber-600/12 dark:text-amber-400/12',
    arrowCircle: 'bg-amber-500/14 text-amber-700 group-hover:bg-amber-500 group-hover:text-white dark:bg-amber-400/15 dark:text-amber-300 dark:group-hover:bg-amber-500',
    accentText: 'text-amber-700 dark:text-amber-300',
    priceText: 'text-amber-900 dark:text-amber-200',
    dividerClass: 'border-amber-500/15 dark:border-amber-400/15',
    hoverBorder: 'hover:border-amber-400/65 dark:hover:border-amber-400/50',
    shineTint: 'from-amber-400/20',
  },
  'Fitness & Wellness': {
    cardSurface:
      'bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 dark:from-emerald-950/55 dark:via-[#101F35] dark:to-[#0C2926]',
    topBar: 'from-emerald-500 via-green-500 to-teal-400',
    iconGradient: 'from-emerald-500 to-teal-600 shadow-emerald-500/35',
    watermarkClass: 'text-emerald-500/12 dark:text-emerald-400/12',
    arrowCircle: 'bg-emerald-500/12 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-400/15 dark:text-emerald-300 dark:group-hover:bg-emerald-500',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    priceText: 'text-emerald-800 dark:text-emerald-200',
    dividerClass: 'border-emerald-500/12 dark:border-emerald-400/15',
    hoverBorder: 'hover:border-emerald-400/60 dark:hover:border-emerald-400/50',
    shineTint: 'from-emerald-400/18',
  },
  'Digital & Creative Services': {
    cardSurface:
      'bg-gradient-to-br from-violet-50 via-white to-indigo-50/70 dark:from-violet-950/55 dark:via-[#101F35] dark:to-[#18153A]',
    topBar: 'from-violet-600 via-purple-500 to-sky-400',
    iconGradient: 'from-violet-600 to-indigo-600 shadow-violet-500/35',
    watermarkClass: 'text-violet-500/12 dark:text-violet-400/12',
    arrowCircle: 'bg-violet-500/12 text-violet-700 group-hover:bg-violet-600 group-hover:text-white dark:bg-violet-400/15 dark:text-violet-300 dark:group-hover:bg-violet-500',
    accentText: 'text-violet-700 dark:text-violet-300',
    priceText: 'text-violet-800 dark:text-violet-200',
    dividerClass: 'border-violet-500/12 dark:border-violet-400/15',
    hoverBorder: 'hover:border-violet-400/60 dark:hover:border-violet-400/50',
    shineTint: 'from-violet-400/18',
  },
  'Home & Maintenance': {
    cardSurface:
      'bg-gradient-to-br from-teal-50 via-white to-cyan-50/70 dark:from-teal-950/55 dark:via-[#101F35] dark:to-[#0A2733]',
    topBar: 'from-[#0B9B9A] via-teal-500 to-sky-400',
    iconGradient: 'from-[#0B9B9A] to-cyan-600 shadow-teal-500/35',
    watermarkClass: 'text-[#0B9B9A]/12 dark:text-teal-400/12',
    arrowCircle: 'bg-[#0B9B9A]/12 text-[#0B9B9A] group-hover:bg-[#0B9B9A] group-hover:text-white dark:bg-teal-400/15 dark:text-teal-300 dark:group-hover:bg-[#0B9B9A]',
    accentText: 'text-[#0B9B9A] dark:text-teal-300',
    priceText: 'text-[#075E5D] dark:text-teal-200',
    dividerClass: 'border-[#0B9B9A]/12 dark:border-teal-400/15',
    hoverBorder: 'hover:border-[#0B9B9A]/55 dark:hover:border-teal-400/50',
    shineTint: 'from-teal-400/18',
  },
  'Pet & Other Services': {
    cardSurface:
      'bg-gradient-to-br from-orange-50 via-white to-amber-50/70 dark:from-orange-950/50 dark:via-[#101F35] dark:to-[#281912]',
    topBar: 'from-[#FF851B] via-orange-500 to-rose-400',
    iconGradient: 'from-[#FF851B] to-orange-600 shadow-orange-500/35',
    watermarkClass: 'text-[#FF851B]/14 dark:text-orange-400/12',
    arrowCircle: 'bg-[#FF851B]/14 text-[#C85A17] group-hover:bg-[#FF851B] group-hover:text-white dark:bg-orange-400/15 dark:text-orange-300 dark:group-hover:bg-[#FF851B]',
    accentText: 'text-[#C85A17] dark:text-orange-300',
    priceText: 'text-[#9A420C] dark:text-orange-200',
    dividerClass: 'border-[#FF851B]/15 dark:border-orange-400/15',
    hoverBorder: 'hover:border-[#FF851B]/60 dark:hover:border-orange-400/50',
    shineTint: 'from-orange-400/20',
  },
};

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  // Category A: Events & Celebrations
  'event-organizer': PartyPopper,
  'wedding-planner': HeartHandshake,
  'photographer': Camera,
  'videographer': Video,
  'dj-and-music-performer': Music2,
  'caterer': Utensils,
  'chef': ChefHat,
  'makeup-artist': Sparkles,

  // Category B: Fashion & Personal Services
  'fashion-designer': Palette,
  'tailor': Scissors,
  'personal-stylist': Shirt,
  'beauty-professional': Sparkles,
  'personal-assistant': ClipboardList,
  'chauffeur-driver': CarFront,

  // Category C: Education & Guidance
  'tutor': BookOpen,
  'career-counsellor': Compass,
  'educational-consultant': GraduationCap,
  'skill-development-trainer': Lightbulb,

  // Category D: Legal & Financial Services
  'lawyer': Scale,
  'chartered-accountant': Calculator,
  'tax-consultant': Receipt,
  'stockbroker': TrendingUp,
  'insurance-agent': ShieldCheck,
  'financial-services-professional': Landmark,

  // Category E: Real Estate & Design
  'real-estate-agent': KeyRound,
  'architect': DraftingCompass,
  'interior-designer': Sofa,
  'home-designer': Home,
  'property-consultant': Building2,

  // Category F: Fitness & Wellness
  'fitness-trainer': Dumbbell,
  'dietitian': Apple,
  'yoga-instructor': Activity,
  'wellness-professional': Flame,

  // Category G: Digital & Creative Services
  'graphic-designer': PenTool,
  'website-developer': Code2,
  'social-media-manager': Share2,
  'digital-marketing-specialist': Megaphone,
  'video-editor': Film,
  'content-creator': Clapperboard,
  'business-consultant': BarChart3,

  // Category H: Home & Maintenance
  'electrician': Zap,
  'plumber': Wrench,
  'ac-repair-professional': Wind,
  'appliance-repair-professional': PackageCheck,
  'cleaning-professional': Sparkles,
  'home-organiser': LayoutGrid,
  'gardening-professional': Sprout,
  'pest-control-professional': ShieldCheck,
  'carpenter': Hammer,
  'painter': Paintbrush,

  // Category I: Pet & Other Services
  'pet-care-professional': PawPrint,
  'pet-groomer': Scissors,
  'personal-errand-assistant': ShoppingBag,
  'packers-and-movers': Truck,
  'tech-support-professional': Laptop,
};

export const ServiceCard: React.FC<ServiceButtonProps> = ({ service, onExplore }) => {
  const Icon =
    SERVICE_ICONS[service.slug] ??
    (service.group === 'Legal & Financial Services' ? Wallet : Briefcase);
  const theme = CATEGORY_THEMES[service.group];

  const priceLabel =
    service.startingPrice !== null
      ? formatINR(service.startingPrice)
      : 'Custom Quote';

  return (
    <motion.button
      type="button"
      onClick={() => onExplore(service.slug)}
      aria-label={`Explore ${service.name}`}
      whileHover={{ y: -4, scale: 1.015 }}
      whileTap={{ scale: 0.968 }}
      transition={SPRING_SNAPPY}
      className={`card-3d no-css-lift group relative w-full rounded-2xl overflow-hidden p-4 pt-4.5 flex flex-col text-left cursor-pointer h-full ${theme.cardSurface} ${theme.hoverBorder}`}
    >
      {/* Vibrant Top Gradient Accent Strip */}
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[3.5px] bg-gradient-to-r ${theme.topBar}`}
      />

      {/* Subtle Hover Light Tint */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${theme.shineTint} via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
      />

      {/* Smooth Diagonal Light-Sheen Sweep */}
      <span
        aria-hidden="true"
        className="service-sheen pointer-events-none absolute inset-y-0 -left-8 w-2/3 bg-gradient-to-r from-transparent via-white/45 dark:via-white/18 to-transparent"
      />

      {/* Decorative Watermark Icon (Depth Without Photos) */}
      <Icon
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-3 -right-3 w-20 h-20 -rotate-12 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 ${theme.watermarkClass}`}
      />

      {/* Top Icon & Rating Row */}
      <div className="relative z-10 flex items-center justify-between gap-2 w-full">
        <span
          className={`icon-3d w-10 h-10 rounded-xl bg-gradient-to-br text-white flex items-center justify-center shrink-0 shadow-md transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6 group-hover:-translate-y-0.5 ${theme.iconGradient}`}
          aria-hidden="true"
        >
          <Icon className="w-5 h-5" />
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#092B50] dark:text-white tabular-nums shrink-0">
          <span className="text-[#FF851B]" aria-hidden="true">★</span>
          <span>{service.averageRating.toFixed(1)}</span>
        </span>
      </div>

      {/* Title & Short Description */}
      <div className="relative z-10 mt-3 mb-3.5">
        <h3 className="text-[14.5px] font-extrabold text-[#092B50] dark:text-white leading-snug tracking-tight group-hover:text-[#0879D9] dark:group-hover:text-[#7EC4F7] transition-colors line-clamp-1">
          {service.name}
        </h3>
        <p className="text-[11.5px] text-[#202B38]/75 dark:text-slate-300/85 leading-snug line-clamp-2 mt-1">
          {service.shortDescription}
        </p>
      </div>

      {/* Price & Circular Arrow Footer */}
      <div
        className={`relative z-10 mt-auto pt-2.5 w-full flex items-center justify-between gap-2 border-t ${theme.dividerClass}`}
      >
        <div className="min-w-0">
          <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-[#202B38]/55 dark:text-slate-400">
            {service.startingPrice !== null ? 'Starts at' : 'Pricing'}
          </span>
          <span className={`block text-[13px] font-extrabold tabular-nums truncate leading-tight ${theme.priceText}`}>
            {priceLabel}
          </span>
        </div>

        <span
          className={`w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 transition-all duration-200 group-hover:translate-x-0.5 ${theme.arrowCircle}`}
          aria-hidden="true"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </motion.button>
  );
};

export const ServiceButton = ServiceCard;
