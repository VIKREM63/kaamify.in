import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Clock,
  ImagePlus,
  Loader2,
  Package,
  Search,
  Sparkles,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { PROFESSIONALS } from '../data/professionals';
import { INITIAL_RENTAL_ITEMS } from '../data/rentals';
import { SERVICES } from '../data/services';
import {
  PageRoute,
  Professional,
  RentalItem,
  SearchHistoryEntry,
  ServiceCategory,
  SmartMatchResponse,
} from '../types/marketplace';
import { formatINR } from '../utils/marketplaceLogic';
import { isSaleListing } from '../utils/rentalLogic';
import {
  CompressedImagePayload,
  compressImageToJpeg,
  requestSmartMatch,
} from '../utils/smartMatchClient';
import { CameraCaptureModal } from './CameraCaptureModal';

function tokenizeQuery(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0);
}

function scoreTextMatch(
  tokens: string[],
  rawQuery: string,
  primary: string,
  secondary: string,
  keywords: string[] = []
): number {
  if (tokens.length === 0) return 0;
  const p = primary.toLowerCase();
  const s = secondary.toLowerCase();
  const kwList = keywords.map((k) => k.toLowerCase());
  const kwJoined = kwList.join(' ');
  const full = `${p} ${kwJoined} ${s}`;

  // Every query token must appear somewhere in the item fields
  for (const token of tokens) {
    if (!full.includes(token)) return 0;
  }

  let score = 10;
  if (p === rawQuery) score += 120;
  else if (p.startsWith(rawQuery)) score += 80;
  else if (p.includes(rawQuery)) score += 55;

  for (const kw of kwList) {
    if (kw === rawQuery) score += 70;
    else if (kw.includes(rawQuery)) score += 30;
  }

  for (const token of tokens) {
    if (p.split(/\s+/).includes(token)) score += 28;
    else if (p.includes(token)) score += 18;
    if (kwList.some((kw) => kw === token)) score += 24;
    else if (kwJoined.includes(token)) score += 12;
  }

  return score;
}

export function runInstantCatalogSearch(
  rawInput: string,
  rentalItems: RentalItem[],
  cityZone?: string
): {
  services: ServiceCategory[];
  professionals: Professional[];
  rentals: RentalItem[];
} {
  const rawQuery = rawInput.trim().toLowerCase();
  const tokens = tokenizeQuery(rawQuery);
  if (tokens.length === 0) {
    return { services: [], professionals: [], rentals: [] };
  }

  const services = SERVICES.map((svc) => ({
    item: svc,
    score: scoreTextMatch(
      tokens,
      rawQuery,
      svc.name,
      `${svc.shortName} ${svc.group} ${svc.shortDescription} ${svc.options.join(' ')}`,
      svc.keywords
    ),
  }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.item.averageRating - a.item.averageRating)
    .map((entry) => entry.item);

  const normalizedZone = cityZone && cityZone !== 'all' ? cityZone.toLowerCase() : '';

  const professionals = PROFESSIONALS.map((pro) => {
    let score = scoreTextMatch(
      tokens,
      rawQuery,
      pro.name,
      `${pro.serviceName} ${pro.headline} ${pro.cityZone} ${pro.serviceAreas.join(' ')} ${pro.servicesOffered.join(' ')}`,
      [...pro.skills, pro.serviceSlug.replace(/-/g, ' ')]
    );
    if (score > 0 && normalizedZone && pro.cityZone.toLowerCase().includes(normalizedZone)) {
      score += 12;
    }
    return { item: pro, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.item.rating - a.item.rating)
    .map((entry) => entry.item);

  const rentals = rentalItems
    .filter((r) => r.listingStatus === 'Active')
    .map((rental) => {
      const modeText = isSaleListing(rental) ? 'buy sale purchase second hand' : 'rent hire rental';
      const score = scoreTextMatch(
        tokens,
        rawQuery,
        rental.title,
        `${rental.category.replace(/-/g, ' ')} ${rental.description} ${rental.specsLabel ?? ''} ${rental.societyName} ${modeText}`,
        [rental.condition, rental.category.replace(/-/g, ' ')]
      );
      return { item: rental, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  return { services, professionals, rentals };
}

interface SearchDropdownProps {
  queryText: string;
  modeLabel: string;
  services: ServiceCategory[];
  professionals: Professional[];
  rentals: RentalItem[];
  onNavigate: (route: PageRoute) => void;
  onDismiss: () => void;
  onClear?: () => void;
}

const SearchDropdownContent: React.FC<SearchDropdownProps> = ({
  queryText,
  modeLabel,
  services,
  professionals,
  rentals,
  onNavigate,
  onDismiss,
  onClear,
}) => {
  const totalCount = services.length + professionals.length + rentals.length;

  return (
    <div
      role="region"
      aria-label="Search results"
      className="rounded-2xl bg-white dark:bg-[#0F1D32] border border-[#0E76BD]/25 dark:border-slate-700 shadow-2xl overflow-hidden"
    >
      <div className="px-4 py-2.5 bg-[#F6FAFD] dark:bg-[#13233B] border-b border-[#0E2440]/10 dark:border-slate-700/80 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E2440] dark:text-white truncate">
          <Search className="w-3.5 h-3.5 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0" aria-hidden="true" />
          <span className="truncate">
            {totalCount === 0
              ? 'No matches found'
              : `${totalCount} ${totalCount === 1 ? 'result' : 'results'}`}
          </span>
          <span className="font-normal text-[#202B38]/60 dark:text-slate-400 shrink-0">
            · {modeLabel}
          </span>
        </span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close search results"
          className="p-1 rounded-lg text-[#202B38]/60 hover:text-[#0E2440] dark:text-slate-400 dark:hover:text-white cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {totalCount === 0 ? (
        <div className="p-5 text-center space-y-2">
          <p className="text-sm font-semibold text-[#0E2440] dark:text-white">
            No services, specialists, or Self Help items matched &ldquo;{queryText}&rdquo;
          </p>
          <p className="text-xs text-[#202B38]/65 dark:text-slate-400">
            Try searching for &ldquo;chef&rdquo;, &ldquo;electrician&rdquo;, &ldquo;plumber&rdquo;, &ldquo;AC repair&rdquo;, or &ldquo;JCB&rdquo;.
          </p>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="mt-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:bg-[#EBF4FC] dark:hover:bg-[#132842] cursor-pointer"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="max-h-96 overflow-y-auto divide-y divide-[#0E2440]/8 dark:divide-slate-800">
          {services.length > 0 && (
            <div className="p-3 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0E76BD] dark:text-[#5BA8DF] flex items-center gap-1 px-1.5 pb-0.5">
                <Wrench className="w-3 h-3" aria-hidden="true" />
                Services
              </p>
              {services.slice(0, 5).map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => {
                    onDismiss();
                    onNavigate({ name: 'service-detail', slug: item.slug });
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F6FAFD] dark:hover:bg-[#13233B] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-[#0E2440] dark:text-white truncate">
                      {item.name}
                    </span>
                    <span className="block text-[11px] text-[#202B38]/65 dark:text-slate-400 truncate">
                      {item.group} ·{' '}
                      {item.startingPrice ? `From ${formatINR(item.startingPrice)}` : 'Custom quote'}
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {professionals.length > 0 && (
            <div className="p-3 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D8A7E] dark:text-[#4CC3B7] flex items-center gap-1 px-1.5 pb-0.5">
                <UserCheck className="w-3 h-3" aria-hidden="true" />
                Specialists
              </p>
              {professionals.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onDismiss();
                    onNavigate({ name: 'professional-profile', id: item.id });
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F6FAFD] dark:hover:bg-[#13233B] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-[#0E2440] dark:text-white truncate">
                      {item.name}
                    </span>
                    <span className="block text-[11px] text-[#202B38]/65 dark:text-slate-400 truncate">
                      {item.serviceName} · {item.cityZone} · {formatINR(item.startingPrice)}
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#0D8A7E] dark:text-[#4CC3B7] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {rentals.length > 0 && (
            <div className="p-3 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#C85A17] dark:text-[#FFA452] flex items-center gap-1 px-1.5 pb-0.5">
                <Package className="w-3 h-3" aria-hidden="true" />
                Self Help (Rent &amp; Buy)
              </p>
              {rentals.slice(0, 4).map((item) => {
                const forSale = isSaleListing(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onDismiss();
                      onNavigate({ name: 'rental-detail', id: item.id });
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F6FAFD] dark:hover:bg-[#13233B] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="block text-sm font-semibold text-[#0E2440] dark:text-white truncate">
                        {item.title}
                      </span>
                      <span className="block text-[11px] text-[#202B38]/65 dark:text-slate-400 truncate">
                        {forSale ? 'For Sale' : 'For Rent'} ·{' '}
                        {forSale
                          ? formatINR(item.salePrice ?? item.pricePerDay)
                          : `${formatINR(item.pricePerDay)}/day`}{' '}
                        · {item.societyName}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#FFA452] shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface SmartSearchResultsPanelProps {
  results: SmartMatchResponse;
  rentalItems?: RentalItem[];
  onNavigate: (route: PageRoute) => void;
  onDismiss: () => void;
}

export const SmartSearchResultsPanel: React.FC<SmartSearchResultsPanelProps> = ({
  results,
  rentalItems = INITIAL_RENTAL_ITEMS,
  onNavigate,
  onDismiss,
}) => {
  const matchedServices = results.services
    .map((m) => SERVICES.find((s) => s.slug === m.id))
    .filter((s): s is ServiceCategory => Boolean(s));

  const matchedPros = results.professionals
    .map((m) => PROFESSIONALS.find((p) => p.id === m.id))
    .filter((p): p is Professional => Boolean(p));

  const matchedRentals = results.rentals
    .map((m) => rentalItems.find((r) => r.id === m.id))
    .filter((r): r is RentalItem => Boolean(r));

  return (
    <div className="mt-2">
      <SearchDropdownContent
        queryText="photo match"
        modeLabel={results.inputMode === 'multimodal' ? 'Photo + text' : 'Photo match'}
        services={matchedServices}
        professionals={matchedPros}
        rentals={matchedRentals}
        onNavigate={onNavigate}
        onDismiss={onDismiss}
      />
    </div>
  );
};

interface SmartSearchTriggerProps {
  query: string;
  placeholder?: string;
  rentalItems?: RentalItem[];
  cityZone?: string;
  searchHistory?: SearchHistoryEntry[];
  onQueryChange?: (q: string) => void;
  onNavigate: (route: PageRoute) => void;
  onSaveSearchHistory?: (entry: Omit<SearchHistoryEntry, 'userId' | 'createdAt'>) => void;
}

export const SmartSearchBar: React.FC<SmartSearchTriggerProps> = ({
  query,
  placeholder = 'Search services, specialists, or Self Help tools...',
  rentalItems = INITIAL_RENTAL_ITEMS,
  cityZone,
  searchHistory = [],
  onQueryChange,
  onNavigate,
  onSaveSearchHistory,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [image, setImage] = useState<CompressedImagePayload | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [photoResults, setPhotoResults] = useState<SmartMatchResponse | null>(null);
  const [open, setOpen] = useState(false);

  const instantResults = useMemo(
    () => runInstantCatalogSearch(query, rentalItems, cityZone),
    [query, rentalItems, cityZone]
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setPhotoResults(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const runPhotoMatch = async (
    overrideQuery?: string,
    overrideImg?: CompressedImagePayload | null
  ) => {
    const q = (overrideQuery ?? query).trim();
    const img = overrideImg !== undefined ? overrideImg : image;
    if (!img) return;
    setLoading(true);
    setError('');
    try {
      const data = await requestSmartMatch({
        query: q || undefined,
        imageBase64: img.base64,
        imageMimeType: img.mimeType,
        activeRentalItems: rentalItems,
        cityZone,
      });
      setPhotoResults(data);
      setOpen(true);
      if (onSaveSearchHistory) {
        onSaveSearchHistory({
          id: `sh-${Date.now()}`,
          queryText: q || 'Photo match',
          inputMode: data.inputMode,
          topServiceSlug: data.services[0]?.id,
          topProfessionalId: data.professionals[0]?.id,
          topRentalId: data.rentals[0]?.id,
          matchCount: data.services.length + data.professionals.length + data.rentals.length,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo search failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (image) {
      void runPhotoMatch(q, image);
      return;
    }
    if (!q) {
      setError('Type a service, specialist, or tool name to search.');
      return;
    }
    setError('');
    setPhotoResults(null);
    setOpen(true);

    if (onSaveSearchHistory) {
      onSaveSearchHistory({
        id: `sh-${Date.now()}`,
        queryText: q,
        inputMode: 'text',
        topServiceSlug: instantResults.services[0]?.slug,
        topProfessionalId: instantResults.professionals[0]?.id,
        topRentalId: instantResults.rentals[0]?.id,
        matchCount:
          instantResults.services.length +
          instantResults.professionals.length +
          instantResults.rentals.length,
      });
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setError('');
      const compressed = await compressImageToJpeg(file, 1024, 0.82);
      setImage(compressed);
      void runPhotoMatch(query, compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read image.');
    }
  };

  const handleClearAll = () => {
    onQueryChange?.('');
    setImage(null);
    setPhotoResults(null);
    setError('');
    setOpen(false);
  };

  const hasQuery = query.trim().length > 0;
  const showInstantDropdown = open && hasQuery && !photoResults;
  const showHistoryDropdown = open && !hasQuery && !photoResults && searchHistory.length > 0;

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1 bg-white dark:bg-[#13233B] border border-[#0E2440]/15 dark:border-slate-700 rounded-xl px-2 py-1 focus-within:border-[#0E76BD] dark:focus-within:border-[#5BA8DF]"
      >
        <Search className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF] ml-1.5 shrink-0" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setError('');
            setPhotoResults(null);
            setOpen(true);
            onQueryChange?.(e.target.value);
          }}
          placeholder={placeholder}
          aria-label="Search Kaamify services, specialists, and Self Help equipment"
          className="flex-1 min-w-0 px-2 py-1.5 text-sm text-[#202B38] dark:text-slate-100 placeholder:text-[#202B38]/45 dark:placeholder:text-slate-400 bg-transparent focus:outline-none"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={handleClearAll}
            aria-label="Clear search text"
            className="p-1 rounded-lg text-[#202B38]/55 hover:text-[#0E2440] dark:text-slate-400 dark:hover:text-white shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
        {image && (
          <div className="flex items-center gap-1 pr-1 shrink-0">
            <img
              src={image.dataUrl}
              alt="Selected photo"
              className="w-6 h-6 rounded object-cover border border-[#0E76BD]/30"
            />
            <button
              type="button"
              onClick={() => {
                setImage(null);
                setPhotoResults(null);
              }}
              aria-label="Remove search photo"
              className="text-[#202B38]/60 hover:text-[#0E2440] dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => setCameraOpen(true)}
          title="Snap photo to match service"
          aria-label="Open camera for photo match"
          className="p-1.5 rounded-lg text-[#C85A17] dark:text-[#F2985A] hover:bg-orange-50 dark:hover:bg-orange-500/15 shrink-0 cursor-pointer"
        >
          <Camera className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          title="Upload photo to match service"
          aria-label="Upload photo for smart match"
          className="p-1.5 rounded-lg text-[#0E76BD] dark:text-[#5BA8DF] hover:bg-sky-50 dark:hover:bg-sky-500/15 shrink-0 cursor-pointer"
        >
          <ImagePlus className="w-4 h-4" aria-hidden="true" />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={(e) => void handleFile(e)}
          className="hidden"
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-3d-primary px-3 py-1.5 rounded-lg text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : image ? (
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{image ? 'Match Photo' : 'Search'}</span>
        </button>
      </form>

      {error && (
        <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 px-1">{error}</p>
      )}

      {showHistoryDropdown && (
        <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl bg-white dark:bg-[#0F1D32] border border-[#0E2440]/15 dark:border-slate-700 shadow-xl z-40 p-2 space-y-1">
          <p className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#202B38]/55 dark:text-slate-400 flex items-center gap-1">
            <Clock className="w-3 h-3" aria-hidden="true" />
            Recent Searches
          </p>
          {searchHistory.slice(0, 4).map((h) => (
            <button
              key={h.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onQueryChange?.(h.queryText);
                setPhotoResults(null);
                setOpen(true);
              }}
              className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#0E2440] dark:text-slate-200 hover:bg-[#F6FAFD] dark:hover:bg-[#13233B] flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="truncate">{h.queryText}</span>
              <span className="text-[10px] text-[#0D8A7E] dark:text-[#4CC3B7] shrink-0">
                {h.inputMode === 'image' ? 'Photo' : h.inputMode === 'multimodal' ? 'Text+Photo' : 'Search'}
              </span>
            </button>
          ))}
        </div>
      )}

      {showInstantDropdown && (
        <div className="absolute left-0 right-0 top-full mt-2 z-40">
          <SearchDropdownContent
            queryText={query.trim()}
            modeLabel="Instant results"
            services={instantResults.services}
            professionals={instantResults.professionals}
            rentals={instantResults.rentals}
            onNavigate={onNavigate}
            onDismiss={() => setOpen(false)}
            onClear={handleClearAll}
          />
        </div>
      )}

      {photoResults && open && (
        <div className="absolute left-0 right-0 top-full mt-2 z-40">
          <SmartSearchResultsPanel
            results={photoResults}
            rentalItems={rentalItems}
            onNavigate={onNavigate}
            onDismiss={() => {
              setPhotoResults(null);
              setOpen(false);
            }}
          />
        </div>
      )}

      <CameraCaptureModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(payload) => {
          setImage(payload);
          void runPhotoMatch(query, payload);
        }}
      />
    </div>
  );
};
