import React, { useMemo } from 'react';
import {
  ArrowLeft,
  Award,
  Bookmark,
  Briefcase,
  Calendar,
  Clock,
  Globe,
  MapPin,
  ShieldAlert,
  Star,
  UserCheck,
} from 'lucide-react';
import { PORTFOLIO_BY_PRO, PROFESSIONALS } from '../data/professionals';
import { DemoReview, PageRoute, Professional } from '../types/marketplace';
import { computeProReviewStats, formatINR } from '../utils/marketplaceLogic';
import { ProAvatar } from '../components/SafeImage';

interface ProfessionalProfilePageProps {
  id: string;
  liveReviews?: DemoReview[];
  onNavigate: (route: PageRoute) => void;
  isSaved: boolean;
  onToggleSave: (proId: string) => void;
  onBookNow: (pro: Professional) => void;
}

export const ProfessionalProfilePage: React.FC<ProfessionalProfilePageProps> = ({
  id,
  liveReviews = [],
  onNavigate,
  isSaved,
  onToggleSave,
  onBookNow,
}) => {
  const pro = useMemo(
    () => PROFESSIONALS.find((p) => p.id === id) ?? PROFESSIONALS[0],
    [id]
  );

  const reviewStats = useMemo(
    () => computeProReviewStats(pro, liveReviews),
    [pro, liveReviews]
  );

  const portfolioItems = PORTFOLIO_BY_PRO[pro.id] ?? [
    {
      title: `${pro.servicesOffered[0] ?? pro.serviceName} Engagement`,
      locality: pro.serviceAreas[0] ?? pro.cityZone,
      scope: `Scheduled Delhi NCR support covering ${pro.skills.slice(0, 2).join(' and ')}`,
      outcome: 'Completed within agreed timeline and transparent pricing.',
    },
  ];

  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-8 pb-24 lg:pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate({ name: 'professionals' })}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E76BD] dark:text-[#5BA8DF] hover:text-[#0E2440] dark:hover:text-white mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Find Professionals</span>
        </button>

        {/* Top Section */}
        <section className="card-3d rounded-2xl p-6 sm:p-8 mb-6">
          <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
            <div className="icon-3d w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border border-[#0E2440]/12 dark:border-slate-700 shrink-0 bg-white dark:bg-[#13233B]">
              <ProAvatar pro={pro} className="w-full h-full" size="lg" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#0D8A7E] dark:text-[#5BA8DF] mb-1">
                Demonstration Profile · {pro.serviceName}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0E2440] dark:text-white mb-2">
                {pro.name}
              </h1>
              <p className="text-sm sm:text-base text-[#202B38]/80 dark:text-slate-300 mb-4">
                {pro.headline}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#202B38]/80 dark:text-slate-300 tabular-nums mb-5">
                <span className="inline-flex items-center gap-1 font-semibold text-[#0E2440] dark:text-white">
                  <Star className="w-4 h-4 text-[#E06D22]" fill="currentColor" aria-hidden="true" />
                  {reviewStats.averageRating.toFixed(1)} ({reviewStats.totalReviewCount} reviews)
                </span>
                <span aria-hidden="true">·</span>
                <span>Age {pro.age}</span>
                <span aria-hidden="true">·</span>
                <span>{pro.experienceYears} years experience</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF]" aria-hidden="true" />
                  {pro.distanceKm} km away ({pro.cityZone})
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#0E2440]/8 dark:border-slate-700/70">
                <div>
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400">
                    Starting price · {pro.availabilityLabel}
                  </span>
                  <span className="text-2xl font-bold text-[#0E2440] dark:text-white tabular-nums">
                    {formatINR(pro.startingPrice)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleSave(pro.id)}
                    className={`btn-3d-surface px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${
                      isSaved
                        ? 'border-[#E06D22] text-[#E06D22] dark:text-[#F2985A]'
                        : 'text-[#0E2440] dark:text-slate-100'
                    }`}
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={isSaved ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookNow(pro)}
                    className="btn-3d-navy px-6 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Profile Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <section className="card-3d rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#0E2440] dark:text-white mb-3">About</h2>
              <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed">{pro.about}</p>
            </section>

            {/* Worker Biodata & Personal Background */}
            <section className="card-3d rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-bold text-[#0E2440] dark:text-white flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#0D8A7E] dark:text-[#5BA8DF]" aria-hidden="true" />
                  <span>Worker Biodata &amp; Background</span>
                </h2>
                <span className="text-[11px] font-medium text-[#202B38]/60 dark:text-slate-400">
                  Demo Profile Sheet
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70">
                  <dt className="text-[#202B38]/60 dark:text-slate-400 font-medium mb-0.5">Age &amp; Experience</dt>
                  <dd className="font-semibold text-[#0E2440] dark:text-white">
                    {pro.age} yrs old · {pro.experienceYears} years hands-on
                  </dd>
                </div>
                <div className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70">
                  <dt className="text-[#202B38]/60 dark:text-slate-400 font-medium mb-0.5">Hometown</dt>
                  <dd className="font-semibold text-[#0E2440] dark:text-white">
                    {pro.biodata?.hometown ?? `${pro.cityZone}, Delhi NCR`}
                  </dd>
                </div>
                <div className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70 sm:col-span-2">
                  <dt className="text-[#202B38]/60 dark:text-slate-400 font-medium mb-0.5">Education &amp; Qualification</dt>
                  <dd className="font-semibold text-[#0E2440] dark:text-white">
                    {pro.biodata?.qualification ?? `${pro.experienceYears} years specialized training in ${pro.serviceName}`}
                  </dd>
                </div>
                <div className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70 sm:col-span-2">
                  <dt className="text-[#202B38]/60 dark:text-slate-400 font-medium mb-0.5 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-[#E06D22]" aria-hidden="true" />
                    <span>Certification / Training</span>
                  </dt>
                  <dd className="font-semibold text-[#0E2440] dark:text-white">
                    {pro.biodata?.certification ?? pro.skills.slice(0, 2).join(' · ')}
                  </dd>
                </div>
                <div className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70">
                  <dt className="text-[#202B38]/60 dark:text-slate-400 font-medium mb-0.5">Work Style</dt>
                  <dd className="text-[#202B38]/85 dark:text-slate-200 leading-relaxed">
                    {pro.biodata?.workStyle ?? pro.headline}
                  </dd>
                </div>
                <div className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70">
                  <dt className="text-[#202B38]/60 dark:text-slate-400 font-medium mb-0.5">Key Specialty</dt>
                  <dd className="text-[#202B38]/85 dark:text-slate-200 leading-relaxed">
                    {pro.biodata?.notableStrength ?? pro.skills[0]}
                  </dd>
                </div>
                <div className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70">
                  <dt className="text-[#202B38]/60 dark:text-slate-400 font-medium mb-0.5">Spoken Languages</dt>
                  <dd className="font-semibold text-[#0E2440] dark:text-white">
                    {pro.languages.join(', ')}
                  </dd>
                </div>
                <div className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70">
                  <dt className="text-[#202B38]/60 dark:text-slate-400 font-medium mb-0.5">Outside Interests</dt>
                  <dd className="text-[#202B38]/85 dark:text-slate-200">
                    {pro.biodata?.interests ?? 'Community workshops & continuous learning'}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="card-3d rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#0E2440] dark:text-white mb-3">
                Services Offered
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#202B38] dark:text-slate-200">
                {pro.servicesOffered.map((svc) => (
                  <li
                    key={svc}
                    className="px-3.5 py-2.5 rounded-lg bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70 font-medium text-[#0E2440] dark:text-slate-100"
                  >
                    {svc}
                  </li>
                ))}
              </ul>
            </section>

            {/* Portfolio / Recent Work Highlights */}
            <section className="card-3d rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-bold text-[#0E2440] dark:text-white flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF]" aria-hidden="true" />
                  <span>Portfolio &amp; Sample Engagements</span>
                </h2>
                <span className="text-[11px] text-[#202B38]/55 dark:text-slate-400">Demo showcases</span>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {portfolioItems.map((item) => (
                  <div
                    key={item.title}
                    className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#0E2440] dark:text-white">{item.title}</h3>
                      <span className="text-[11px] font-semibold text-[#0D8A7E] dark:text-[#5BA8DF]">
                        {item.locality}
                      </span>
                    </div>
                    <p className="text-xs text-[#202B38]/80 dark:text-slate-300">{item.scope}</p>
                    <p className="text-xs font-medium text-[#0E76BD] dark:text-[#5BA8DF]">
                      Outcome: {item.outcome}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="card-3d rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0E2440] dark:text-white mb-2">
                  Experience &amp; Skills
                </h2>
                <p className="text-sm text-[#202B38]/80 dark:text-slate-300 mb-3">
                  {pro.experienceYears} years of hands-on experience in{' '}
                  {pro.serviceName}.
                </p>
                <div className="flex flex-wrap gap-2">
                  {pro.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium text-[#0E2440] dark:text-slate-100 bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 px-3 py-1.5 rounded-md"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#0E2440]/8 dark:border-slate-700/70 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-bold text-[#0E2440] dark:text-white mb-1.5 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF]" aria-hidden="true" />
                    <span>Languages</span>
                  </h3>
                  <p className="text-sm text-[#202B38]/80 dark:text-slate-300">
                    {pro.languages.join(' · ')}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0E2440] dark:text-white mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF]" aria-hidden="true" />
                    <span>Service Area</span>
                  </h3>
                  <p className="text-sm text-[#202B38]/80 dark:text-slate-300">
                    {pro.serviceAreas.join(', ')}
                  </p>
                  <p className="text-[11px] text-[#202B38]/55 dark:text-slate-400 mt-1">
                    Private residential address is never displayed.
                  </p>
                </div>
              </div>
            </section>

            {/* Structured Multi-Metric Reviews Section */}
            <section className="card-3d rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-bold text-[#0E2440] dark:text-white">
                  Structured Ratings &amp; Reviews
                </h2>
                <span className="text-xs text-[#202B38]/60 dark:text-slate-400">
                  Demo + Customer Reviews
                </span>
              </div>

              {/* 3-Metric Breakdown */}
              <div className="grid grid-cols-3 gap-3 mb-5 p-3.5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70 text-center">
                <div>
                  <span className="block text-[11px] text-[#202B38]/65 dark:text-slate-400">Punctuality</span>
                  <span className="text-base font-bold text-[#0E2440] dark:text-white tabular-nums">
                    ★ {reviewStats.punctualityAvg.toFixed(1)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#202B38]/65 dark:text-slate-400">Work Quality</span>
                  <span className="text-base font-bold text-[#0E2440] dark:text-white tabular-nums">
                    ★ {reviewStats.qualityAvg.toFixed(1)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#202B38]/65 dark:text-slate-400">Value</span>
                  <span className="text-base font-bold text-[#0E2440] dark:text-white tabular-nums">
                    ★ {reviewStats.valueAvg.toFixed(1)}
                  </span>
                </div>
              </div>

              {reviewStats.combinedReviews.length === 0 ? (
                <p className="text-sm text-[#202B38]/70 dark:text-slate-300 bg-[#F6FAFD] dark:bg-[#13233B] rounded-lg p-4">
                  Customer reviews have not been added for this profile yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {reviewStats.combinedReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-sm font-semibold text-[#0E2440] dark:text-white">
                          {rev.authorName} ·{' '}
                          <span className="font-normal text-[#202B38]/65 dark:text-slate-400">
                            {rev.area}
                          </span>
                        </span>
                        <span className="text-xs font-semibold text-[#E06D22] dark:text-[#F2985A] tabular-nums">
                          ★ {rev.rating.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed mb-2">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#202B38]/55 dark:text-slate-400">
                        <span>
                          {rev.serviceUsed} · {rev.dateLabel}
                        </span>
                        {!rev.isDemo && (
                          <span className="font-semibold text-[#0D8A7E] dark:text-[#5BA8DF]">
                            Customer Submitted
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Pricing & Availability */}
          <div className="lg:col-span-5 space-y-6">
            <section className="card-3d rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#0E2440] dark:text-white mb-4">Pricing</h2>
              <div className="divide-y divide-[#0E2440]/8 dark:divide-slate-700/70">
                {pro.pricingBreakdown.map((item) => (
                  <div
                    key={item.label}
                    className="py-3 first:pt-0 last:pb-0 flex items-baseline justify-between gap-3"
                  >
                    <span className="text-sm text-[#202B38]/85 dark:text-slate-300">{item.label}</span>
                    <span className="text-sm font-bold text-[#0E2440] dark:text-white tabular-nums whitespace-nowrap">
                      {item.amount !== null
                        ? `${formatINR(item.amount)} ${item.unit}`
                        : item.unit}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="card-3d rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#0E2440] dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF]" aria-hidden="true" />
                <span>Availability Schedule</span>
              </h2>
              <div className="space-y-4">
                {pro.schedule.map((block) => (
                  <div key={block.day}>
                    <h3 className="text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-2">
                      {block.day}
                    </h3>
                    <div className="space-y-1.5">
                      {block.slots.map((slot) => (
                        <div
                          key={slot.time}
                          className={`px-3 py-2 rounded-lg text-xs flex items-center justify-between ${
                            slot.available
                              ? 'bg-[#F6FAFD] dark:bg-[#13233B] text-[#0E2440] dark:text-slate-100 border border-[#0D8A7E]/25 dark:border-teal-500/35'
                              : 'bg-[#202B38]/5 dark:bg-slate-800/60 text-[#202B38]/45 dark:text-slate-500 line-through'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {slot.time}
                          </span>
                          <span className="font-semibold">
                            {slot.available ? 'Open' : 'Unavailable'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-[#0E2440]/8 dark:border-slate-700/70">
                <button
                  type="button"
                  onClick={() => onBookNow(pro)}
                  className="btn-3d-navy w-full py-3 rounded-xl text-white text-sm font-semibold cursor-pointer"
                >
                  Book Now with {pro.name}
                </button>
              </div>
            </section>

            <div className="card-3d p-4 rounded-xl flex items-start gap-3 text-xs text-[#202B38]/75 dark:text-slate-300">
              <ShieldAlert className="w-4 h-4 text-[#E06D22] dark:text-[#F2985A] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Transparency disclosure: Sample demonstration profiles do not carry background verification claims unless an applicant completes document review.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Book Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white dark:bg-[#0B1728] border-t border-[#0E2440]/15 dark:border-slate-700 px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <span className="block text-[11px] text-[#202B38]/60 dark:text-slate-400">Starting price</span>
          <span className="text-base font-bold text-[#0E2440] dark:text-white tabular-nums">
            {formatINR(pro.startingPrice)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onBookNow(pro)}
          className="btn-3d-navy px-5 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
        >
          Book Now
        </button>
      </div>
    </div>
  );
};
