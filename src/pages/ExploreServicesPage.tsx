import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, RotateCcw, SlidersHorizontal, Sparkles, Video } from 'lucide-react';
import { SERVICE_GROUP_META, SERVICE_GROUPS, SERVICES } from '../data/services';
import { SURVEY_VIDEOS } from '../data/surveys';
import {
  AvailabilityFilter,
  PageRoute,
  RentalItem,
  SearchHistoryEntry,
  ServiceGroup,
} from '../types/marketplace';
import { filterServices, ServiceFilterCriteria } from '../utils/marketplaceLogic';
import { SafeImage } from '../components/SafeImage';
import { ServiceButton } from '../components/ServiceCard';
import { SmartSearchBar } from '../components/SmartSearchBar';
import { SurveyVideoPlayer } from '../components/SurveyVideoPlayer';
import { ScrollReveal, SPRING_SNAPPY } from '../components/MotionPrimitives';

interface ExploreServicesPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenAi?: (initialQuery?: string, autoRun?: boolean) => void;
  initialQuery?: string;
  initialGroup?: ServiceGroup | 'all';
  rentalItems?: RentalItem[];
  searchHistory?: SearchHistoryEntry[];
  onSaveSearchHistory?: (entry: Omit<SearchHistoryEntry, 'userId' | 'createdAt'>) => void;
}

const FILTER_GROUP_OPTIONS = ['all' as const, ...SERVICE_GROUPS];

const GROUP_HEADING_ACCENT: Record<string, string> = {
  'Events & Celebrations': 'text-rose-700 dark:text-rose-300',
  'Fashion & Personal Services': 'text-purple-700 dark:text-purple-300',
  'Education & Guidance': 'text-[#0E76BD] dark:text-sky-300',
  'Legal & Financial Services': 'text-indigo-700 dark:text-indigo-300',
  'Real Estate & Design': 'text-amber-800 dark:text-amber-300',
  'Fitness & Wellness': 'text-emerald-700 dark:text-emerald-300',
  'Digital & Creative Services': 'text-violet-700 dark:text-violet-300',
  'Home & Maintenance': 'text-[#0D8A7E] dark:text-teal-300',
  'Pet & Other Services': 'text-[#C85A17] dark:text-orange-300',
};

export const ExploreServicesPage: React.FC<ExploreServicesPageProps> = ({
  onNavigate,
  onOpenAi,
  initialQuery = '',
  initialGroup = 'all',
  rentalItems,
  searchHistory,
  onSaveSearchHistory,
}) => {
  const [filters, setFilters] = useState<ServiceFilterCriteria>({
    query: initialQuery,
    group: initialGroup,
    priceRange: 'all',
    minRating: 0,
    availability: 'all',
    maxDistanceKm: 'all',
    sortBy: 'popular',
  });

  const filtered = useMemo(() => filterServices(SERVICES, filters), [filters]);

  const resetFilters = () => {
    setFilters({
      query: '',
      group: 'all',
      priceRange: 'all',
      minRating: 0,
      availability: 'all',
      maxDistanceKm: 'all',
      sortBy: 'popular',
    });
  };

  return (
    <div className="bg-kaamify-mesh min-h-[70vh] py-6 lg:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Banner Header */}
        <div className="relative rounded-3xl overflow-hidden bg-[#092B50] text-white mb-6 shadow-md border border-[#092B50]/15 dark:border-slate-700/70">
          <SafeImage
            src="/src/assets/images/hero_indian_home_1794802897644.jpg"
            alt="Sunlit Delhi NCR home interior"
            fallbackLabel="Explore Services"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#092B50]/95 via-[#09325E]/85 to-[#0B7375]/75"
          />
          <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#4CC3B7] mb-1.5">
                Service Discovery · Delhi NCR
              </p>
              <h1 className="text-2xl sm:text-4xl font-bold text-white mb-1.5">
                Explore {SERVICES.length} Services
              </h1>
              <p className="text-sm text-white/80 max-w-2xl">
                Tap any service button to open included options, transparent rates, and Delhi NCR professionals.
              </p>
            </div>
            {onOpenAi && (
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={() => onOpenAi(filters.query, false)}
                className="btn-3d-amber cta-shimmer no-css-lift px-4 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
              >
                <Sparkles className="w-4 h-4 text-white" aria-hidden="true" />
                <span>Unsure? Ask Kaamify AI</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* Compact Search & Filter Panel */}
        <div className="relative z-30 card-3d rounded-2xl p-4 mb-5 space-y-3.5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 min-w-0">
              <SmartSearchBar
                query={filters.query}
                onQueryChange={(q) =>
                  setFilters((prev) => ({ ...prev, query: q }))
                }
                placeholder={`Search ${SERVICES.length} services or upload a problem photo...`}
                rentalItems={rentalItems}
                searchHistory={searchHistory}
                onNavigate={onNavigate}
                onSaveSearchHistory={onSaveSearchHistory}
              />
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <label
                htmlFor="explore-sort"
                className="text-xs font-medium text-[#202B38]/70 dark:text-slate-300 whitespace-nowrap"
              >
                Sort by
              </label>
              <select
                id="explore-sort"
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sortBy: e.target.value as ServiceFilterCriteria['sortBy'],
                  }))
                }
                className="px-3 py-2 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-sm text-[#0E2440] dark:text-slate-100 bg-white dark:bg-[#13233B] focus:outline-none focus:border-[#0E76BD] dark:focus:border-[#5BA8DF]"
              >
                <option value="popular">Popular First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category group">
            {FILTER_GROUP_OPTIONS.map((grp) => {
              const active = filters.group === grp;
              const meta = SERVICE_GROUP_META.find((m) => m.group === grp);
              return (
                <motion.button
                  key={grp}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setFilters((prev) => ({ ...prev, group: grp }))}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-white'
                      : 'btn-3d-chip text-[#0E2440] dark:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="explore-service-filter-pill"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className="btn-3d-teal absolute inset-0 rounded-xl"
                    />
                  )}
                  <span className="relative z-10">
                    {grp === 'all' ? `All Categories (${SERVICES.length})` : meta ? `${meta.code}: ${meta.shortLabel}` : grp}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#0E2440]/8 dark:border-slate-700/70 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="svc-price-filter"
                className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1"
              >
                Price Range
              </label>
              <select
                id="svc-price-filter"
                value={filters.priceRange}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    priceRange: e.target.value as ServiceFilterCriteria['priceRange'],
                  }))
                }
                className="w-full px-3 py-1.5 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-sm text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value="all">Any Price</option>
                <option value="under-1000">Under ₹1,000</option>
                <option value="1000-2500">₹1,000 – ₹2,500</option>
                <option value="above-2500">Above ₹2,500</option>
                <option value="assessment">Assessment-Based</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="svc-rating-filter"
                className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1"
              >
                Min Rating
              </label>
              <select
                id="svc-rating-filter"
                value={filters.minRating}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    minRating: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-1.5 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-sm text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value={0}>Any Rating</option>
                <option value={4.7}>4.7 &amp; above</option>
                <option value={4.8}>4.8 &amp; above</option>
                <option value={4.9}>4.9 only</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="svc-availability-filter"
                className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1"
              >
                Availability
              </label>
              <select
                id="svc-availability-filter"
                value={filters.availability}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    availability: e.target.value as AvailabilityFilter,
                  }))
                }
                className="w-full px-3 py-1.5 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-sm text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value="all">Any Availability</option>
                <option value="today">Available Today</option>
                <option value="weekends">Weekends &amp; Evenings</option>
                <option value="flexible">Flexible Scheduling</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="svc-distance-filter"
                className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1"
              >
                Distance
              </label>
              <select
                id="svc-distance-filter"
                value={String(filters.maxDistanceKm)}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    maxDistanceKm:
                      e.target.value === 'all' ? 'all' : Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-1.5 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-sm text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value="all">All Delhi NCR</option>
                <option value="3">Within 3 km</option>
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4 text-sm text-[#202B38]/75 dark:text-slate-300">
          <p className="tabular-nums">
            Showing <strong className="text-[#0E2440] dark:text-white">{filtered.length}</strong> of{' '}
            {SERVICES.length} services
          </p>
          {(filters.query ||
            filters.group !== 'all' ||
            filters.priceRange !== 'all' ||
            filters.minRating > 0 ||
            filters.availability !== 'all' ||
            filters.maxDistanceKm !== 'all') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:text-[#0E2440] dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        {/* 3D Service Buttons Grid or Empty State */}
        {filtered.length === 0 ? (
          <div className="card-3d rounded-2xl p-10 text-center max-w-xl mx-auto">
            <SlidersHorizontal
              className="w-8 h-8 text-[#0E76BD] dark:text-[#5BA8DF] mx-auto mb-3"
              aria-hidden="true"
            />
            <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-2">
              No matching services found
            </h2>
            <p className="text-sm text-[#202B38]/75 dark:text-slate-300 mb-5">
              Try adjusting your search keywords, widening the price range, or resetting the category filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-3d-navy px-5 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : filters.group === 'all' && !filters.query.trim() && filters.sortBy === 'popular' ? (
          <div className="space-y-6">
            {SERVICE_GROUP_META.map((meta) => {
              const groupServices = filtered.filter((s) => s.group === meta.group);
              if (groupServices.length === 0) return null;
              return (
                <ScrollReveal key={meta.group} y={14}>
                  <div className="flex items-baseline justify-between gap-2 mb-2.5 pb-1.5 border-b border-[#0E2440]/10 dark:border-slate-800">
                    <h2 className="text-base sm:text-lg font-bold text-[#0E2440] dark:text-white">
                      <span className={`mr-1.5 ${GROUP_HEADING_ACCENT[meta.group] ?? 'text-[#0E76BD]'}`}>
                        {meta.code}:
                      </span>
                      {meta.group}
                    </h2>
                    <span className="text-xs text-[#202B38]/60 dark:text-slate-400 tabular-nums shrink-0">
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
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {filtered.map((service) => (
              <ServiceButton
                key={service.id}
                service={service}
                onExplore={(slug) => onNavigate({ name: 'service-detail', slug })}
              />
            ))}
          </div>
        )}

        {/* On-Ground Service & Partner Survey Videos */}
        <section
          aria-labelledby="services-field-survey-heading"
          className="mt-12 pt-8 border-t border-[#0E2440]/10 dark:border-slate-800 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0D8A7E] dark:text-[#5BA8DF] mb-1">
                <Video className="w-3.5 h-3.5" aria-hidden="true" />
                Delhi NCR Field Survey Videos
              </p>
              <h2
                id="services-field-survey-heading"
                className="text-xl sm:text-2xl font-bold text-[#0E2440] dark:text-white"
              >
                Real Partner &amp; Service Shop Demos
              </h2>
              <p className="text-xs sm:text-sm text-[#202B38]/75 dark:text-slate-300 mt-1 max-w-2xl">
                Watch on-ground interviews with local computer institutes, cyber cafes, and repair technicians across Delhi NCR.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'survey' })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:underline shrink-0 cursor-pointer"
            >
              <span>Open Full Survey Archive</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SURVEY_VIDEOS.map((entry, idx) => (
              <ScrollReveal key={entry.id} delay={idx * 0.06} y={16}>
                <article
                  className="card-3d h-full rounded-2xl overflow-hidden bg-white dark:bg-[#0D1A2D] border border-[#0E2440]/12 dark:border-slate-700/80 flex flex-col"
                >
                  <div className="shrink-0">
                    <SurveyVideoPlayer entry={entry} compact />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-[#0E76BD] dark:text-[#5BA8DF]">
                          Episode {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] dark:bg-slate-800/80 text-[#0D8A7E] dark:text-[#5BA8DF] font-medium truncate">
                          {entry.topicTag}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#0E2440] dark:text-white leading-snug">
                        {entry.title}
                      </h3>
                      <p className="text-xs text-[#202B38]/75 dark:text-slate-300 line-clamp-3">
                        {entry.summary}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[#0E2440]/8 dark:border-slate-700/70 flex items-center gap-1.5 text-[11px] text-[#202B38]/70 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-[#E06D22] shrink-0" aria-hidden="true" />
                      <span className="truncate">{entry.location}</span>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
