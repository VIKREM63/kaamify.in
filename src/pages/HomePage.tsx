import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  Code2,
  Compass,
  Dumbbell,
  GraduationCap,
  HardHat,
  IndianRupee,
  MapPin,
  PartyPopper,
  Pause,
  PawPrint,
  Play,
  RotateCcw,
  Scale,
  Shirt,
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { SERVICE_GROUP_META, SERVICES } from '../data/services';
import { PROFESSIONALS } from '../data/professionals';
import { INITIAL_RENTAL_ITEMS, RENTAL_CATEGORIES } from '../data/rentals';
import {
  PageRoute,
  Professional,
  RentalItem,
  SearchHistoryEntry,
  ServiceGroup,
} from '../types/marketplace';
import { isSaleListing } from '../utils/rentalLogic';
import { formatINR } from '../utils/marketplaceLogic';
import { ProfessionalCard } from '../components/ProfessionalCard';
import { SafeImage } from '../components/SafeImage';
import { ServiceButton } from '../components/ServiceCard';
import { SmartSearchBar } from '../components/SmartSearchBar';
import { Tilt3D } from '../components/Tilt3D';
import {
  AnimatedCounter,
  EASE_OUT_SNAPPY,
  ScrollReveal,
  SPRING_SNAPPY,
} from '../components/MotionPrimitives';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenAi: (initialQuery?: string, autoRun?: boolean) => void;
  savedProIds: string[];
  onToggleSave: (proId: string) => void;
  onBookPro: (pro: Professional) => void;
  rentalItems?: RentalItem[];
  searchHistory?: SearchHistoryEntry[];
  onSaveSearchHistory?: (entry: Omit<SearchHistoryEntry, 'userId' | 'createdAt'>) => void;
}

const SERVICE_FILTER_TABS: { label: string; value: ServiceGroup | 'all'; count: number }[] = [
  { label: 'All Services', value: 'all', count: SERVICES.length },
  ...SERVICE_GROUP_META.map((meta) => ({
    label: meta.shortLabel,
    value: meta.group,
    count: SERVICES.filter((s) => s.group === meta.group).length,
  })),
];

const GROUP_HEADING_ACCENT: Record<ServiceGroup, string> = {
  'Events & Celebrations': 'text-rose-700 dark:text-rose-300',
  'Fashion & Personal Services': 'text-purple-700 dark:text-purple-300',
  'Education & Guidance': 'text-[#0879D9] dark:text-sky-300',
  'Legal & Financial Services': 'text-indigo-700 dark:text-indigo-300',
  'Real Estate & Design': 'text-amber-800 dark:text-amber-300',
  'Fitness & Wellness': 'text-emerald-700 dark:text-emerald-300',
  'Digital & Creative Services': 'text-violet-700 dark:text-violet-300',
  'Home & Maintenance': 'text-[#0B9B9A] dark:text-teal-300',
  'Pet & Other Services': 'text-[#C85A17] dark:text-orange-300',
};

const GROUP_ICON_CONFIG: Record<
  ServiceGroup,
  {
    Icon: React.ComponentType<{ className?: string }>;
    iconClass: string;
    subtitle: string;
  }
> = {
  'Events & Celebrations': {
    Icon: PartyPopper,
    iconClass: 'bg-rose-600 text-white',
    subtitle: 'Planners, chefs, caterers, DJs & photographers',
  },
  'Fashion & Personal Services': {
    Icon: Shirt,
    iconClass: 'bg-purple-600 text-white',
    subtitle: 'Stylists, tailors, beauty pros & chauffeurs',
  },
  'Education & Guidance': {
    Icon: GraduationCap,
    iconClass: 'bg-[#0879D9] text-white',
    subtitle: 'Tutors, career mentors & skill trainers',
  },
  'Legal & Financial Services': {
    Icon: Scale,
    iconClass: 'bg-indigo-600 text-white',
    subtitle: 'Lawyers, CAs, tax & insurance advisors',
  },
  'Real Estate & Design': {
    Icon: Building2,
    iconClass: 'bg-amber-600 text-white',
    subtitle: 'Architects, interiors & property experts',
  },
  'Fitness & Wellness': {
    Icon: Dumbbell,
    iconClass: 'bg-emerald-600 text-white',
    subtitle: 'Trainers, yoga instructors & dietitians',
  },
  'Digital & Creative Services': {
    Icon: Code2,
    iconClass: 'bg-violet-600 text-white',
    subtitle: 'Developers, designers, video & marketing',
  },
  'Home & Maintenance': {
    Icon: Wrench,
    iconClass: 'bg-[#0B9B9A] text-white',
    subtitle: 'Electricians, plumbers, AC, carpentry & cleaning',
  },
  'Pet & Other Services': {
    Icon: PawPrint,
    iconClass: 'bg-[#FF851B] text-white',
    subtitle: 'Pet care, errands, packers & tech support',
  },
};

interface HeroStory {
  id: string;
  label: string;
  kicker: string;
  title: string;
  caption: string;
  slug: string;
  image: string;
  alt: string;
}

const BRAND_BANNER_VIDEO_SRC =
  '/assets/aistudio/fiesta-video-cvid_0c73e9ad01cdd642553f61d654b03a41_69c7fc7b.mp4';

const HERO_STORIES: HeroStory[] = [
  {
    id: 'celebrations',
    label: 'Events & Dining',
    kicker: 'Delhi NCR Rooftops & Homes',
    title: 'Private Chefs & Event Hosts',
    caption: 'From intimate Jain dinners to rooftop celebrations for 50+ guests.',
    slug: 'event-organizer',
    image: '/src/assets/images/svc_event_organizer_1794802899543.jpg',
    alt: 'Evening rooftop celebration dinner overlooking Delhi skyline with warm fairy lights',
  },
  {
    id: 'chef',
    label: 'Private Chef',
    kicker: 'Custom Culinary Briefs',
    title: 'Home Chefs on Demand',
    caption: 'Multi-cuisine menus, dietary rules, and transparent guest-tier pricing.',
    slug: 'chef',
    image: '/src/assets/images/svc_private_chef_1794802899511.jpg',
    alt: 'Private chef plating a fresh dish in a sunlit modern kitchen',
  },
  {
    id: 'interiors',
    label: 'Home & Design',
    kicker: 'Spaces That Feel Alive',
    title: 'Interiors, Gardening & Care',
    caption: 'Architects, interior stylists, and deep-maintenance pros under one roof.',
    slug: 'interior-designer',
    image: '/src/assets/images/hero_indian_home_1794802897644.jpg',
    alt: 'Bright modern Indian living room with warm wood furniture and indoor plants',
  },
  {
    id: 'styling',
    label: 'Personal Style',
    kicker: 'Look Your Sharpest',
    title: 'Stylists, Tailors & Beauty',
    caption: 'Wardrobe refreshes, custom tailoring, and event-ready makeup at home.',
    slug: 'personal-stylist',
    image: '/src/assets/images/svc_styling_beauty_1794802901967.jpg',
    alt: 'Curated neutral linen wardrobe rack and grooming essentials in a bright studio',
  },
];

const POPULAR_SPOTLIGHTS: {
  slug: string;
  label: string;
  image: string;
  alt: string;
  tagline: string;
}[] = [
  {
    slug: 'chef',
    label: 'Private Chef',
    image: '/src/assets/images/svc_private_chef_1794802899511.jpg',
    alt: 'Private chef preparing fresh dinner',
    tagline: 'Custom menus & dietary care',
  },
  {
    slug: 'event-organizer',
    label: 'Event Organizer',
    image: '/src/assets/images/svc_event_organizer_1794802899543.jpg',
    alt: 'Festive rooftop dinner party in Delhi',
    tagline: 'Parties, decor & coordination',
  },
  {
    slug: 'photographer',
    label: 'Photographer',
    image: '/src/assets/images/svc_photography_1794802901084.jpg',
    alt: 'Editorial photography camera session',
    tagline: 'Portraits, weddings & brands',
  },
  {
    slug: 'personal-stylist',
    label: 'Personal Stylist',
    image: '/src/assets/images/svc_styling_beauty_1794802901967.jpg',
    alt: 'Curated wardrobe and beauty kit',
    tagline: 'Wardrobe & occasion styling',
  },
  {
    slug: 'tech-support-professional',
    label: 'Tech Support',
    image: '/src/assets/images/svc_tech_cyber_1794802899794.jpg',
    alt: 'Technician configuring home network',
    tagline: 'Wi-Fi, laptops & security',
  },
  {
    slug: 'pet-care-professional',
    label: 'Pet Care',
    image: '/src/assets/images/svc_pet_care_1794802900180.jpg',
    alt: 'Friendly pet care specialist with dog',
    tagline: 'Sitting, walks & home care',
  },
];

const AI_QUICK_PROMPTS = [
  'Jain dinner chef for 8 guests',
  'AC service in Noida tomorrow',
  'Weekend photographer in South Delhi',
  'Deep home cleaning this weekend',
];

const NCR_ZONES = [
  'South Delhi',
  'Central Delhi',
  'Gurugram',
  'Noida',
  'Greater Noida',
  'Faridabad',
  'Ghaziabad',
];

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenAi,
  savedProIds,
  onToggleSave,
  onBookPro,
  rentalItems,
  searchHistory,
  onSaveSearchHistory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [activeGroup, setActiveGroup] = useState<ServiceGroup | 'all'>('all');
  const [showBannerVideo, setShowBannerVideo] = useState(true);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [storyPaused, setStoryPaused] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsVideoPlaying(false);
      videoRef.current?.pause();
    }
  }, []);

  useEffect(() => {
    if (showBannerVideo || storyPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveStoryIndex((prev) => (prev + 1) % HERO_STORIES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [showBannerVideo, storyPaused]);

  const handleToggleVideoPlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().then(() => setIsVideoPlaying(true)).catch(() => setIsVideoPlaying(false));
    } else {
      el.pause();
      setIsVideoPlaying(false);
    }
  };

  const handleToggleVideoMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !isVideoMuted;
    el.muted = nextMuted;
    setIsVideoMuted(nextMuted);
    if (!nextMuted && el.paused) {
      void el.play().then(() => setIsVideoPlaying(true)).catch(() => setIsVideoPlaying(false));
    }
  };

  const handleReplayVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    void el.play().then(() => setIsVideoPlaying(true)).catch(() => setIsVideoPlaying(false));
  };

  const activeStory = HERO_STORIES[activeStoryIndex];

  const visibleServices = useMemo(() => {
    if (activeGroup === 'all') return SERVICES;
    return SERVICES.filter((svc) => svc.group === activeGroup);
  }, [activeGroup]);

  const featuredPros = useMemo(
    () => PROFESSIONALS.filter((p) => p.featured).slice(0, 3),
    []
  );

  const serviceBySlug = useMemo(() => {
    const map = new Map<string, (typeof SERVICES)[number]>();
    for (const svc of SERVICES) map.set(svc.slug, svc);
    return map;
  }, []);

  const zoneCounts = useMemo(
    () =>
      NCR_ZONES.map((zone) => ({
        zone,
        count: PROFESSIONALS.filter((p) =>
          p.cityZone.toLowerCase().includes(zone.toLowerCase())
        ).length,
      })),
    []
  );

  const activeRentalCatalog = useMemo(() => {
    const source = rentalItems && rentalItems.length > 0 ? rentalItems : INITIAL_RENTAL_ITEMS;
    return source.filter((item) => item.listingStatus === 'Active');
  }, [rentalItems]);

  const rentalCounts = useMemo(() => {
    let rent = 0;
    let sale = 0;
    for (const item of activeRentalCatalog) {
      if (isSaleListing(item)) sale += 1;
      else rent += 1;
    }
    return { rent, sale, total: activeRentalCatalog.length };
  }, [activeRentalCatalog]);

  return (
    <div>
      {/* SECTION A: EDITORIAL PHOTO HERO + INTERACTIVE SPOTLIGHT + SEARCH */}
      <section className="bg-kaamify-mesh bg-editorial-dots border-b border-[#0E2440]/10 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
          {/* 2-Column Editorial Hero Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch mb-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: EASE_OUT_SNAPPY }}
              className="lg:col-span-5 flex flex-col justify-center"
            >
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay: 0.04, ease: EASE_OUT_SNAPPY }}
                className="text-xs font-semibold tracking-wider text-[#0B9B9A] dark:text-[#4CC3B7] mb-3"
              >
                Delhi NCR Service Marketplace
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.08, ease: EASE_OUT_SNAPPY }}
                className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-[#092B50] dark:text-white leading-[1.06] tracking-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                Every Service.{' '}
                <span className="bg-gradient-to-r from-[#0879D9] via-[#0B9B9A] to-[#0879D9] dark:from-[#5BA8DF] dark:via-[#4CC3B7] dark:to-[#5BA8DF] bg-clip-text text-transparent">
                  One Platform.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT_SNAPPY }}
                className="text-base text-[#1E293B]/80 dark:text-slate-300 leading-relaxed mb-6 max-w-lg"
              >
                From private chefs and rooftop events to AC specialists, stylists, legal pros, and home care — compare transparent rates and book with confidence across Delhi NCR.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.19, ease: EASE_OUT_SNAPPY }}
                className="flex flex-wrap items-center gap-3 mb-7"
              >
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="cta-pulse-halo pointer-events-none absolute -inset-1 rounded-xl bg-[#0E76BD]/30 blur-md"
                  />
                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => onNavigate({ name: 'services' })}
                    className="btn-3d-primary cta-shimmer no-css-lift relative px-5 py-3 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Explore {SERVICES.length} Services</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.965 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => onNavigate({ name: 'professionals' })}
                  className="btn-3d-surface no-css-lift px-4 py-3 rounded-xl text-[#092B50] dark:text-slate-100 text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Find Specialists
                </motion.button>
              </motion.div>

              {/* Clean unboxed marketplace proof strip with animated counters */}
              <div className="pt-5 border-t border-[#092B50]/12 dark:border-slate-700/70 grid grid-cols-3 gap-4 max-w-md">
                <div className="hero-float-subtle" style={{ animationDelay: '0s' }}>
                  <AnimatedCounter
                    target={SERVICES.length}
                    duration={0.85}
                    className="block text-xl sm:text-2xl font-bold text-[#092B50] dark:text-white tabular-nums"
                  />
                  <span className="text-xs text-[#202B38]/65 dark:text-slate-400">
                    Service types
                  </span>
                </div>
                <div className="hero-float-subtle" style={{ animationDelay: '0.5s' }}>
                  <AnimatedCounter
                    target={PROFESSIONALS.length}
                    duration={1.05}
                    className="block text-xl sm:text-2xl font-bold text-[#092B50] dark:text-white tabular-nums"
                  />
                  <span className="text-xs text-[#202B38]/65 dark:text-slate-400">
                    NCR specialists
                  </span>
                </div>
                <div className="hero-float-subtle" style={{ animationDelay: '1s' }}>
                  <AnimatedCounter
                    target={0}
                    prefix="₹"
                    className="block text-xl sm:text-2xl font-bold text-[#0B9B9A] dark:text-[#4CC3B7] tabular-nums"
                  />
                  <span className="text-xs text-[#202B38]/65 dark:text-slate-400">
                    Booking fee
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Interactive Editorial Photo Showcase */}
            <div
              className="lg:col-span-7 relative flex"
              onMouseEnter={() => setStoryPaused(true)}
              onMouseLeave={() => setStoryPaused(false)}
              onFocus={() => setStoryPaused(true)}
              onBlur={() => setStoryPaused(false)}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#0879D9]/18 via-[#0B9B9A]/12 to-[#FF851B]/16 blur-2xl"
              />
              <Tilt3D
                maxTilt={2}
                perspective={1500}
                scaleOnHover={1.004}
                className="stage-3d-frame relative w-full rounded-3xl overflow-hidden border border-[#092B50]/12 dark:border-slate-700/70 bg-white dark:bg-[#0F1D32] p-3 sm:p-4 flex flex-col gap-3"
              >
                {/* Dominant Featured Media: Kaamify Intro Video (Default) or Interactive Photo Story */}
                <div className="relative w-full flex-1 aspect-[16/9] min-h-[240px] sm:min-h-[320px] rounded-2xl overflow-hidden bg-[#03142C]">
                  <AnimatePresence mode="wait">
                    {showBannerVideo ? (
                      <motion.div
                        key="brand-video"
                        initial={{ opacity: 0.25, scale: 1.02 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.15, scale: 0.99 }}
                        transition={{ duration: 0.35, ease: EASE_OUT_SNAPPY }}
                        className="relative w-full h-full bg-[#03142C]"
                      >
                        <video
                          ref={videoRef}
                          src={BRAND_BANNER_VIDEO_SRC}
                          autoPlay={isVideoPlaying}
                          muted={isVideoMuted}
                          loop
                          playsInline
                          preload="metadata"
                          onPlay={() => setIsVideoPlaying(true)}
                          onPause={() => setIsVideoPlaying(false)}
                          aria-label="Kaamify — Find the right pro. Book in one place. Brand introduction video"
                          className="w-full h-full object-contain sm:object-cover cursor-pointer"
                          onClick={handleToggleVideoPlay}
                        />

                        {!isVideoPlaying && (
                          <button
                            type="button"
                            onClick={handleToggleVideoPlay}
                            aria-label="Play Kaamify introduction video"
                            className="absolute inset-0 flex items-center justify-center bg-[#03142C]/35 backdrop-blur-[1px] cursor-pointer transition-opacity hover:bg-[#03142C]/25"
                          >
                            <span className="w-14 h-14 rounded-full bg-white/95 text-[#092B50] shadow-xl flex items-center justify-center">
                              <Play className="w-6 h-6 ml-0.5 fill-current" aria-hidden="true" />
                            </span>
                          </button>
                        )}

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#03142C]/75 via-[#03142C]/20 to-transparent" />

                        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 z-10">
                          <span className="px-2.5 py-1 rounded-full bg-[#03142C]/70 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white/90 tracking-wide">
                            Kaamify Intro
                          </span>
                          <div className="flex items-center gap-1.5">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.92 }}
                              transition={SPRING_SNAPPY}
                              onClick={handleToggleVideoPlay}
                              aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
                              title={isVideoPlaying ? 'Pause' : 'Play'}
                              className="w-8 h-8 rounded-full bg-[#03142C]/75 hover:bg-[#0879D9] backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                            >
                              {isVideoPlaying ? (
                                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
                              )}
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.92 }}
                              transition={SPRING_SNAPPY}
                              onClick={handleToggleVideoMute}
                              aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
                              title={isVideoMuted ? 'Unmute' : 'Mute'}
                              className="w-8 h-8 rounded-full bg-[#03142C]/75 hover:bg-[#0879D9] backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                            >
                              {isVideoMuted ? (
                                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.92 }}
                              transition={SPRING_SNAPPY}
                              onClick={handleReplayVideo}
                              aria-label="Replay video"
                              title="Replay"
                              className="w-8 h-8 rounded-full bg-[#03142C]/75 hover:bg-[#0879D9] backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.button
                        key={activeStory.id}
                        type="button"
                        initial={{ opacity: 0.25, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.15, scale: 0.99 }}
                        transition={{ duration: 0.4, ease: EASE_OUT_SNAPPY }}
                        onClick={() =>
                          onNavigate({ name: 'service-detail', slug: activeStory.slug })
                        }
                        className="group relative w-full h-full text-left cursor-pointer bg-[#06182B]"
                      >
                        <SafeImage
                          src={activeStory.image}
                          alt={activeStory.alt}
                          fallbackLabel={activeStory.title}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#06182B]/92 via-[#06182B]/35 to-transparent"
                        />
                        <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6">
                          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                            <div className="max-w-md">
                              <p className="text-xs font-semibold tracking-wide text-[#4CC3B7] mb-1">
                                {activeStory.kicker}
                              </p>
                              <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                                {activeStory.title}
                              </h2>
                              <p className="text-sm text-white/80 mt-1.5 leading-snug">
                                {activeStory.caption}
                              </p>
                            </div>
                            <span className="btn-3d-amber cta-shimmer px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto">
                              <span>Explore</span>
                              <ArrowRight
                                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        </div>
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                {/* Brand Video + 4-Story Interactive Thumbnail Switcher */}
                <div
                  className="grid grid-cols-2 sm:grid-cols-5 gap-2"
                  role="tablist"
                  aria-label="Featured Kaamify video and stories"
                >
                  <motion.button
                    type="button"
                    role="tab"
                    aria-selected={showBannerVideo}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => {
                      setShowBannerVideo(true);
                      setIsVideoPlaying(true);
                    }}
                    className={`group relative col-span-2 sm:col-span-1 rounded-xl overflow-hidden text-left transition-colors cursor-pointer border ${
                      showBannerVideo
                        ? 'border-transparent bg-[#F0F7FD] dark:bg-[#132842]'
                        : 'border-[#092B50]/10 dark:border-slate-700/70 bg-white dark:bg-[#0B1728] hover:border-[#0879D9]/45 dark:hover:border-slate-500'
                    }`}
                  >
                    {showBannerVideo && (
                      <motion.span
                        layoutId="hero-story-ring"
                        transition={SPRING_SNAPPY}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#0879D9] dark:border-[#4CC3B7] z-10"
                      />
                    )}
                    <div className="h-12 sm:h-auto sm:aspect-[16/9] bg-gradient-to-br from-[#03142C] via-[#093260] to-[#0B6F79] flex items-center justify-center relative">
                      <span className="w-7 h-7 rounded-full bg-white/15 border border-white/30 backdrop-blur-sm flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                        <Play className="w-3.5 h-3.5 ml-0.5 fill-current" aria-hidden="true" />
                      </span>
                    </div>
                    <span
                      className={`block px-2 py-1.5 text-[11px] font-semibold truncate ${
                        showBannerVideo
                          ? 'text-[#092B50] dark:text-white'
                          : 'text-[#202B38]/75 dark:text-slate-300'
                      }`}
                    >
                      Brand Video
                    </span>
                  </motion.button>

                  {HERO_STORIES.map((story, idx) => {
                    const isActive = !showBannerVideo && idx === activeStoryIndex;
                    return (
                      <motion.button
                        key={story.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => {
                          setShowBannerVideo(false);
                          setActiveStoryIndex(idx);
                        }}
                        className={`group relative rounded-xl overflow-hidden text-left transition-colors cursor-pointer border ${
                          isActive
                            ? 'border-transparent bg-[#F0F7FD] dark:bg-[#132842]'
                            : 'border-[#092B50]/10 dark:border-slate-700/70 bg-white dark:bg-[#0B1728] hover:border-[#0879D9]/45 dark:hover:border-slate-500'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="hero-story-ring"
                            transition={SPRING_SNAPPY}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#0879D9] dark:border-[#4CC3B7] z-10"
                          />
                        )}
                        <div className="aspect-[16/9] overflow-hidden">
                          <SafeImage
                            src={story.image}
                            alt={story.alt}
                            fallbackLabel={story.label}
                            className={`w-full h-full object-cover transition-transform duration-300 ${
                              isActive
                                ? 'scale-105'
                                : 'opacity-85 group-hover:opacity-100 group-hover:scale-105'
                            }`}
                          />
                        </div>
                        <span
                          className={`block px-2 py-1.5 text-[11px] font-semibold truncate ${
                            isActive
                              ? 'text-[#092B50] dark:text-white'
                              : 'text-[#202B38]/75 dark:text-slate-300'
                          }`}
                        >
                          {story.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </Tilt3D>
            </div>
          </div>

          {/* Full-Width Smart Search & AI Concierge Command Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="relative z-30 text-left">
              <div className="card-3d rounded-2xl bg-white dark:bg-[#0F1D32] p-1">
                <SmartSearchBar
                  query={searchQuery}
                  onQueryChange={setSearchQuery}
                  placeholder="Search service, specialist, tool, or snap a problem photo..."
                  rentalItems={rentalItems}
                  searchHistory={searchHistory}
                  onNavigate={onNavigate}
                  onSaveSearchHistory={onSaveSearchHistory}
                />
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const clean = aiPrompt.trim();
                onOpenAi(clean || searchQuery.trim(), clean.length >= 4);
              }}
              className="card-3d flex items-center bg-white dark:bg-[#0F1D32] rounded-2xl p-1"
            >
              <Sparkles
                className="w-4 h-4 text-[#FF851B] dark:text-[#FFA452] ml-3 shrink-0"
                aria-hidden="true"
              />
              <label htmlFor="hero-ai-input" className="sr-only">
                Ask Kaamify AI what you need
              </label>
              <input
                id="hero-ai-input"
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Ask AI: e.g., Need an electrician & plumber in Gurugram 122002..."
                className="w-full min-w-0 px-2.5 py-2 text-sm text-[#202B38] dark:text-slate-100 placeholder:text-[#202B38]/45 dark:placeholder:text-slate-400 bg-transparent focus:outline-none"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.025 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                className="btn-3d-amber cta-shimmer no-css-lift px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                <span>Ask Kaamify AI</span>
              </motion.button>
            </form>
          </div>

          {/* Unboxed Quick AI Try-It Prompts */}
          <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#202B38]/70 dark:text-slate-400">
            <span className="font-semibold text-[#092B50] dark:text-slate-200">
              Try asking AI:
            </span>
            {AI_QUICK_PROMPTS.map((prompt, idx) => (
              <React.Fragment key={prompt}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#092B50]/25 dark:text-slate-600 hidden sm:inline">
                    ·
                  </span>
                )}
                <motion.button
                  type="button"
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => onOpenAi(prompt, true)}
                  className="hover:text-[#0879D9] dark:hover:text-[#4CC3B7] underline-offset-4 hover:underline transition-colors cursor-pointer"
                >
                  {prompt}
                </motion.button>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION B: POPULAR PHOTOGRAPHIC SPOTLIGHTS */}
      <section className="py-10 lg:py-12 bg-white dark:bg-[#091526] border-b border-[#0E2440]/8 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#0B9B9A] dark:text-[#4CC3B7] mb-1">
                  Curated Highlights
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#092B50] dark:text-white">
                  Most Booked Across Delhi NCR
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('choose-service-section')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="text-sm font-semibold text-[#0879D9] dark:text-[#5BA8DF] hover:text-[#092B50] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                <span>Browse all {SERVICES.length} services</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
            {POPULAR_SPOTLIGHTS.map((item, idx) => {
              const svc = serviceBySlug.get(item.slug);
              return (
                <ScrollReveal key={item.slug} delay={idx * 0.045} y={16}>
                  <motion.button
                    type="button"
                    whileHover={{ y: -4, scale: 1.015 }}
                    whileTap={{ scale: 0.968 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => onNavigate({ name: 'service-detail', slug: item.slug })}
                    className="group relative w-full aspect-[4/5] rounded-2xl overflow-hidden text-left cursor-pointer border border-[#092B50]/10 dark:border-slate-700/70 shadow-sm hover:shadow-xl transition-shadow duration-300"
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.alt}
                      fallbackLabel={item.label}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#06182B]/92 via-[#06182B]/30 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-3.5">
                      <h3 className="text-sm font-bold text-white leading-tight">
                        {item.label}
                      </h3>
                      <p className="text-[11px] text-white/75 leading-snug mt-0.5 line-clamp-1">
                        {item.tagline}
                      </p>
                      {svc && svc.startingPrice !== null && (
                        <p className="text-xs font-semibold text-[#4CC3B7] tabular-nums mt-1.5">
                          From {formatINR(svc.startingPrice)}
                        </p>
                      )}
                    </div>
                  </motion.button>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION C: FULL 55-SERVICE DIRECTORY (CATEGORIES A–I, ORIGINAL COMFORTABLE PADDING) */}
      <section
        id="choose-service-section"
        className="bg-[#F6FAFD] dark:bg-[#0B1728] py-12 lg:py-14 border-b border-[#0E2440]/10 dark:border-slate-800 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col gap-4 mb-7">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#0879D9] dark:text-[#5BA8DF] mb-1">
                    Complete Directory
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#092B50] dark:text-white">
                    Choose a Service Across Categories A–I
                  </h2>
                  <p className="text-sm text-[#202B38]/75 dark:text-slate-300 mt-1">
                    Every service shows upfront starting prices and ratings before you request a specialist.
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.965 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => onNavigate({ name: 'services' })}
                  className="btn-3d-surface no-css-lift px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#092B50] dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto inline-flex items-center gap-1.5"
                >
                  <span>Advanced Filter View</span>
                  <ArrowRight className="w-4 h-4 text-[#0879D9] dark:text-[#5BA8DF]" aria-hidden="true" />
                </motion.button>
              </div>

              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter service buttons by category"
              >
                {SERVICE_FILTER_TABS.map((tab) => {
                  const active = activeGroup === tab.value;
                  return (
                    <motion.button
                      key={tab.value}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setActiveGroup(tab.value)}
                      className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                        active
                          ? 'text-white'
                          : 'btn-3d-chip text-[#092B50] dark:text-slate-200'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="home-service-filter-pill"
                          transition={SPRING_SNAPPY}
                          aria-hidden="true"
                          className="btn-3d-teal absolute inset-0 rounded-xl -z-0"
                        />
                      )}
                      <span className="relative z-10">
                        {tab.label} ({tab.count})
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          <AnimatePresence mode="wait">
            {activeGroup === 'all' ? (
              <motion.div
                key="all-groups"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE_OUT_SNAPPY }}
                className="space-y-7"
              >
                {SERVICE_GROUP_META.map((meta) => {
                  const groupServices = SERVICES.filter((svc) => svc.group === meta.group);
                  const groupVisual = GROUP_ICON_CONFIG[meta.group];
                  const GroupIcon = groupVisual.Icon;
                  return (
                    <ScrollReveal key={meta.group} y={16}>
                      <div className="flex items-center justify-between gap-3 mb-3 pb-2 border-b border-[#092B50]/10 dark:border-slate-800">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`icon-3d w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${groupVisual.iconClass}`}
                            aria-hidden="true"
                          >
                            <GroupIcon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-bold text-[#092B50] dark:text-white leading-tight truncate">
                              <span className={`mr-1.5 ${GROUP_HEADING_ACCENT[meta.group]}`}>
                                {meta.code}:
                              </span>
                              {meta.group}
                            </h3>
                            <p className="text-xs text-[#202B38]/65 dark:text-slate-400 truncate mt-0.5">
                              {groupVisual.subtitle}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-[#202B38]/60 dark:text-slate-400 tabular-nums shrink-0">
                          {groupServices.length} services
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                        {groupServices.map((service) => (
                          <ServiceButton
                            key={service.id}
                            service={service}
                            onExplore={(slug) => onNavigate({ name: 'service-detail', slug })}
                          />
                        ))}
                      </div>
                    </ScrollReveal>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key={activeGroup}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT_SNAPPY }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5"
              >
                {visibleServices.map((service) => (
                  <ServiceButton
                    key={service.id}
                    service={service}
                    onExplore={(slug) => onNavigate({ name: 'service-detail', slug })}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* SECTION D: SELF HELP — RENT OR BUY TOOLS & HEAVY MACHINERY */}
      <section
        id="self-help-section"
        className="relative overflow-hidden py-12 lg:py-14 bg-gradient-to-br from-[#FFF9F2] via-white to-[#F0F7FD] dark:from-[#0C1829] dark:via-[#091526] dark:to-[#0E1E33] border-b border-[#0E2440]/10 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#C85A17] dark:text-[#FFA452] mb-1.5 inline-flex items-center gap-1.5">
                  <HardHat className="w-4 h-4" aria-hidden="true" />
                  <span>Kaamify Self Help · Rent or Buy Direct</span>
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#092B50] dark:text-white leading-tight">
                  Self Help: Rent or Buy Tools &amp; Heavy Machinery
                </h2>
                <p className="text-sm text-[#202B38]/75 dark:text-slate-300 mt-1.5 leading-relaxed">
                  Handle jobs yourself with {rentalCounts.rent} rentable machines &amp; power tools (optional operators) and {rentalCounts.sale} pre-owned items for sale directly from verified Delhi NCR yards.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => onNavigate({ name: 'rentals' })}
                  className="btn-3d-amber cta-shimmer no-css-lift px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>Open Self Help ({rentalCounts.total})</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </div>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
            {RENTAL_CATEGORIES.map((category, idx) => {
              const count = activeRentalCatalog.filter(
                (item) => item.category === category.slug
              ).length;
              return (
                <ScrollReveal key={category.slug} delay={idx * 0.04} y={14}>
                  <motion.button
                    type="button"
                    whileHover={{ y: -4, scale: 1.015 }}
                    whileTap={{ scale: 0.965 }}
                    transition={SPRING_SNAPPY}
                    onClick={() =>
                      onNavigate({ name: 'rentals', category: category.slug })
                    }
                    className="group relative w-full rounded-2xl overflow-hidden text-left border border-[#092B50]/10 dark:border-slate-700/70 bg-white dark:bg-[#0F1D32] shadow-sm hover:shadow-xl transition-shadow cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B1728]">
                      <SafeImage
                        src={category.image}
                        alt={category.imageAlt}
                        fallbackLabel={category.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#06182B]/75 via-transparent to-transparent"
                      />
                      {count > 0 && (
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-[#06182B]/80 backdrop-blur-sm border border-white/15 text-[10.5px] font-semibold text-white tabular-nums">
                          {count} {count === 1 ? 'listing' : 'listings'}
                        </span>
                      )}
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-1">
                      <h3 className="text-sm font-bold text-[#092B50] dark:text-white leading-snug group-hover:text-[#0879D9] dark:group-hover:text-[#4CC3B7] transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-[11px] text-[#202B38]/65 dark:text-slate-400 line-clamp-1">
                        {category.examples}
                      </p>
                    </div>
                  </motion.button>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION E: EDITORIAL 4-STEP FLOW & DELHI NCR COVERAGE */}
      <section className="py-10 lg:py-12 bg-white dark:bg-[#091526] border-b border-[#0E2440]/8 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#0B9B9A] dark:text-[#4CC3B7] mb-1">
                  Simple Booking Flow
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#092B50] dark:text-white">
                  How Kaamify Works
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'how-it-works' })}
                className="btn-3d-surface px-4 py-2 rounded-xl text-xs font-semibold text-[#092B50] dark:text-slate-100 cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                Read full booking guide →
              </button>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Compass,
                step: '01',
                title: 'Pick a Service',
                desc: `Choose from ${SERVICES.length} services or describe the task with Kaamify AI.`,
                badge: 'bg-sky-100/90 dark:bg-sky-500/20 text-[#0879D9] dark:text-sky-300',
              },
              {
                icon: IndianRupee,
                step: '02',
                title: 'See Upfront Rates',
                desc: 'Compare starting prices, packages, and add-ons before booking.',
                badge: 'bg-teal-100/85 dark:bg-teal-500/20 text-[#0B9B9A] dark:text-teal-300',
              },
              {
                icon: UserCheck,
                step: '03',
                title: 'Match Local Pros',
                desc: 'Check ratings, city zones, experience, and live open slots.',
                badge: 'bg-orange-100/90 dark:bg-orange-500/20 text-[#C85A17] dark:text-orange-300',
              },
              {
                icon: CalendarCheck2,
                step: '04',
                title: 'Confirm in Minutes',
                desc: 'Lock your slot with zero upfront booking fee across NCR.',
                badge: 'bg-indigo-100/85 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.step} delay={idx * 0.06} y={18}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={SPRING_SNAPPY}
                    className="card-3d no-css-lift h-full rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`icon-3d w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.badge}`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span
                        className="text-3xl font-extrabold text-[#092B50]/12 dark:text-white/12 tabular-nums leading-none select-none"
                        aria-hidden="true"
                      >
                        {item.step}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#092B50] dark:text-white mb-1">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#202B38]/75 dark:text-slate-300 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Delhi NCR Neighborhood Coverage Strip */}
          <div className="mt-8 pt-6 border-t border-[#092B50]/10 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#092B50] dark:text-white">
              <MapPin className="w-4 h-4 text-[#0B9B9A] dark:text-[#4CC3B7]" aria-hidden="true" />
              <span>Serving Across Delhi NCR</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              {zoneCounts.map(({ zone, count }, idx) => (
                <React.Fragment key={zone}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#092B50]/20 dark:text-slate-600 hidden sm:inline">
                      ·
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'professionals' })}
                    className="text-[#202B38]/80 dark:text-slate-300 hover:text-[#0879D9] dark:hover:text-[#4CC3B7] transition-colors cursor-pointer tabular-nums"
                  >
                    <strong className="font-semibold text-[#092B50] dark:text-white">
                      {zone}
                    </strong>{' '}
                    {count > 0 ? `(${count})` : ''}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F: FEATURED PROFESSIONALS */}
      <section className="py-10 lg:py-14 bg-[#F6FAFD] dark:bg-[#0B1728]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#0879D9] dark:text-[#5BA8DF] mb-1">
                  Verified Demo Specialists
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#092B50] dark:text-white">
                  Featured Professionals
                </h2>
                <p className="text-sm text-[#202B38]/75 dark:text-slate-300 mt-1">
                  Top-rated Delhi NCR specialists with clear pricing, experience details, and instant booking.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'professionals' })}
                className="btn-3d-surface px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#092B50] dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <span>View all {PROFESSIONALS.length} specialists</span>
                <ArrowRight className="w-4 h-4 text-[#0879D9] dark:text-[#5BA8DF]" aria-hidden="true" />
              </button>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredPros.map((pro, idx) => (
              <ScrollReveal key={pro.id} delay={idx * 0.07} y={20}>
                <ProfessionalCard
                  pro={pro}
                  isSaved={savedProIds.includes(pro.id)}
                  onToggleSave={onToggleSave}
                  onViewProfile={(id) =>
                    onNavigate({ name: 'professional-profile', id })
                  }
                  onBookNow={onBookPro}
                />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION G: PHOTOGRAPHIC BOTTOM CTA BANNER */}
      <section className="relative overflow-hidden text-white py-14 lg:py-16 bg-[#092B50]">
        <SafeImage
          src="/src/assets/images/svc_property_home_1794802901307.jpg"
          alt="Modern Delhi NCR residential architecture"
          fallbackLabel="Kaamify Delhi NCR"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#092B50]/95 via-[#083A63]/88 to-[#0B7375]/82"
        />
        <ScrollReveal className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wider text-[#4CC3B7] mb-2">
                Delhi NCR · {SERVICES.length} Services · {PROFESSIONALS.length} Specialists
              </p>
              <h2
                className="text-2xl sm:text-4xl font-bold text-white leading-tight mb-2"
                style={{ textWrap: 'balance' }}
              >
                Ready to Book a Trusted Professional?
              </h2>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                Compare local pros, configure your exact requirements, or snap a photo for Kaamify AI to match the right expert in seconds.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={() => onNavigate({ name: 'professionals' })}
                className="btn-3d-amber cta-shimmer no-css-lift px-6 py-3 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Find a Professional</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={() => onOpenAi('', false)}
                className="btn-3d-glass cta-shimmer no-css-lift px-5 py-3 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Ask Kaamify AI</span>
              </motion.button>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
