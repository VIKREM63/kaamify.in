import React from 'react';
import { Bookmark, CheckCircle2, MapPin, Star, Users } from 'lucide-react';
import { Professional } from '../types/marketplace';
import { ChefCompatibilityResult } from '../utils/chefLogic';
import { formatINR } from '../utils/marketplaceLogic';
import { ProAvatar } from './SafeImage';

interface ProfessionalCardProps {
  pro: Professional;
  isSaved: boolean;
  onToggleSave: (proId: string) => void;
  onViewProfile: (proId: string) => void;
  onBookNow: (pro: Professional) => void;
  chefMatch?: ChefCompatibilityResult;
  bookButtonLabel?: string;
}

export const ProfessionalCard: React.FC<ProfessionalCardProps> = ({
  pro,
  isSaved,
  onToggleSave,
  onViewProfile,
  onBookNow,
  chefMatch,
  bookButtonLabel = 'Book Now',
}) => {
  return (
    <article className="card-3d rounded-2xl overflow-hidden flex flex-col">
      {/* Top Media & Identity */}
      <div className="p-5 pb-4 flex items-start gap-4">
        <div className="icon-3d w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-[#0E2440]/12 dark:border-slate-700 bg-white dark:bg-[#13233B]">
          <ProAvatar pro={pro} className="w-full h-full" size="md" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#0D8A7E] dark:text-[#5BA8DF]">
                Demo Profile · {pro.serviceName}
              </p>
              <h3 className="text-lg font-semibold text-[#0E2440] dark:text-white truncate">
                {pro.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onToggleSave(pro.id)}
              aria-label={isSaved ? `Remove ${pro.name} from saved` : `Save ${pro.name}`}
              aria-pressed={isSaved}
              className={`btn-3d-chip p-2 rounded-xl shrink-0 cursor-pointer ${
                isSaved
                  ? 'border-[#E06D22]/45 text-[#E06D22] dark:text-[#F2985A]'
                  : 'text-[#202B38]/60 dark:text-slate-300 hover:text-[#0E2440] dark:hover:text-white'
              }`}
            >
              <Bookmark
                className="w-4 h-4"
                fill={isSaved ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#202B38]/75 dark:text-slate-300 tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#0E2440] dark:text-white">
              <Star className="w-3.5 h-3.5 text-[#E06D22]" fill="currentColor" aria-hidden="true" />
              {pro.rating.toFixed(1)}
              <span className="font-normal text-[#202B38]/60 dark:text-slate-400">({pro.reviewCount})</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Age {pro.age}</span>
            <span aria-hidden="true">·</span>
            <span>{pro.experienceYears} yrs exp</span>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="px-5 pb-4 flex-1 space-y-2.5 text-sm">
        <p className="text-[#202B38]/80 dark:text-slate-300 text-xs leading-relaxed line-clamp-2">
          {pro.headline}
        </p>

        {pro.biodata && (
          <div className="rounded-lg bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70 px-3 py-2 space-y-1 text-[11px] text-[#202B38]/80 dark:text-slate-300">
            <p className="truncate">
              <strong className="text-[#0E2440] dark:text-slate-100">Background:</strong> {pro.biodata.qualification}
            </p>
            <p className="truncate">
              <strong className="text-[#0E2440] dark:text-slate-100">From:</strong> {pro.biodata.hometown} ·{' '}
              <strong className="text-[#0E2440] dark:text-slate-100">Speaks:</strong> {pro.languages.slice(0, 2).join(', ')}
            </p>
          </div>
        )}

        <div className="pt-1 space-y-1.5 text-xs text-[#202B38]/75 dark:text-slate-300">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {pro.cityZone} · <span className="tabular-nums">{pro.distanceKm} km</span> away
            </span>
          </div>
          <p className="text-[#0D8A7E] dark:text-[#5BA8DF] font-medium truncate">
            {pro.availabilityLabel}
          </p>
        </div>

        {pro.chefProfile && (
          <div className="pt-2.5 mt-1 border-t border-[#092B50]/10 dark:border-slate-700/70 space-y-1.5 text-[11px] text-[#202B38]/80 dark:text-slate-300">
            {chefMatch && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                    chefMatch.label === 'Strong match'
                      ? 'text-[#0B9B9A] dark:text-[#4CC3B7]'
                      : chefMatch.label === 'Good match'
                      ? 'text-[#0879D9] dark:text-[#5BA8DF]'
                      : 'text-[#C85A17] dark:text-[#FF9E44]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {chefMatch.scorePercent}% · {chefMatch.label}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-[#202B38]/65 dark:text-slate-400 tabular-nums">
                  <Users className="w-3 h-3 shrink-0" aria-hidden="true" />
                  Up to {pro.chefProfile.maxGuestCapacity} guests
                </span>
              </div>
            )}
            <p className="leading-snug">
              <strong className="text-[#092B50] dark:text-slate-100">Cuisines:</strong>{' '}
              {pro.chefProfile.cuisines.slice(0, 5).join(' · ')}
              {pro.chefProfile.cuisines.length > 5
                ? ` +${pro.chefProfile.cuisines.length - 5} more`
                : ''}
            </p>
            <p className="leading-snug">
              <strong className="text-[#092B50] dark:text-slate-100">Dietary:</strong>{' '}
              {pro.chefProfile.dietaryComfort
                .map((d) => d.replace(' (no onion/garlic/roots)', ''))
                .join(' · ')}
              {!chefMatch && ` · Up to ${pro.chefProfile.maxGuestCapacity} guests`}
            </p>
            {chefMatch && chefMatch.notes.length > 0 && (
              <p className="text-[#202B38]/65 dark:text-slate-400 leading-snug">
                {chefMatch.notes.join(' · ')}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Pricing & Actions */}
      <div className="px-5 py-4 bg-[#F6FAFD] dark:bg-[#0B1728] border-t border-[#0E2440]/8 dark:border-slate-700/60 flex items-center justify-between gap-3">
        <div>
          <span className="block text-[11px] text-[#202B38]/55 dark:text-slate-400">Starting price</span>
          <span className="text-sm font-bold text-[#0E2440] dark:text-white tabular-nums">
            {formatINR(pro.startingPrice)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onViewProfile(pro.id)}
            className="btn-3d-surface px-3 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 whitespace-nowrap cursor-pointer"
          >
            View Profile
          </button>
          <button
            type="button"
            onClick={() => onBookNow(pro)}
            className="btn-3d-navy px-3.5 py-2 rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {bookButtonLabel}
          </button>
        </div>
      </div>
    </article>
  );
};
