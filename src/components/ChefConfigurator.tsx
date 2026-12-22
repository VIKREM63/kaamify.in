import React from 'react';
import {
  ArrowRight,
  Check,
  ChefHat,
  RotateCcw,
  ShieldCheck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  ChefAddOnId,
  ChefConfiguratorState,
  ChefCuisine,
} from '../types/marketplace';
import {
  CHEF_ADD_ONS,
  CHEF_CUISINES,
  CHEF_DIETARY_MODES,
  CHEF_HEADCOUNT_TIERS,
  ChefEstimateResult,
  DEFAULT_CHEF_CONFIG,
} from '../utils/chefLogic';
import { formatINR } from '../utils/marketplaceLogic';

interface ChefConfiguratorProps {
  config: ChefConfiguratorState;
  estimate: ChefEstimateResult;
  bestChefName?: string;
  onChange: (next: ChefConfiguratorState) => void;
  onProceed: () => void;
}

export const ChefConfigurator: React.FC<ChefConfiguratorProps> = ({
  config,
  estimate,
  bestChefName,
  onChange,
  onProceed,
}) => {
  const toggleCuisine = (cuisine: ChefCuisine) => {
    const exists = config.cuisines.includes(cuisine);
    const next = exists
      ? config.cuisines.filter((c) => c !== cuisine)
      : [...config.cuisines, cuisine];
    onChange({ ...config, cuisines: next });
  };

  const toggleAddOn = (id: ChefAddOnId) => {
    const exists = config.addOns.includes(id);
    const next = exists
      ? config.addOns.filter((a) => a !== id)
      : [...config.addOns, id];
    onChange({ ...config, addOns: next });
  };

  return (
    <section
      aria-labelledby="chef-configurator-heading"
      className="card-3d rounded-2xl overflow-hidden mb-10 border border-[#092B50]/12 dark:border-slate-700/80"
    >
      {/* Header */}
      <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-[#092B50]/10 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#0F1D32]">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B9B9A] dark:text-[#4CC3B7]">
            <ChefHat className="w-4 h-4" aria-hidden="true" />
            <span>Custom Culinary Brief</span>
          </p>
          <h2
            id="chef-configurator-heading"
            className="text-xl sm:text-2xl font-bold text-[#092B50] dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            Configure Your Menu, Kitchen Rules &amp; Guest Count
          </h2>
          <p className="text-sm text-[#202B38]/75 dark:text-slate-300">
            Select preferences below to rank compatible chefs live and carry your brief straight into booking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChange(DEFAULT_CHEF_CONFIG)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0879D9] dark:text-[#5BA8DF] hover:text-[#092B50] dark:hover:text-white whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset choices</span>
        </button>
      </div>

      {/* Sections separated by subtle hairline dividers (no nested cards) */}
      <div className="px-6 sm:px-8 divide-y divide-[#092B50]/10 dark:divide-slate-700/70 bg-white dark:bg-[#0F1D32]">
        {/* 01. Cuisines Multi-Select */}
        <div className="py-6 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-[#092B50] dark:text-white flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-[#0879D9] dark:text-[#5BA8DF]" aria-hidden="true" />
              <span>01. Cuisines</span>
            </h3>
            <span className="text-xs text-[#202B38]/65 dark:text-slate-400 tabular-nums">
              {config.cuisines.length} selected
            </span>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Select preferred cuisines"
          >
            {CHEF_CUISINES.map((cuisine) => {
              const active = config.cuisines.includes(cuisine);
              return (
                <button
                  key={cuisine}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleCuisine(cuisine)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0879D9] text-white border border-[#0879D9] shadow-xs'
                      : 'bg-[#F6FAFD] dark:bg-[#13233B] text-[#092B50] dark:text-slate-200 border border-[#092B50]/15 dark:border-slate-700 hover:border-[#0879D9] dark:hover:border-[#5BA8DF]'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  <span>{cuisine}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 02. Dietary & Kitchen Rules */}
        <div className="py-6 space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-[#092B50] dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0B9B9A] dark:text-[#4CC3B7]" aria-hidden="true" />
            <span>02. Dietary &amp; Kitchen Rules</span>
          </h3>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#202B38]/75 dark:text-slate-300">
              Dietary Mode
            </span>
            <div
              className="flex flex-wrap gap-2"
              role="radiogroup"
              aria-label="Dietary mode"
            >
              {CHEF_DIETARY_MODES.map((mode) => {
                const active = config.dietaryMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChange({ ...config, dietaryMode: mode })}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0B9B9A] text-white border border-[#0B9B9A] shadow-xs'
                        : 'bg-[#F6FAFD] dark:bg-[#13233B] text-[#092B50] dark:text-slate-200 border border-[#092B50]/15 dark:border-slate-700 hover:border-[#0B9B9A] dark:hover:border-[#4CC3B7]'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <label className="min-h-[44px] flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#092B50]/12 dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.separateCookware}
                onChange={(e) =>
                  onChange({ ...config, separateCookware: e.target.checked })
                }
                className="w-4 h-4 accent-[#0B9B9A] rounded shrink-0"
              />
              <span className="text-xs sm:text-sm font-medium text-[#092B50] dark:text-slate-100">
                Separate cookware / utensils required
              </span>
            </label>

            <label className="min-h-[44px] flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#092B50]/12 dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.dedicatedOilCounter}
                onChange={(e) =>
                  onChange({ ...config, dedicatedOilCounter: e.target.checked })
                }
                className="w-4 h-4 accent-[#0B9B9A] rounded shrink-0"
              />
              <span className="text-xs sm:text-sm font-medium text-[#092B50] dark:text-slate-100">
                Dedicated oil &amp; prep counter
              </span>
            </label>
          </div>

          <div>
            <label
              htmlFor="chef-allergens"
              className="block text-xs font-semibold text-[#202B38]/75 dark:text-slate-300 mb-1.5"
            >
              Allergen Notes (optional)
            </label>
            <input
              id="chef-allergens"
              type="text"
              maxLength={180}
              value={config.allergenNotes}
              onChange={(e) =>
                onChange({ ...config, allergenNotes: e.target.value })
              }
              placeholder="e.g., No peanuts, dairy-free for 2 guests, gluten sensitivity, soy allergy..."
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#092B50]/15 dark:border-slate-700 bg-[#F6FAFD] dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 placeholder:text-[#202B38]/45 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#0879D9] dark:focus:border-[#5BA8DF]"
            />
          </div>
        </div>

        {/* 03. Headcount & Pricing Logic */}
        <div className="py-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
            <h3 className="text-sm sm:text-base font-bold text-[#092B50] dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-[#FF851B]" aria-hidden="true" />
              <span>03. Headcount &amp; Crew Recommendation</span>
            </h3>
            <span className="text-xs font-semibold text-[#0B9B9A] dark:text-[#4CC3B7]">
              Recommended crew: {estimate.recommendedCrew}
            </span>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            role="radiogroup"
            aria-label="Guest headcount tier"
          >
            {CHEF_HEADCOUNT_TIERS.map((tier) => {
              const active = config.headcountTier === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange({ ...config, headcountTier: tier.id })}
                  className={`p-3.5 rounded-xl border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between gap-1.5 ${
                    active
                      ? tier.requiresQuote
                        ? 'bg-[#FF851B] border-[#FF851B] text-white shadow-xs'
                        : 'bg-[#092B50] dark:bg-[#0879D9] border-[#092B50] dark:border-[#0879D9] text-white shadow-xs'
                      : 'bg-[#F6FAFD] dark:bg-[#13233B] border-[#092B50]/15 dark:border-slate-700 text-[#092B50] dark:text-slate-100 hover:border-[#0879D9] dark:hover:border-[#5BA8DF]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-bold tabular-nums">{tier.label}</span>
                    <span
                      className={`text-[11px] font-semibold tabular-nums whitespace-nowrap ${
                        active
                          ? 'text-white/95'
                          : tier.requiresQuote
                          ? 'text-[#C85A17] dark:text-[#FF9E44]'
                          : 'text-[#0879D9] dark:text-[#5BA8DF]'
                      }`}
                    >
                      {tier.requiresQuote
                        ? 'Custom Quote'
                        : tier.upliftINR === 0
                        ? 'Base rate'
                        : `+${formatINR(tier.upliftINR)}`}
                    </span>
                  </div>
                  <span
                    className={`text-xs ${
                      active ? 'text-white/85' : 'text-[#202B38]/65 dark:text-slate-400'
                    }`}
                  >
                    {tier.subtitle} · {tier.recommendedCrew.split(' (')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 04. Practical Add-Ons & Notes */}
        <div className="py-6 space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-[#092B50] dark:text-white">
            04. Practical Add-Ons
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CHEF_ADD_ONS.map((addOn) => {
              const checked = config.addOns.includes(addOn.id);
              return (
                <label
                  key={addOn.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    checked
                      ? 'bg-sky-50/75 dark:bg-sky-950/35 border-[#0879D9]/60 dark:border-[#5BA8DF]/60'
                      : 'bg-[#F6FAFD] dark:bg-[#13233B] border-[#092B50]/12 dark:border-slate-700 hover:border-[#0879D9]/45'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAddOn(addOn.id)}
                    className="w-4 h-4 mt-0.5 accent-[#0879D9] rounded shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[#092B50] dark:text-white">
                        {addOn.label}
                      </span>
                      <span className="text-xs font-semibold text-[#0B9B9A] dark:text-[#4CC3B7] tabular-nums whitespace-nowrap">
                        {addOn.priceLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#202B38]/70 dark:text-slate-300 mt-0.5">
                      {addOn.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>

          <div>
            <label
              htmlFor="chef-host-notes"
              className="block text-xs font-semibold text-[#202B38]/75 dark:text-slate-300 mb-1.5"
            >
              Additional Menu or Event Notes (optional)
            </label>
            <textarea
              id="chef-host-notes"
              rows={2}
              maxLength={320}
              value={config.hostNotes}
              onChange={(e) =>
                onChange({ ...config, hostNotes: e.target.value })
              }
              placeholder="e.g., Mild spice for kids, dinner service at 8:30 PM, induction + gas stove available..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#092B50]/15 dark:border-slate-700 bg-[#F6FAFD] dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 placeholder:text-[#202B38]/45 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#0879D9] dark:focus:border-[#5BA8DF]"
            />
          </div>
        </div>
      </div>

      {/* Live Estimate & Handoff Footer Strip */}
      <div className="px-6 sm:px-8 py-5 bg-[#F6FAFD] dark:bg-[#0B1728] border-t border-[#092B50]/10 dark:border-slate-700/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-xs font-semibold text-[#202B38]/65 dark:text-slate-400">
              {estimate.requiresCustomQuote
                ? 'Large Celebration Pricing'
                : 'Indicative Estimate'}
            </span>
            <span
              className={`text-2xl font-bold tabular-nums ${
                estimate.requiresCustomQuote
                  ? 'text-[#C85A17] dark:text-[#FF9E44]'
                  : 'text-[#092B50] dark:text-white'
              }`}
            >
              {estimate.requiresCustomQuote
                ? 'Custom Quote'
                : formatINR(estimate.estimatedTotal)}
            </span>
            {!estimate.requiresCustomQuote && (
              <span className="text-xs text-[#202B38]/65 dark:text-slate-400 tabular-nums">
                (Base {formatINR(estimate.baseRate)}
                {estimate.tierUplift ? ` + Tier ${formatINR(estimate.tierUplift)}` : ''}
                {estimate.addOnsTotal > 0 ? ` + Add-ons ${formatINR(estimate.addOnsTotal)}` : ''})
              </span>
            )}
          </div>
          <p className="text-xs text-[#202B38]/75 dark:text-slate-300">
            {estimate.recommendedCrew}
            {bestChefName ? ` · Top match: ${bestChefName}` : ''}
            {config.addOns.includes('grocery-sourcing') ? ' · Groceries at actuals' : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={onProceed}
          className={`min-h-[44px] px-6 py-2.5 rounded-xl text-white text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
            estimate.requiresCustomQuote ? 'btn-3d-amber' : 'btn-3d-navy'
          }`}
        >
          <span>
            {estimate.requiresCustomQuote ? 'Request a Quote' : 'Continue to Booking'}
          </span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
