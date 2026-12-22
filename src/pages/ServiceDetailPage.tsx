import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Info } from 'lucide-react';
import { PROFESSIONALS } from '../data/professionals';
import { SERVICES } from '../data/services';
import {
  ChefConfiguratorState,
  PageRoute,
  Professional,
} from '../types/marketplace';
import { formatINR, formatPricingMethod } from '../utils/marketplaceLogic';
import {
  buildChefRequirementsBrief,
  calculateChefEstimate,
  DEFAULT_CHEF_CONFIG,
  rankChefsByCompatibility,
} from '../utils/chefLogic';
import { ChefConfigurator } from '../components/ChefConfigurator';
import { ProfessionalCard } from '../components/ProfessionalCard';
import { SafeImage } from '../components/SafeImage';

interface ServiceDetailPageProps {
  slug: string;
  onNavigate: (route: PageRoute) => void;
  savedProIds: string[];
  isServiceSaved?: boolean;
  onToggleSave: (proId: string) => void;
  onToggleSaveService?: (slug: string) => void;
  onBookServiceOption: (slug: string, option: string, pro?: Professional) => void;
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  slug,
  onNavigate,
  savedProIds,
  isServiceSaved = false,
  onToggleSave,
  onToggleSaveService,
  onBookServiceOption,
}) => {
  const service = useMemo(
    () => SERVICES.find((s) => s.slug === slug) ?? SERVICES[0],
    [slug]
  );

  const isChefService = service.slug === 'chef';
  const [chefConfig, setChefConfig] = useState<ChefConfiguratorState>(
    DEFAULT_CHEF_CONFIG
  );

  const matchingPros = useMemo(
    () => PROFESSIONALS.filter((p) => p.serviceSlug === service.slug),
    [service.slug]
  );

  const rankedChefEntries = useMemo(
    () =>
      isChefService
        ? rankChefsByCompatibility(matchingPros, chefConfig)
        : [],
    [isChefService, matchingPros, chefConfig]
  );

  const topChefPro = isChefService
    ? rankedChefEntries[0]?.pro ?? matchingPros[0]
    : matchingPros[0];

  const chefEstimate = useMemo(
    () =>
      isChefService
        ? calculateChefEstimate(
            topChefPro?.startingPrice ?? service.startingPrice,
            chefConfig
          )
        : null,
    [isChefService, topChefPro, service.startingPrice, chefConfig]
  );

  const handleBookOption = (option: string, pro?: Professional) => {
    if (!isChefService) {
      onBookServiceOption(service.slug, option, pro);
      return;
    }
    const targetPro = pro ?? topChefPro;
    const targetEstimate = calculateChefEstimate(
      targetPro?.startingPrice ?? service.startingPrice,
      chefConfig
    );
    onNavigate({
      name: 'book',
      serviceSlug: service.slug,
      serviceOption: option,
      professionalId: targetPro?.id,
      initialRequirements: buildChefRequirementsBrief(
        chefConfig,
        targetPro?.name
      ),
      initialEstimatedTotal: targetEstimate.estimatedTotal,
      initialRequiresAssessment: targetEstimate.requiresCustomQuote,
      initialAdditionalChargesNote: targetEstimate.additionalChargesNote,
      initialChefQuoteMode: targetEstimate.requiresCustomQuote,
    });
  };

  const chefQuoteMode = Boolean(chefEstimate?.requiresCustomQuote);

  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate({ name: 'services' })}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E76BD] dark:text-[#5BA8DF] hover:text-[#0E2440] dark:hover:text-white mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Explore Services</span>
        </button>

        {/* Service Hero Card */}
        <div className="card-3d rounded-2xl overflow-hidden mb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#F6FAFD] dark:bg-[#13233B]">
              <SafeImage
                src={service.image}
                alt={service.imageAlt}
                fallbackLabel={service.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                  <p className="text-xs font-semibold tracking-wider text-[#0D8A7E] dark:text-[#5BA8DF]">
                    {service.group} · {formatPricingMethod(service.pricingMethod)}
                  </p>
                  {onToggleSaveService && (
                    <button
                      type="button"
                      onClick={() => onToggleSaveService(service.slug)}
                      aria-pressed={isServiceSaved}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        isServiceSaved
                          ? 'bg-[#0879D9]/12 border-[#0879D9]/40 text-[#0879D9] dark:text-[#5BA8DF]'
                          : 'bg-white dark:bg-[#13233B] border-[#0E2440]/15 dark:border-slate-700 text-[#0E2440] dark:text-slate-200 hover:border-[#0879D9]/40'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${isServiceSaved ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{isServiceSaved ? 'Saved' : 'Save Service'}</span>
                    </button>
                  )}
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-[#0E2440] dark:text-white mb-4">
                  {service.name}
                </h1>
                <p className="text-base text-[#202B38]/80 dark:text-slate-300 leading-relaxed mb-6">
                  {service.fullDescription}
                </p>
              </div>

              <div className="pt-6 border-t border-[#0E2440]/10 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400">
                    {isChefService && chefEstimate
                      ? chefEstimate.requiresCustomQuote
                        ? `Indicative estimate (${chefEstimate.tier.label})`
                        : `Configured indicative estimate (${chefEstimate.tier.label})`
                      : 'Transparent starting rate'}
                  </span>
                  <span className="text-2xl font-bold text-[#0E2440] dark:text-white tabular-nums">
                    {isChefService && chefEstimate ? (
                      chefEstimate.requiresCustomQuote ? (
                        <span className="text-[#FF851B]">Custom Quote</span>
                      ) : (
                        <>
                          {formatINR(chefEstimate.estimatedTotal)}{' '}
                          <span className="text-sm font-normal text-[#202B38]/70 dark:text-slate-400">
                            incl. selected add-ons
                          </span>
                        </>
                      )
                    ) : (
                      <>
                        {formatINR(service.startingPrice)}{' '}
                        <span className="text-sm font-normal text-[#202B38]/70 dark:text-slate-400">
                          {service.pricingUnitLabel}
                        </span>
                      </>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleBookOption(service.options[0], topChefPro)}
                  className={`${
                    chefQuoteMode ? 'btn-3d-amber' : 'btn-3d-navy'
                  } px-6 py-3 rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <span>
                    {chefQuoteMode ? 'Request a Quote' : 'Request Booking'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Chef Configurator (above Pricing Details) */}
        {isChefService && chefEstimate && (
          <ChefConfigurator
            config={chefConfig}
            estimate={chefEstimate}
            bestChefName={topChefPro?.name}
            onChange={setChefConfig}
            onProceed={() => handleBookOption(service.options[0], topChefPro)}
          />
        )}

        {/* Service Options & Pricing Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Options */}
          <div className="lg:col-span-6 card-3d rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-2">
              Service Options
            </h2>
            <p className="text-sm text-[#202B38]/70 dark:text-slate-300 mb-6">
              {isChefService
                ? 'Choose a service option below to carry your configured chef brief into booking.'
                : 'Choose an option below to start a booking request tailored to your requirement.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {service.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleBookOption(option, topChefPro)}
                  className="btn-3d-surface p-3.5 rounded-xl text-left flex items-center justify-between gap-2 group cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-[#0E2440] dark:text-slate-100 group-hover:text-[#0E76BD] dark:group-hover:text-[#5BA8DF]">
                    <CheckCircle2
                      className="w-4 h-4 text-[#0D8A7E] dark:text-[#5BA8DF] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{option}</span>
                  </span>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="lg:col-span-6 card-3d rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-2">
              Pricing Details
            </h2>
            <p className="text-sm text-[#202B38]/70 dark:text-slate-300 mb-6">
              Indicative Delhi NCR pricing structures before requesting a professional.
            </p>
            <div className="divide-y divide-[#0E2440]/10 dark:divide-slate-700/70">
              {service.pricingTiers.map((tier) => (
                <div key={tier.label} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm font-semibold text-[#0E2440] dark:text-slate-100">
                      {tier.label}
                    </span>
                    <span className="text-sm font-bold text-[#0E76BD] dark:text-[#5BA8DF] tabular-nums whitespace-nowrap">
                      {tier.amount !== null
                        ? `${formatINR(tier.amount)} · ${tier.unit}`
                        : tier.unit}
                    </span>
                  </div>
                  {tier.notes && (
                    <p className="text-xs text-[#202B38]/65 dark:text-slate-400 mt-1">{tier.notes}</p>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-5 p-3.5 rounded-lg bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 flex items-start gap-2.5 text-xs text-[#202B38]/75 dark:text-slate-300">
              <Info className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Where final scope varies (such as outstation routes, large events, or custom multi-room work), final pricing is confirmed after professional assessment.
              </span>
            </div>
          </div>
        </div>

        {/* Matching Professionals */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#0E2440] dark:text-white">
                Available Professionals for {service.shortName}{' '}
                <span className="text-base font-semibold text-[#0D8A7E] dark:text-[#5BA8DF]">
                  ({matchingPros.length} specialists)
                </span>
              </h2>
              <p className="text-sm text-[#202B38]/70 dark:text-slate-300 mt-1">
                {isChefService
                  ? 'Both chefs stay visible and are ranked live by compatibility with your cuisine, dietary, kitchen-rule, and guest-count choices.'
                  : `Compare ${matchingPros.length} distinct sample demonstration profiles with unique backgrounds & rates across Delhi NCR.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'professionals' })}
              className="text-sm font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:text-[#0E2440] dark:hover:text-white cursor-pointer"
            >
              Browse all professionals →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isChefService
              ? rankedChefEntries.map(({ pro, match }) => (
                  <ProfessionalCard
                    key={pro.id}
                    pro={pro}
                    chefMatch={match}
                    bookButtonLabel={chefQuoteMode ? 'Request a Quote' : 'Book Now'}
                    isSaved={savedProIds.includes(pro.id)}
                    onToggleSave={onToggleSave}
                    onViewProfile={(id) =>
                      onNavigate({ name: 'professional-profile', id })
                    }
                    onBookNow={(selectedPro) =>
                      handleBookOption(service.options[0], selectedPro)
                    }
                  />
                ))
              : matchingPros.map((pro) => (
                  <ProfessionalCard
                    key={pro.id}
                    pro={pro}
                    isSaved={savedProIds.includes(pro.id)}
                    onToggleSave={onToggleSave}
                    onViewProfile={(id) =>
                      onNavigate({ name: 'professional-profile', id })
                    }
                    onBookNow={(selectedPro) =>
                      handleBookOption(service.options[0], selectedPro)
                    }
                  />
                ))}
          </div>
        </div>
      </div>
    </div>
  );
};
