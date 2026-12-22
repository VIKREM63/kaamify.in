import React, { useMemo, useState } from 'react';
import { RotateCcw, Sparkles, Users } from 'lucide-react';
import { PROFESSIONALS } from '../data/professionals';
import { SERVICES } from '../data/services';
import {
  AvailabilityFilter,
  PageRoute,
  Professional,
  RentalItem,
  SearchHistoryEntry,
} from '../types/marketplace';
import {
  filterAndSortProfessionals,
  ProfessionalFilterCriteria,
} from '../utils/marketplaceLogic';
import { ProfessionalCard } from '../components/ProfessionalCard';
import { SafeImage } from '../components/SafeImage';
import { SmartSearchBar } from '../components/SmartSearchBar';

interface FindProfessionalsPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenAi?: (initialQuery?: string, autoRun?: boolean) => void;
  savedProIds: string[];
  onToggleSave: (proId: string) => void;
  onBookPro: (pro: Professional) => void;
  rentalItems?: RentalItem[];
  searchHistory?: SearchHistoryEntry[];
  onSaveSearchHistory?: (entry: Omit<SearchHistoryEntry, 'userId' | 'createdAt'>) => void;
}

const CITY_ZONES = [
  'all',
  'South Delhi',
  'Central Delhi',
  'Gurugram',
  'Noida',
  'Dwarka',
  'Faridabad',
];

export const FindProfessionalsPage: React.FC<FindProfessionalsPageProps> = ({
  onNavigate,
  onOpenAi,
  savedProIds,
  onToggleSave,
  onBookPro,
  rentalItems,
  searchHistory,
  onSaveSearchHistory,
}) => {
  const [filters, setFilters] = useState<ProfessionalFilterCriteria>({
    query: '',
    serviceSlug: 'all',
    cityZone: 'all',
    maxDistanceKm: 'all',
    minExperienceYears: 0,
    minRating: 0,
    availability: 'all',
    maxPrice: 'all',
    sortBy: 'recommended',
  });

  const results = useMemo(
    () => filterAndSortProfessionals(PROFESSIONALS, filters),
    [filters]
  );

  const resetFilters = () => {
    setFilters({
      query: '',
      serviceSlug: 'all',
      cityZone: 'all',
      maxDistanceKm: 'all',
      minExperienceYears: 0,
      minRating: 0,
      availability: 'all',
      maxPrice: 'all',
      sortBy: 'recommended',
    });
  };

  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Banner Header */}
        <div className="relative rounded-3xl overflow-hidden bg-[#092B50] text-white mb-8 shadow-md border border-[#092B50]/15 dark:border-slate-700/70">
          <SafeImage
            src="/src/assets/images/svc_event_organizer_1794802899543.jpg"
            alt="Delhi NCR specialists and rooftop gathering"
            fallbackLabel="Find Professionals"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#092B50]/95 via-[#09325E]/86 to-[#0B7375]/74"
          />
          <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#4CC3B7] mb-1.5">
                Delhi NCR Specialists Directory
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
                Find Professionals
              </h1>
              <p className="text-sm sm:text-base text-white/80 max-w-2xl">
                Compare {PROFESSIONALS.length} profiles by service specialty, Delhi NCR locality, experience, rating, availability, and transparent starting price.
              </p>
            </div>
            {onOpenAi && (
              <button
                type="button"
                onClick={() => onOpenAi(filters.query, false)}
                className="btn-3d-amber px-4 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
              >
                <Sparkles className="w-4 h-4 text-white" aria-hidden="true" />
                <span>Let AI Pick a Specialist</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter & Sort Card */}
        <div className="relative z-30 card-3d rounded-2xl p-5 mb-8 space-y-5">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 min-w-0">
              <SmartSearchBar
                query={filters.query}
                onQueryChange={(q) =>
                  setFilters((prev) => ({ ...prev, query: q }))
                }
                cityZone={filters.cityZone}
                placeholder="Search specialists by name, skill, or upload a problem photo..."
                rentalItems={rentalItems}
                searchHistory={searchHistory}
                onNavigate={onNavigate}
                onSaveSearchHistory={onSaveSearchHistory}
              />
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <label
                htmlFor="pro-sort"
                className="text-xs font-medium text-[#202B38]/70 dark:text-slate-300 whitespace-nowrap"
              >
                Sort by
              </label>
              <select
                id="pro-sort"
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sortBy: e.target.value as ProfessionalFilterCriteria['sortBy'],
                  }))
                }
                className="px-3 py-2.5 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-sm text-[#0E2440] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value="recommended">Recommended</option>
                <option value="highest-rated">Highest Rated</option>
                <option value="most-experienced">Most Experienced</option>
                <option value="price-low">Price: Low to High</option>
              </select>
            </div>
          </div>

          {/* Detailed Filters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3.5 pt-4 border-t border-[#0E2440]/8 dark:border-slate-700/70">
            <div>
              <label htmlFor="f-service" className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1">
                Service Type
              </label>
              <select
                id="f-service"
                value={filters.serviceSlug}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, serviceSlug: e.target.value }))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-xs text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value="all">All Services ({PROFESSIONALS.length})</option>
                {SERVICES.map((svc) => {
                  const count = PROFESSIONALS.filter((p) => p.serviceSlug === svc.slug).length;
                  return (
                    <option key={svc.id} value={svc.slug}>
                      {svc.shortName} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label htmlFor="f-zone" className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1">
                Location
              </label>
              <select
                id="f-zone"
                value={filters.cityZone}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, cityZone: e.target.value }))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-xs text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                {CITY_ZONES.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone === 'all' ? 'All Delhi NCR' : zone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-dist" className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1">
                Distance
              </label>
              <select
                id="f-dist"
                value={String(filters.maxDistanceKm)}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    maxDistanceKm:
                      e.target.value === 'all' ? 'all' : Number(e.target.value),
                  }))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-xs text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value="all">Any Distance</option>
                <option value="3">Within 3 km</option>
                <option value="5">Within 5 km</option>
                <option value="8">Within 8 km</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-exp" className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1">
                Experience
              </label>
              <select
                id="f-exp"
                value={filters.minExperienceYears}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    minExperienceYears: Number(e.target.value),
                  }))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-xs text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value={0}>Any Experience</option>
                <option value={5}>5+ years</option>
                <option value={8}>8+ years</option>
                <option value={10}>10+ years</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-rating" className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1">
                Rating
              </label>
              <select
                id="f-rating"
                value={filters.minRating}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    minRating: Number(e.target.value),
                  }))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-xs text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value={0}>Any Rating</option>
                <option value={4.7}>4.7 &amp; above</option>
                <option value={4.8}>4.8 &amp; above</option>
                <option value={4.9}>4.9 only</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-avail" className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1">
                Availability
              </label>
              <select
                id="f-avail"
                value={filters.availability}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    availability: e.target.value as AvailabilityFilter,
                  }))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-xs text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value="all">Any</option>
                <option value="today">Available Today</option>
                <option value="weekends">Weekends</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-price" className="block text-xs font-medium text-[#202B38]/70 dark:text-slate-300 mb-1">
                Max Starting Price
              </label>
              <select
                id="f-price"
                value={String(filters.maxPrice)}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    maxPrice:
                      e.target.value === 'all' ? 'all' : Number(e.target.value),
                  }))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-xs text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
              >
                <option value="all">Any Budget</option>
                <option value="1000">Up to ₹1,000</option>
                <option value="2000">Up to ₹2,000</option>
                <option value="3000">Up to ₹3,000</option>
              </select>
            </div>
          </div>
        </div>

        {/* Result summary */}
        <div className="flex items-center justify-between mb-6 text-sm text-[#202B38]/75 dark:text-slate-300">
          <p className="tabular-nums">
            Showing <strong className="text-[#0E2440] dark:text-white">{results.length}</strong> of{' '}
            <strong className="text-[#0E2440] dark:text-white">{PROFESSIONALS.length}</strong> demo professionals
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:text-[#0E2440] dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        </div>

        {/* Listings */}
        {results.length === 0 ? (
          <div className="card-3d rounded-2xl p-12 text-center max-w-xl mx-auto">
            <Users className="w-8 h-8 text-[#0E76BD] dark:text-[#5BA8DF] mx-auto mb-3" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-2">
              No professionals matched those filters
            </h2>
            <p className="text-sm text-[#202B38]/75 dark:text-slate-300 mb-6">
              Try expanding your distance radius, selecting All Delhi NCR, or resetting filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-3d-navy px-5 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
            >
              Show All Professionals
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((pro) => (
              <ProfessionalCard
                key={pro.id}
                pro={pro}
                isSaved={savedProIds.includes(pro.id)}
                onToggleSave={onToggleSave}
                onViewProfile={(id) =>
                  onNavigate({ name: 'professional-profile', id })
                }
                onBookNow={onBookPro}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
