import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CalendarCheck,
  CheckCircle2,
  Construction,
  Drill,
  Gauge,
  Hammer,
  HardHat,
  Layers,
  MapPin,
  Package,
  Plus,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Tractor,
  Zap,
} from 'lucide-react';
import { RENTAL_CATEGORIES } from '../data/rentals';
import {
  CustomerAccount,
  PageRoute,
  RentalBooking,
  RentalCategorySlug,
  RentalItem,
  RentalReview,
  ResidentVerificationProfile,
  SearchHistoryEntry,
} from '../types/marketplace';
import { formatINR } from '../utils/marketplaceLogic';
import {
  getDisplayMachineryPrice,
  getRealItemReviewStats,
  isItemAvailableForWindow,
  isSaleListing,
} from '../utils/rentalLogic';
import { SafeImage } from '../components/SafeImage';
import { ListRentalItemModal } from '../components/ListRentalItemModal';
import { ResidentVerifyModal } from '../components/ResidentVerifyModal';
import { SmartSearchBar } from '../components/SmartSearchBar';

interface CommunityRentalsPageProps {
  initialCategory?: RentalCategorySlug;
  account: CustomerAccount;
  residentProfile: ResidentVerificationProfile;
  items: RentalItem[];
  bookings: RentalBooking[];
  reviews: RentalReview[];
  savedRentalIds: string[];
  isAdminUser: boolean;
  onNavigate: (route: PageRoute) => void;
  onToggleSaveRental: (itemId: string) => void;
  onSaveRentalItem: (item: RentalItem) => void;
  onSaveResidentProfile: (profile: ResidentVerificationProfile) => void;
  searchHistory?: SearchHistoryEntry[];
  onSaveSearchHistory?: (entry: Omit<SearchHistoryEntry, 'userId' | 'createdAt'>) => void;
}

const CATEGORY_ICONS: Record<
  RentalCategorySlug,
  React.ComponentType<{ className?: string }>
> = {
  'earthmoving-jcb': Construction,
  'cranes-lifting': HardHat,
  'tractors-farm': Tractor,
  'concrete-road': Gauge,
  'generators-compressors': Zap,
  'power-tools-welding': Hammer,
  'material-handling': Layers,
  'drilling-boring': Drill,
};

export const CommunityRentalsPage: React.FC<CommunityRentalsPageProps> = ({
  initialCategory,
  account,
  residentProfile,
  items,
  bookings,
  reviews,
  savedRentalIds,
  isAdminUser,
  onNavigate,
  onToggleSaveRental,
  onSaveRentalItem,
  onSaveResidentProfile,
  searchHistory,
  onSaveSearchHistory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [listingTypeFilter, setListingTypeFilter] = useState<
    'all' | 'rent' | 'sale'
  >('all');
  const [selectedCategory, setSelectedCategory] = useState<
    RentalCategorySlug | 'all'
  >(initialCategory || 'all');
  const [priceFilter, setPriceFilter] = useState<
    'all' | 'under-2500' | '2500-8000' | '8000-plus' | 'sale-under-5l' | 'sale-5l-15l' | 'sale-15l-plus'
  >('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'all' | 'available-now' | 'this-weekend'
  >('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [showListModal, setShowListModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  const visibleCatalogItems = useMemo(
    () => items.filter((item) => item.listingStatus === 'Active'),
    [items]
  );

  const rentCount = useMemo(
    () => visibleCatalogItems.filter((i) => !isSaleListing(i)).length,
    [visibleCatalogItems]
  );
  const saleCount = useMemo(
    () => visibleCatalogItems.filter((i) => isSaleListing(i)).length,
    [visibleCatalogItems]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of RENTAL_CATEGORIES) {
      counts[cat.slug] = visibleCatalogItems.filter((i) => {
        if (i.category !== cat.slug) return false;
        if (listingTypeFilter === 'rent') return !isSaleListing(i);
        if (listingTypeFilter === 'sale') return isSaleListing(i);
        return true;
      }).length;
    }
    return counts;
  }, [visibleCatalogItems, listingTypeFilter]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleCatalogItems.filter((item) => {
      const forSale = isSaleListing(item);
      if (listingTypeFilter === 'rent' && forSale) return false;
      if (listingTypeFilter === 'sale' && !forSale) return false;

      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (verifiedOnly && !item.ownerVerified) {
        return false;
      }

      const effectivePrice = getDisplayMachineryPrice(item);
      if (priceFilter === 'under-2500' && (forSale || effectivePrice >= 2500)) return false;
      if (
        priceFilter === '2500-8000' &&
        (forSale || effectivePrice < 2500 || effectivePrice > 8000)
      ) {
        return false;
      }
      if (priceFilter === '8000-plus' && (forSale || effectivePrice <= 8000)) return false;
      if (priceFilter === 'sale-under-5l' && (!forSale || effectivePrice >= 500000)) return false;
      if (
        priceFilter === 'sale-5l-15l' &&
        (!forSale || effectivePrice < 500000 || effectivePrice > 1500000)
      ) {
        return false;
      }
      if (priceFilter === 'sale-15l-plus' && (!forSale || effectivePrice <= 1500000)) return false;

      if (!isItemAvailableForWindow(item, availabilityFilter, bookings)) {
        return false;
      }

      if (q) {
        const haystack = `${item.title} ${item.description} ${item.specsLabel ?? ''} ${item.hoursLoggedLabel ?? ''} ${item.ownerName} ${item.societyName} ${item.localityZone} ${item.category} ${forSale ? 'for sale buy purchase used' : 'rent hire shift'}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    visibleCatalogItems,
    listingTypeFilter,
    selectedCategory,
    verifiedOnly,
    priceFilter,
    availabilityFilter,
    bookings,
    searchQuery,
  ]);

  const clearFilters = () => {
    setSearchQuery('');
    setListingTypeFilter('all');
    setSelectedCategory('all');
    setPriceFilter('all');
    setAvailabilityFilter('all');
    setVerifiedOnly(false);
  };

  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen transition-colors">
      {/* Header Banner */}
      <section className="bg-white dark:bg-[#0B1728] border-b border-[#0E2440]/10 dark:border-slate-800 py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0D8A7E] dark:text-[#5BA8DF]">
                <Package className="w-4 h-4" aria-hidden="true" />
                <span>Kaamify Self Help · Heavy Machinery &amp; Site Tools</span>
              </div>
              <h1
                className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0E2440] dark:text-white tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Rent or Buy JCBs, Cranes, Drills &amp; Heavy Machinery Direct From Yards.
              </h1>
              <p className="text-sm sm:text-base text-[#202B38]/75 dark:text-slate-300 leading-relaxed">
                Hire site-ready equipment with optional certified operators, or purchase inspected pre-owned JCBs, Hydra/Farana cranes, and drilling rigs directly from verified Delhi NCR contractors, site yards, and farm owners.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowVerifyModal(true)}
                className="btn-3d-surface px-4 py-2.5 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck
                  className={`w-4 h-4 ${
                    residentProfile.verificationStatus === 'Verified Resident'
                      ? 'text-[#0D8A7E] dark:text-[#5BA8DF]'
                      : 'text-[#E06D22]'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {residentProfile.verificationStatus === 'Verified Resident'
                    ? 'Verified Yard / Owner'
                    : residentProfile.verificationStatus === 'Pending Admin Approval'
                    ? 'Verification Pending'
                    : 'Verify Yard / Fleet'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowListModal(true)}
                className="btn-3d-teal px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>List Machinery / Tool</span>
              </button>
            </div>
          </div>

          {/* Role Dashboards & Privacy Strip */}
          <div className="mt-6 pt-5 border-t border-[#0E2440]/10 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#202B38]/75 dark:text-slate-300">
              <Shield className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0" aria-hidden="true" />
              <span>
                Exact plot numbers &amp; direct phone numbers stay hidden until approval. Security deposits are held separately and never auto-deducted without a documented dispute.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onNavigate({ name: 'account', tab: 'rentals-customer' })
                }
                className="btn-3d-surface px-3 py-1.5 rounded-lg font-semibold text-[#0E2440] dark:text-slate-100 cursor-pointer"
              >
                My Machinery Bookings ({bookings.filter((b) => b.renterId === account.id).length})
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigate({ name: 'account', tab: 'rentals-owner' })
                }
                className="btn-3d-surface px-3 py-1.5 rounded-lg font-semibold text-[#0E2440] dark:text-slate-100 cursor-pointer"
              >
                Fleet / Yard Dashboard ({items.filter((i) => i.ownerId === account.id).length})
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigate({ name: 'account', tab: 'rentals-admin' })
                }
                className="btn-3d-surface px-3 py-1.5 rounded-lg font-semibold text-[#0E76BD] dark:text-[#5BA8DF] cursor-pointer"
              >
                {isAdminUser ? 'Admin Rentals' : 'Moderation / Admin'}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-10">
        {/* 8 Machinery Category Cards */}
        <section aria-labelledby="rental-categories-heading">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2
                id="rental-categories-heading"
                className="text-lg sm:text-xl font-bold text-[#0E2440] dark:text-white"
              >
                Browse by Machinery Category
              </h2>
              <p className="text-xs sm:text-sm text-[#202B38]/70 dark:text-slate-400">
                Select any of the 8 heavy equipment &amp; commercial tool categories to filter site-ready units.
              </p>
            </div>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="text-xs font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:underline cursor-pointer"
              >
                Show All Categories
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
            {RENTAL_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.slug];
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(isSelected ? 'all' : cat.slug)
                  }
                  className={`card-3d rounded-2xl overflow-hidden text-left transition-all cursor-pointer flex flex-col ${
                    isSelected
                      ? 'ring-2 ring-[#0E76BD] dark:ring-[#5BA8DF]'
                      : ''
                  }`}
                >
                  <div className="relative h-24 sm:h-28 w-full overflow-hidden bg-[#0E2440]/5 dark:bg-[#13233B]">
                    <SafeImage
                      src={cat.image}
                      alt={cat.imageAlt}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E2440]/75 via-transparent to-transparent" />
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold drop-shadow-xs">
                        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-white/90 shrink-0">
                        {categoryCounts[cat.slug] ?? 0}
                      </span>
                    </div>
                  </div>
                  <div className="p-2.5 sm:p-3 flex-1">
                    <p className="text-[11px] text-[#202B38]/75 dark:text-slate-300 line-clamp-2 leading-snug">
                      {cat.examples}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Search & Marketplace Filters */}
        <section
          aria-label="Filter machinery rental and sale listings"
          className="card-3d rounded-2xl p-4 sm:p-5 space-y-4"
        >
          {/* Listing Mode Switcher: All / For Rent / For Sale */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#0E2440]/10 dark:border-slate-700/70">
            <div className="inline-flex flex-wrap items-center gap-2" role="group" aria-label="Listing mode filter">
              {[
                { id: 'all' as const, label: `All Equipment (${visibleCatalogItems.length})` },
                { id: 'rent' as const, label: `For Rent (${rentCount})` },
                { id: 'sale' as const, label: `For Sale · Used Machinery (${saleCount})` },
              ].map((tab) => {
                const active = listingTypeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setListingTypeFilter(tab.id);
                      setPriceFilter('all');
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? tab.id === 'sale'
                          ? 'btn-3d-amber text-white'
                          : 'btn-3d-navy text-white'
                        : 'btn-3d-surface text-[#0E2440] dark:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] text-[#202B38]/70 dark:text-slate-400">
              Includes pre-owned JCBs, Hydra/Farana cranes &amp; drill rigs for outright purchase
            </span>
          </div>

          <div className="relative z-30 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 min-w-0">
              <SmartSearchBar
                query={searchQuery}
                onQueryChange={setSearchQuery}
                placeholder="Search machinery, tools, or upload a photo..."
                rentalItems={items}
                searchHistory={searchHistory}
                onNavigate={onNavigate}
                onSaveSearchHistory={onSaveSearchHistory}
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(
                    e.target.value as RentalCategorySlug | 'all'
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0E2440]/15 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
              >
                <option value="all">All 8 Machinery Categories</option>
                {RENTAL_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Filter by price range"
                value={priceFilter}
                onChange={(e) =>
                  setPriceFilter(
                    e.target.value as
                      | 'all'
                      | 'under-2500'
                      | '2500-8000'
                      | '8000-plus'
                      | 'sale-under-5l'
                      | 'sale-5l-15l'
                      | 'sale-15l-plus'
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0E2440]/15 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
              >
                <option value="all">
                  {listingTypeFilter === 'sale' ? 'Any Sale Price' : 'Any Price / Rate'}
                </option>
                {listingTypeFilter !== 'sale' && (
                  <>
                    <option value="under-2500">Rent: Under ₹2,500/day</option>
                    <option value="2500-8000">Rent: ₹2,500 – ₹8,000/day</option>
                    <option value="8000-plus">Rent: Above ₹8,000/day</option>
                  </>
                )}
                {listingTypeFilter !== 'rent' && (
                  <>
                    <option value="sale-under-5l">Buy: Under ₹5 Lakh</option>
                    <option value="sale-5l-15l">Buy: ₹5L – ₹15 Lakh</option>
                    <option value="sale-15l-plus">Buy: Above ₹15 Lakh</option>
                  </>
                )}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Filter by availability"
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(
                    e.target.value as
                      | 'all'
                      | 'available-now'
                      | 'this-weekend'
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0E2440]/15 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
              >
                <option value="all">All Dates</option>
                <option value="available-now">Available Today</option>
                <option value="this-weekend">This Weekend</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-[#202B38]/80 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="rounded border-[#0E2440]/30 text-[#0D8A7E]"
                />
                <span>Verified yards &amp; fleet owners only</span>
              </label>
              <span className="text-[#202B38]/60 dark:text-slate-400 inline-flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Showing <strong className="tabular-nums">{filteredItems.length}</strong> machines
              </span>
            </div>

            {(searchQuery ||
              listingTypeFilter !== 'all' ||
              selectedCategory !== 'all' ||
              priceFilter !== 'all' ||
              availabilityFilter !== 'all' ||
              verifiedOnly) && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:underline cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>
        </section>

        {/* Marketplace Listings Grid */}
        <section aria-label="Heavy machinery rental marketplace">
          {filteredItems.length === 0 ? (
            <div className="card-3d rounded-2xl p-10 text-center space-y-3">
              <p className="text-base font-bold text-[#0E2440] dark:text-white">
                No machinery listings match your filters
              </p>
              <p className="text-sm text-[#202B38]/70 dark:text-slate-300 max-w-md mx-auto">
                Try clearing one of the filters or list your own machine or tool fleet for contractors across NCR.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn-3d-surface px-4 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 cursor-pointer"
                >
                  Clear Filters
                </button>
                <button
                  type="button"
                  onClick={() => setShowListModal(true)}
                  className="btn-3d-teal px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                >
                  List Machinery / Tool
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => {
                const isSaved = savedRentalIds.includes(item.id);
                const forSale = isSaleListing(item);
                const displayPrice = getDisplayMachineryPrice(item);
                const reviewStats = getRealItemReviewStats(item.id, reviews);
                const isAvailToday = isItemAvailableForWindow(
                  item,
                  'available-now',
                  bookings
                );

                return (
                  <article
                    key={item.id}
                    className="card-3d rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-52 w-full bg-[#0E2440]/5 dark:bg-[#13233B]">
                        <SafeImage
                          src={item.photos[0]}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold shadow-xs ${
                              forSale
                                ? 'bg-[#E06D22] text-white'
                                : 'bg-[#0D8A7E] text-white'
                            }`}
                          >
                            {forSale ? 'For Sale' : 'For Rent'}
                          </span>
                          <span className="px-2.5 py-1 rounded-md bg-white/95 dark:bg-[#0B1728]/95 text-[11px] font-semibold text-[#0E2440] dark:text-slate-100 shadow-xs">
                            {item.condition}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleSaveRental(item.id)}
                          aria-label={
                            isSaved ? `Remove ${item.title} from saved items` : `Save ${item.title}`
                          }
                          aria-pressed={isSaved}
                          className={`absolute top-3 right-3 p-2 rounded-xl shadow-xs transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-[#E06D22] text-white'
                              : 'bg-white/95 dark:bg-[#0B1728]/95 text-[#0E2440] dark:text-slate-200 hover:text-[#E06D22]'
                          }`}
                        >
                          <Bookmark
                            className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className="p-5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-bold text-[#0E2440] dark:text-white leading-snug line-clamp-2">
                            {item.title}
                          </h3>
                          <div className="text-right shrink-0">
                            <span className="text-base font-bold text-[#0E2440] dark:text-white tabular-nums">
                              {formatINR(displayPrice)}
                            </span>
                            <span className="block text-[11px] text-[#202B38]/60 dark:text-slate-400">
                              {forSale
                                ? 'Outright Sale'
                                : item.shiftHoursLabel
                                ? `/ ${item.shiftHoursLabel.replace('/ Day', 'shift')}`
                                : '/ day'}
                            </span>
                          </div>
                        </div>

                        {item.specsLabel && (
                          <p className="text-xs font-medium text-[#0E76BD] dark:text-[#5BA8DF] line-clamp-1">
                            {item.specsLabel}
                          </p>
                        )}

                        <div className="text-xs text-[#202B38]/75 dark:text-slate-300 space-y-1">
                          <p className="flex items-center gap-1.5">
                            <MapPin
                              className="w-3.5 h-3.5 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.societyName}</span>
                          </p>
                          <p className="text-[11px] text-[#202B38]/60 dark:text-slate-400 pl-5 truncate">
                            {forSale ? 'Yard Gate:' : 'Dispatch:'} {item.localityZone}
                          </p>
                        </div>

                        <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#202B38]/75 dark:text-slate-300">
                          {item.ownerVerified &&
                          item.ownerVerificationLabel === 'Verified Resident' ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#0D8A7E] dark:text-[#5BA8DF]">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              {item.ownerName} · Verified Yard
                            </span>
                          ) : (
                            <span className="text-[#202B38]/65 dark:text-slate-400">
                              {item.ownerName} · Unverified
                            </span>
                          )}
                          <span aria-hidden="true">·</span>
                          {forSale ? (
                            <span className="font-semibold text-[#E06D22] dark:text-[#F2985A] tabular-nums">
                              {item.yearOfManufacture ? `${item.yearOfManufacture} Model` : 'Pre-Owned'}
                              {item.hoursLoggedLabel ? ` · ${item.hoursLoggedLabel}` : ''}
                            </span>
                          ) : (
                            <>
                              <span>
                                Deposit:{' '}
                                <strong className="tabular-nums">
                                  {item.depositAmount > 0
                                    ? formatINR(item.depositAmount)
                                    : 'None'}
                                </strong>
                              </span>
                              {item.operatorAvailable && (item.operatorDailyRate ?? 0) > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#E06D22] dark:text-[#F2985A] font-semibold tabular-nums">
                                    Operator +{formatINR(item.operatorDailyRate ?? 0)}/day
                                  </span>
                                </>
                              )}
                            </>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[#202B38]/65 dark:text-slate-400 pt-1.5 border-t border-[#0E2440]/8 dark:border-slate-700/70">
                          <span className="inline-flex items-center gap-1">
                            <CalendarCheck className="w-3.5 h-3.5 text-[#0D8A7E]" aria-hidden="true" />
                            {forSale
                              ? 'Yard inspection open'
                              : isAvailToday
                              ? 'Ready for dispatch'
                              : 'Check schedule'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-[#E06D22]" aria-hidden="true" />
                            {reviewStats.count > 0 && reviewStats.average !== null
                              ? `${reviewStats.average} (${reviewStats.count} verified)`
                              : forSale
                              ? 'RC & log checked at yard'
                              : 'No reviews yet'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-1 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ name: 'rental-detail', id: item.id })
                        }
                        className="btn-3d-surface flex-1 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ name: 'rental-detail', id: item.id })
                        }
                        className={`${
                          forSale ? 'btn-3d-amber' : 'btn-3d-navy'
                        } flex-1 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer`}
                      >
                        {forSale ? 'Buy / Inspect' : 'Book Machine'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ListRentalItemModal
        isOpen={showListModal}
        onClose={() => setShowListModal(false)}
        account={account}
        residentProfile={residentProfile}
        onSaveItem={onSaveRentalItem}
      />

      <ResidentVerifyModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        account={account}
        profile={residentProfile}
        onSaveProfile={onSaveResidentProfile}
      />
    </div>
  );
};
