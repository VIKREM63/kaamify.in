import {
  AvailabilityFilter,
  BookingFormData,
  BookingPriceSummary,
  BookingRecord,
  DemoReview,
  GovernmentIdType,
  PricingMethod,
  Professional,
  ServiceCategory,
  ServiceGroup,
  SlotLockRecord,
} from '../types/marketplace';
import { buildSlotLockKey } from './delhiNcrLocations';

export interface ServiceFilterCriteria {
  query: string;
  group: ServiceGroup | 'all';
  priceRange: 'all' | 'under-1000' | '1000-2500' | 'above-2500' | 'assessment';
  minRating: number;
  availability: AvailabilityFilter;
  maxDistanceKm: number | 'all';
  sortBy: 'popular' | 'price-low' | 'price-high' | 'rating';
}

export interface ProfessionalFilterCriteria {
  query: string;
  serviceSlug: string | 'all';
  cityZone: string | 'all';
  maxDistanceKm: number | 'all';
  minExperienceYears: number;
  minRating: number;
  availability: AvailabilityFilter;
  maxPrice: number | 'all';
  sortBy: 'recommended' | 'highest-rated' | 'most-experienced' | 'price-low';
}

export function formatINR(amount: number | null): string {
  if (amount === null) return 'Custom Quote';
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatPricingMethod(method: PricingMethod): string {
  switch (method) {
    case 'hourly':
      return 'Hourly Rate';
    case 'half-day':
      return 'Half-Day Package';
    case 'full-day':
      return 'Full-Day Package';
    case 'trip-based':
      return 'Trip-Based';
    case 'session-based':
      return 'Session-Based';
    case 'assessment-required':
      return 'Assessment Required';
  }
}

export function globalSearch(
  query: string,
  services: ServiceCategory[],
  professionals: Professional[]
): { services: ServiceCategory[]; professionals: Professional[] } {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { services, professionals };
  }

  const matchedServices = services.filter((svc) => {
    const haystack = [
      svc.name,
      svc.shortName,
      svc.group,
      svc.shortDescription,
      ...svc.options,
      ...svc.keywords,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const matchedPros = professionals.filter((pro) => {
    const haystack = [
      pro.name,
      pro.serviceName,
      pro.headline,
      pro.cityZone,
      ...pro.servicesOffered,
      ...pro.skills,
      ...pro.serviceAreas,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  return { services: matchedServices, professionals: matchedPros };
}

export function filterServices(
  services: ServiceCategory[],
  criteria: ServiceFilterCriteria
): ServiceCategory[] {
  const q = criteria.query.trim().toLowerCase();

  const filtered = services.filter((svc) => {
    if (q) {
      const haystack = [
        svc.name,
        svc.shortName,
        svc.group,
        svc.shortDescription,
        ...svc.options,
        ...svc.keywords,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (criteria.group !== 'all' && svc.group !== criteria.group) {
      return false;
    }

    if (criteria.priceRange !== 'all') {
      if (criteria.priceRange === 'assessment') {
        if (svc.pricingMethod !== 'assessment-required') return false;
      } else if (svc.startingPrice === null) {
        return false;
      } else if (criteria.priceRange === 'under-1000' && svc.startingPrice >= 1000) {
        return false;
      } else if (
        criteria.priceRange === '1000-2500' &&
        (svc.startingPrice < 1000 || svc.startingPrice > 2500)
      ) {
        return false;
      } else if (criteria.priceRange === 'above-2500' && svc.startingPrice <= 2500) {
        return false;
      }
    }

    if (criteria.minRating > 0 && svc.averageRating < criteria.minRating) {
      return false;
    }

    if (criteria.availability !== 'all' && svc.defaultAvailability !== criteria.availability) {
      return false;
    }

    if (criteria.maxDistanceKm !== 'all' && svc.minDistanceKm > criteria.maxDistanceKm) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sortBy) {
      case 'price-low':
        return (a.startingPrice ?? Number.MAX_SAFE_INTEGER) - (b.startingPrice ?? Number.MAX_SAFE_INTEGER);
      case 'price-high':
        return (b.startingPrice ?? 0) - (a.startingPrice ?? 0);
      case 'rating':
        return b.averageRating - a.averageRating;
      case 'popular':
      default:
        if (a.popular !== b.popular) return a.popular ? -1 : 1;
        return b.averageRating - a.averageRating;
    }
  });
}

export function filterAndSortProfessionals(
  professionals: Professional[],
  criteria: ProfessionalFilterCriteria
): Professional[] {
  const q = criteria.query.trim().toLowerCase();

  const filtered = professionals.filter((pro) => {
    if (q) {
      const haystack = [
        pro.name,
        pro.serviceName,
        pro.headline,
        pro.cityZone,
        ...pro.servicesOffered,
        ...pro.skills,
        ...pro.serviceAreas,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (criteria.serviceSlug !== 'all' && pro.serviceSlug !== criteria.serviceSlug) {
      return false;
    }

    if (criteria.cityZone !== 'all' && pro.cityZone !== criteria.cityZone) {
      return false;
    }

    if (criteria.maxDistanceKm !== 'all' && pro.distanceKm > criteria.maxDistanceKm) {
      return false;
    }

    if (criteria.minExperienceYears > 0 && pro.experienceYears < criteria.minExperienceYears) {
      return false;
    }

    if (criteria.minRating > 0 && pro.rating < criteria.minRating) {
      return false;
    }

    if (criteria.availability !== 'all' && pro.availabilityCategory !== criteria.availability) {
      return false;
    }

    if (criteria.maxPrice !== 'all') {
      if (pro.startingPrice === null || pro.startingPrice > criteria.maxPrice) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sortBy) {
      case 'highest-rated':
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.reviewCount - a.reviewCount;
      case 'most-experienced':
        return b.experienceYears - a.experienceYears;
      case 'price-low':
        return (a.startingPrice ?? Number.MAX_SAFE_INTEGER) - (b.startingPrice ?? Number.MAX_SAFE_INTEGER);
      case 'recommended':
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.rating * Math.log10(b.reviewCount + 2) - a.rating * Math.log10(a.reviewCount + 2);
    }
  });
}

export function calculateBookingPriceSummary(
  service: ServiceCategory | undefined,
  professional: Professional | undefined,
  serviceOption: string,
  durationUnits: number
): BookingPriceSummary {
  const basePrice = professional?.startingPrice ?? service?.startingPrice ?? null;
  const method = professional?.pricingMethod ?? service?.pricingMethod ?? 'assessment-required';

  const optionNeedsAssessment =
    method === 'assessment-required' ||
    /outstation|wedding|large|corporate|whole-home|full apartment|custom|bridal|group/i.test(
      serviceOption
    );

  if (optionNeedsAssessment || basePrice === null) {
    return {
      startingPrice: basePrice,
      pricingMethodLabel: formatPricingMethod(method),
      estimatedTotal: null,
      requiresAssessment: true,
      additionalChargesNote:
        'Final price is shared only after the professional assesses your requirements, scope, and location.',
    };
  }

  const safeUnits = Math.max(1, durationUnits);
  const isHourly = method === 'hourly';
  const estimatedTotal = isHourly ? basePrice * Math.max(2, safeUnits) : basePrice;

  return {
    startingPrice: basePrice,
    pricingMethodLabel: formatPricingMethod(method),
    estimatedTotal,
    requiresAssessment: false,
    additionalChargesNote: isHourly
      ? `Calculated at ${formatINR(basePrice)}/hr for ${Math.max(2, safeUnits)} hours. Materials, parking, or extra hours (if needed) are confirmed beforehand.`
      : 'Base service fee shown. Any optional materials, ingredients, or add-ons are confirmed directly before work begins.',
  };
}

export function isSlotAvailableForPro(
  professional: Professional | undefined,
  slotTime: string
): boolean {
  if (!professional || !slotTime) return false;
  return professional.schedule.some((day) =>
    day.slots.some((slot) => slot.time === slotTime && slot.available)
  );
}

export function isSlotAlreadyReserved(
  proId: string,
  preferredDate: string,
  slotTime: string,
  existingBookings: BookingRecord[] = [],
  slotLocks: SlotLockRecord[] = []
): boolean {
  if (!proId || !preferredDate || !slotTime) return false;
  const targetKey = buildSlotLockKey(proId, preferredDate, slotTime);
  const lockedByLockTable = slotLocks.some(
    (lk) =>
      lk.id === targetKey ||
      (lk.proId === proId && lk.date === preferredDate && lk.slot === slotTime)
  );
  if (lockedByLockTable) return true;

  return existingBookings.some(
    (bk) =>
      bk.status !== 'Cancelled' &&
      bk.professionalId === proId &&
      bk.preferredDate === preferredDate &&
      bk.preferredTimeSlot === slotTime
  );
}

export function validateBookingStep(
  step: number,
  form: BookingFormData,
  professional?: Professional,
  existingBookings: BookingRecord[] = [],
  slotLocks: SlotLockRecord[] = []
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (step === 1) {
    if (!form.serviceSlug) errors.serviceSlug = 'Please choose a service category.';
    if (!form.serviceOption) errors.serviceOption = 'Please select a specific service option.';
    if (!form.professionalId) errors.professionalId = 'Please select a professional.';
  }

  if (step === 2) {
    if (form.requirements.trim().length < 10) {
      errors.requirements = 'Please describe what you need in at least 10 characters.';
    }
  }

  if (step === 3) {
    if (form.address.trim().length < 5) {
      errors.address = 'Please enter your street / house / apartment address.';
    }
    if (form.area.trim().length < 2) {
      errors.area = 'Please enter your locality or sector (e.g., Saket, DLF Phase 4).';
    }
    if (form.city.trim().length < 2) {
      errors.city = 'Please enter your city.';
    }
    if (!/^[1-9][0-9]{5}$/.test(form.pinCode.trim())) {
      errors.pinCode = 'Enter a valid 6-digit Indian PIN code (e.g., 110017).';
    }
  }

  if (step === 4) {
    if (!form.preferredDate) {
      errors.preferredDate = 'Please select a preferred service date.';
    } else {
      const selected = new Date(form.preferredDate + 'T00:00:00');
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected < today) {
        errors.preferredDate = 'Please choose today or a future date.';
      }
    }
    if (!form.preferredTimeSlot) {
      errors.preferredTimeSlot = 'Please pick an available time slot.';
    } else if (professional && !isSlotAvailableForPro(professional, form.preferredTimeSlot)) {
      errors.preferredTimeSlot = 'Selected slot is unavailable for this professional.';
    } else if (
      professional &&
      isSlotAlreadyReserved(
        professional.id,
        form.preferredDate,
        form.preferredTimeSlot,
        existingBookings,
        slotLocks
      )
    ) {
      errors.preferredTimeSlot =
        'This date and slot is already reserved. Please pick another open slot.';
    }
  }

  if (step === 6) {
    if (form.customerName.trim().length < 2) {
      errors.customerName = 'Please enter your full name.';
    }
    const cleanMobile = form.customerMobile.replace(/[\s-]/g, '').replace(/^\+91/, '');
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      errors.customerMobile = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail.trim())) {
      errors.customerEmail = 'Enter a valid email address.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateIdReference(
  idType: GovernmentIdType,
  rawInput: string
): { valid: boolean; masked: string; error?: string } {
  const val = rawInput.trim().toUpperCase();
  if (idType === 'Aadhaar Last-4') {
    const digits = val.replace(/[^0-9]/g, '');
    if (digits.length === 4) {
      return { valid: true, masked: `XXXX-XXXX-${digits}` };
    }
    return {
      valid: false,
      masked: '',
      error: 'For privacy, enter ONLY the last 4 digits of Aadhaar (e.g., 4821).',
    };
  }
  if (idType === 'PAN Card') {
    if (/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(val)) {
      return { valid: true, masked: `${val.slice(0, 3)}XXXX${val.slice(-3)}` };
    }
    return {
      valid: false,
      masked: '',
      error: 'Enter a valid 10-character PAN format (e.g., ABCDE1234F).',
    };
  }
  if (idType === 'Driving Licence') {
    const cleaned = val.replace(/\s+/g, '');
    if (/^[A-Z]{2}[0-9]{2}[A-Z0-9]{7,13}$/.test(cleaned)) {
      return { valid: true, masked: `${cleaned.slice(0, 4)}****${cleaned.slice(-4)}` };
    }
    return {
      valid: false,
      masked: '',
      error: 'Enter a valid Indian DL number (e.g., DL0420180012345).',
    };
  }
  if (/^[A-Z][0-9]{7}$/.test(val)) {
    return { valid: true, masked: `${val.slice(0, 2)}****${val.slice(-2)}` };
  }
  return {
    valid: false,
    masked: '',
    error: 'Enter a valid 8-character Indian Passport reference (e.g., Z1234567).',
  };
}

export interface InvoiceTotals {
  baseAmount: number | null;
  platformFee: number;
  upiTokenPreviewAmount: number;
  balanceOnCompletion: number | null;
}

export function calculateInvoiceTotals(booking: BookingRecord): InvoiceTotals {
  const baseAmount = booking.priceSummary.requiresAssessment
    ? null
    : booking.priceSummary.estimatedTotal;
  const platformFee = 0; // Launch Delhi NCR convenience fee waived
  const upiTokenPreviewAmount =
    booking.paymentMode === 'upi-token-preview'
      ? baseAmount !== null
        ? Math.min(199, baseAmount)
        : 199
      : 0;
  const balanceOnCompletion =
    baseAmount !== null ? Math.max(0, baseAmount + platformFee - upiTokenPreviewAmount) : null;

  return {
    baseAmount,
    platformFee,
    upiTokenPreviewAmount,
    balanceOnCompletion,
  };
}

export function formatWhatsAppMessage(booking: BookingRecord): string {
  const est = booking.priceSummary.requiresAssessment
    ? 'Pending Professional Assessment'
    : formatINR(booking.priceSummary.estimatedTotal);
  return [
    `Kaamify Service Request (${booking.referenceCode})`,
    `Service: ${booking.serviceName} (${booking.serviceOption})`,
    `Professional: ${booking.professionalName}`,
    `Schedule: ${booking.preferredDate} | ${booking.preferredTimeSlot}`,
    `Location: ${booking.area}, ${booking.city} - ${booking.pinCode}`,
    `Estimate: ${est}`,
    `Status: ${booking.status}`,
  ].join('\n');
}

export function buildWhatsAppBookingSummaryUrl(
  booking: BookingRecord,
  phoneDigits?: string
): string {
  const text = encodeURIComponent(formatWhatsAppMessage(booking));
  const cleanPhone = (phoneDigits ?? '').replace(/[^0-9]/g, '');
  if (cleanPhone.length >= 10) {
    const withCc = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    return `https://wa.me/${withCc}?text=${text}`;
  }
  return `https://wa.me/?text=${text}`;
}

export function computeProReviewStats(
  pro: Professional,
  liveReviews: DemoReview[]
): {
  combinedReviews: DemoReview[];
  averageRating: number;
  totalReviewCount: number;
  punctualityAvg: number;
  qualityAvg: number;
  valueAvg: number;
} {
  const proLive = liveReviews.filter((r) => r.proId === pro.id);
  const combinedReviews = [...proLive, ...pro.reviews];

  const liveSum = proLive.reduce((acc, r) => acc + r.rating, 0);
  const totalReviewCount = pro.reviewCount + proLive.length;
  const weightedSum = pro.rating * pro.reviewCount + liveSum;
  const averageRating =
    totalReviewCount > 0 ? Math.round((weightedSum / totalReviewCount) * 10) / 10 : pro.rating;

  const withMetrics = combinedReviews.filter(
    (r) => typeof r.punctuality === 'number' && typeof r.quality === 'number' && typeof r.value === 'number'
  );
  if (withMetrics.length === 0) {
    return {
      combinedReviews,
      averageRating,
      totalReviewCount,
      punctualityAvg: pro.rating,
      qualityAvg: pro.rating,
      valueAvg: Math.max(4.5, Math.round((pro.rating - 0.1) * 10) / 10),
    };
  }

  const avgMetric = (key: 'punctuality' | 'quality' | 'value') =>
    Math.round(
      (withMetrics.reduce((sum, r) => sum + (r[key] ?? pro.rating), 0) / withMetrics.length) * 10
    ) / 10;

  return {
    combinedReviews,
    averageRating,
    totalReviewCount,
    punctualityAvg: avgMetric('punctuality'),
    qualityAvg: avgMetric('quality'),
    valueAvg: avgMetric('value'),
  };
}

export function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function generateBookingReference(date = new Date()): string {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `KM-${yy}${mm}${dd}-${rand}`;
}
