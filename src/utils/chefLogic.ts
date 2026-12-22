import {
  ChefAddOnId,
  ChefConfiguratorState,
  ChefCuisine,
  ChefDietaryMode,
  ChefHeadcountTierId,
  ChefProfileMeta,
  Professional,
} from '../types/marketplace';

export const CHEF_CUISINES: ChefCuisine[] = [
  'North Indian',
  'Mughlai',
  'Punjabi',
  'South Indian',
  'Bengali',
  'Rajasthani',
  'Maharashtrian',
  'Coastal / Konkan',
  'Continental',
  'Asian',
  'Mediterranean',
  'Italian',
  'Bakery & Desserts',
  'Live Chaat & Street Food',
];

export const CHEF_DIETARY_MODES: ChefDietaryMode[] = [
  'Pure Veg',
  'Jain (no onion/garlic/roots)',
  'Satvik / Fasting',
  'Eggitarian',
  'Non-Veg',
  'Halal-friendly',
];

export interface ChefHeadcountTier {
  id: ChefHeadcountTierId;
  label: string;
  subtitle: string;
  maxGuests: number;
  recommendedCrew: string;
  upliftINR: number | null; // null => Custom Quote / Assessment Required
  requiresQuote: boolean;
}

export const CHEF_HEADCOUNT_TIERS: ChefHeadcountTier[] = [
  {
    id: '1-2',
    label: '1–2 Guests',
    subtitle: 'Solo / Couple',
    maxGuests: 2,
    recommendedCrew: '1 Private Chef',
    upliftINR: 0,
    requiresQuote: false,
  },
  {
    id: '4-8',
    label: '4–8 Guests',
    subtitle: 'Small Gathering',
    maxGuests: 8,
    recommendedCrew: '1 Chef + 1 Kitchen Helper',
    upliftINR: 600,
    requiresQuote: false,
  },
  {
    id: '10-20',
    label: '10–20 Guests',
    subtitle: 'Mid-Size Event',
    maxGuests: 20,
    recommendedCrew: '2 Chefs + 2 Helpers',
    upliftINR: 2200,
    requiresQuote: false,
  },
  {
    id: '25-50+',
    label: '25–50+ Guests',
    subtitle: 'Large Celebration',
    maxGuests: 50,
    recommendedCrew: 'Custom Crew (Lead Chef + Event Team)',
    upliftINR: null,
    requiresQuote: true,
  },
];

export interface ChefAddOnMeta {
  id: ChefAddOnId;
  label: string;
  description: string;
  priceLabel: string;
  flatINR: number;
}

export const CHEF_ADD_ONS: ChefAddOnMeta[] = [
  {
    id: 'grocery-sourcing',
    label: 'Grocery sourcing',
    description: 'Chef shops fresh produce, spices, and pantry items with bill handover.',
    priceLabel: 'At actuals',
    flatINR: 0,
  },
  {
    id: 'crockery-chafing',
    label: 'Crockery / chafing rental',
    description: 'Tableware, serving platters, and warm chafing dishes for buffet flow.',
    priceLabel: '+₹1,499 indicative',
    flatINR: 1499,
  },
  {
    id: 'post-meal-cleanup',
    label: 'Post-meal kitchen cleanup',
    description: 'Full stove wipe-down, counter sanitizing, and utensils stacked cleanly.',
    priceLabel: '+₹399 indicative',
    flatINR: 399,
  },
  {
    id: 'menu-tasting-note',
    label: 'Menu tasting note',
    description: 'Chef shares course pairings, spice levels, and prep timeline beforehand.',
    priceLabel: 'Included on request',
    flatINR: 0,
  },
];

export const DEFAULT_CHEF_CONFIG: ChefConfiguratorState = {
  cuisines: ['North Indian'],
  dietaryMode: 'Pure Veg',
  separateCookware: false,
  dedicatedOilCounter: false,
  allergenNotes: '',
  headcountTier: '4-8',
  addOns: ['post-meal-cleanup'],
  hostNotes: '',
};

export const CHEF_PROFILES_BY_ID: Record<string, ChefProfileMeta> = {
  'pro-chef-samarth-kulkarni': {
    cuisines: [
      'North Indian',
      'Mughlai',
      'Punjabi',
      'Maharashtrian',
      'Coastal / Konkan',
      'Continental',
      'Asian',
      'Live Chaat & Street Food',
    ],
    dietaryComfort: ['Pure Veg', 'Eggitarian', 'Non-Veg', 'Halal-friendly'],
    maxGuestCapacity: 50,
    specialtyNote: 'Multi-course house parties, regional Indian feasts & live chaat setups with event crew.',
    supportsSeparateCookware: true,
    supportsDedicatedOilCounter: true,
  },
  'pro-chef-aayushi-jain': {
    cuisines: [
      'North Indian',
      'Rajasthani',
      'South Indian',
      'Bengali',
      'Mediterranean',
      'Italian',
      'Bakery & Desserts',
      'Continental',
    ],
    dietaryComfort: [
      'Pure Veg',
      'Jain (no onion/garlic/roots)',
      'Satvik / Fasting',
      'Eggitarian',
    ],
    maxGuestCapacity: 20,
    specialtyNote: 'Pure Veg, Jain & Satvik specialist plus weekly meal prep and artisan baking.',
    supportsSeparateCookware: true,
    supportsDedicatedOilCounter: true,
  },
};

export function getChefProfileMeta(pro: Pick<Professional, 'id' | 'chefProfile'>): ChefProfileMeta {
  if (pro.chefProfile) return pro.chefProfile;
  if (CHEF_PROFILES_BY_ID[pro.id]) return CHEF_PROFILES_BY_ID[pro.id];
  return {
    cuisines: ['North Indian', 'Punjabi', 'Continental'],
    dietaryComfort: ['Pure Veg', 'Eggitarian', 'Non-Veg'],
    maxGuestCapacity: 20,
    specialtyNote: 'Custom home cooking and intimate family dinner specialist.',
    supportsSeparateCookware: true,
    supportsDedicatedOilCounter: false,
  };
}

export interface ChefEstimateResult {
  tier: ChefHeadcountTier;
  baseRate: number;
  tierUplift: number | null;
  addOnsTotal: number;
  estimatedTotal: number | null;
  requiresCustomQuote: boolean;
  recommendedCrew: string;
  additionalChargesNote: string;
}

export function calculateChefEstimate(
  baseRate: number | null,
  config: ChefConfiguratorState
): ChefEstimateResult {
  const tier =
    CHEF_HEADCOUNT_TIERS.find((t) => t.id === config.headcountTier) ??
    CHEF_HEADCOUNT_TIERS[0];

  const selectedAddOns = CHEF_ADD_ONS.filter((a) => config.addOns.includes(a.id));
  const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + a.flatINR, 0);
  const effectiveBase = baseRate ?? 999;

  const hasGrocery = config.addOns.includes('grocery-sourcing');
  const noteParts = [
    `Crew: ${tier.recommendedCrew}.`,
    hasGrocery
      ? 'Groceries reimbursed at actuals with bill handover.'
      : 'Host arranges groceries, or toggle Grocery Sourcing.',
    tier.requiresQuote
      ? 'Final event pricing & staffing confirmed via Custom Quote after menu review.'
      : 'Indicative session estimate; specialty ingredients or extra courses quoted upfront.',
  ];

  if (tier.requiresQuote || tier.upliftINR === null) {
    return {
      tier,
      baseRate: effectiveBase,
      tierUplift: null,
      addOnsTotal,
      estimatedTotal: null,
      requiresCustomQuote: true,
      recommendedCrew: tier.recommendedCrew,
      additionalChargesNote: noteParts.join(' '),
    };
  }

  return {
    tier,
    baseRate: effectiveBase,
    tierUplift: tier.upliftINR,
    addOnsTotal,
    estimatedTotal: effectiveBase + tier.upliftINR + addOnsTotal,
    requiresCustomQuote: false,
    recommendedCrew: tier.recommendedCrew,
    additionalChargesNote: noteParts.join(' '),
  };
}

export interface ChefCompatibilityResult {
  scorePercent: number;
  label: 'Strong match' | 'Good match' | 'Partial match';
  matchedCuisines: ChefCuisine[];
  missingCuisines: ChefCuisine[];
  dietaryMatched: boolean;
  capacityOk: boolean;
  safeguardsOk: boolean;
  notes: string[];
}

export function evaluateChefCompatibility(
  pro: Professional,
  config: ChefConfiguratorState
): ChefCompatibilityResult {
  const meta = getChefProfileMeta(pro);
  const tier =
    CHEF_HEADCOUNT_TIERS.find((t) => t.id === config.headcountTier) ??
    CHEF_HEADCOUNT_TIERS[0];

  const matchedCuisines = config.cuisines.filter((c) => meta.cuisines.includes(c));
  const missingCuisines = config.cuisines.filter((c) => !meta.cuisines.includes(c));

  const cuisineScore =
    config.cuisines.length === 0
      ? 1
      : matchedCuisines.length / config.cuisines.length;

  const dietaryMatched = meta.dietaryComfort.includes(config.dietaryMode);
  const capacityOk = meta.maxGuestCapacity >= tier.maxGuests;
  const safeguardsOk =
    (!config.separateCookware || meta.supportsSeparateCookware) &&
    (!config.dedicatedOilCounter || meta.supportsDedicatedOilCounter);

  // Weighted match: Cuisines (45%) + Dietary (30%) + Capacity (15%) + Safeguards (10%)
  const weighted =
    cuisineScore * 0.45 +
    (dietaryMatched ? 0.3 : 0.05) +
    (capacityOk ? 0.15 : 0.03) +
    (safeguardsOk ? 0.1 : 0.02);

  const scorePercent = Math.max(20, Math.min(99, Math.round(weighted * 100)));

  const label: ChefCompatibilityResult['label'] =
    scorePercent >= 82
      ? 'Strong match'
      : scorePercent >= 58
      ? 'Good match'
      : 'Partial match';

  const notes: string[] = [];
  if (config.cuisines.length > 0 && missingCuisines.length > 0) {
    notes.push(`Not primary in: ${missingCuisines.slice(0, 2).join(', ')}`);
  }
  if (!dietaryMatched) {
    notes.push(`Ask before booking for ${config.dietaryMode}`);
  }
  if (!capacityOk) {
    notes.push(`Solo cap ${meta.maxGuestCapacity} guests — extra crew needed`);
  }
  if (notes.length === 0) {
    notes.push('Covers your cuisines, dietary mode & guest count');
  }

  return {
    scorePercent,
    label,
    matchedCuisines,
    missingCuisines,
    dietaryMatched,
    capacityOk,
    safeguardsOk,
    notes,
  };
}

export function rankChefsByCompatibility(
  pros: Professional[],
  config: ChefConfiguratorState
): Array<{ pro: Professional; match: ChefCompatibilityResult }> {
  return pros
    .map((pro) => ({
      pro,
      match: evaluateChefCompatibility(pro, config),
    }))
    .sort((a, b) => {
      if (b.match.scorePercent !== a.match.scorePercent) {
        return b.match.scorePercent - a.match.scorePercent;
      }
      return b.pro.rating - a.pro.rating;
    });
}

export function buildChefRequirementsBrief(
  config: ChefConfiguratorState,
  proName?: string
): string {
  const tier =
    CHEF_HEADCOUNT_TIERS.find((t) => t.id === config.headcountTier) ??
    CHEF_HEADCOUNT_TIERS[0];

  const cuisinesText =
    config.cuisines.length > 0 ? config.cuisines.join(', ') : 'Chef recommendation';

  const safeguards: string[] = [];
  if (config.separateCookware) safeguards.push('Separate cookware/utensils');
  if (config.dedicatedOilCounter) safeguards.push('Dedicated oil & prep counter');
  const safeguardsText = safeguards.length > 0 ? safeguards.join(', ') : 'Standard kitchen setup';

  const addOnLabels = CHEF_ADD_ONS.filter((a) => config.addOns.includes(a.id)).map(
    (a) => `${a.label} (${a.priceLabel})`
  );
  const addOnsText = addOnLabels.length > 0 ? addOnLabels.join(', ') : 'None';

  const lines = [
    tier.requiresQuote ? 'Chef Request: Custom Quote (25–50+ Guests)' : 'Chef Booking Brief',
    proName ? `Preferred Chef: ${proName}` : '',
    `Cuisines: ${cuisinesText}`,
    `Dietary Mode: ${config.dietaryMode}`,
    `Kitchen Safeguards: ${safeguardsText}`,
    config.allergenNotes.trim() ? `Allergen Notes: ${config.allergenNotes.trim()}` : '',
    `Headcount: ${tier.label} (${tier.subtitle}) · Crew: ${tier.recommendedCrew}`,
    `Add-Ons: ${addOnsText}`,
    config.hostNotes.trim() ? `Notes: ${config.hostNotes.trim()}` : '',
  ].filter(Boolean);

  return lines.join('\n').slice(0, 1480);
}
