import {
  PROTOTYPE_SOCIETY_INVITE_CODES,
} from '../data/rentals';
import {
  RentalBooking,
  RentalBookingStatus,
  RentalDispute,
  RentalItem,
  RentalReview,
} from '../types/marketplace';

export interface RentalCostBreakdown {
  valid: boolean;
  error?: string;
  daysCount: number;
  pricePerDay: number;
  machineSubtotal: number;
  operatorDailyRate: number;
  operatorSubtotal: number;
  rentalSubtotal: number;
  depositAmount: number;
  totalDueAfterApproval: number;
}

const ACTIVE_LOCK_STATUSES: RentalBookingStatus[] = [
  'Accepted',
  'Payment Pending',
  'Confirmed',
  'Active Rental',
  'Returned',
  'Disputed',
];

export function isValidIsoDate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const d = new Date(`${val}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === val;
}

export function calculateRentalBreakdown(
  item: Pick<
    RentalItem,
    'pricePerDay' | 'depositAmount' | 'operatorAvailable' | 'operatorDailyRate'
  >,
  startDate: string,
  endDate: string,
  includeOperator = false
): RentalCostBreakdown {
  const opRate =
    includeOperator && item.operatorAvailable && (item.operatorDailyRate ?? 0) > 0
      ? Math.round(item.operatorDailyRate ?? 0)
      : 0;

  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) {
    return {
      valid: false,
      error: 'Please choose valid start and return dates.',
      daysCount: 0,
      pricePerDay: item.pricePerDay,
      machineSubtotal: 0,
      operatorDailyRate: opRate,
      operatorSubtotal: 0,
      rentalSubtotal: 0,
      depositAmount: item.depositAmount,
      totalDueAfterApproval: 0,
    };
  }

  const startMs = Date.parse(`${startDate}T00:00:00Z`);
  const endMs = Date.parse(`${endDate}T00:00:00Z`);
  if (endMs < startMs) {
    return {
      valid: false,
      error: 'Return date cannot be earlier than the start date.',
      daysCount: 0,
      pricePerDay: item.pricePerDay,
      machineSubtotal: 0,
      operatorDailyRate: opRate,
      operatorSubtotal: 0,
      rentalSubtotal: 0,
      depositAmount: item.depositAmount,
      totalDueAfterApproval: 0,
    };
  }

  const daysCount = Math.floor((endMs - startMs) / 86400000) + 1;
  if (daysCount > 30) {
    return {
      valid: false,
      error: 'Machinery & tool rentals are capped at 30 days per online request.',
      daysCount,
      pricePerDay: item.pricePerDay,
      machineSubtotal: 0,
      operatorDailyRate: opRate,
      operatorSubtotal: 0,
      rentalSubtotal: 0,
      depositAmount: item.depositAmount,
      totalDueAfterApproval: 0,
    };
  }

  const machineSubtotal = Math.round(daysCount * item.pricePerDay);
  const operatorSubtotal = Math.round(daysCount * opRate);
  const rentalSubtotal = machineSubtotal + operatorSubtotal;
  const depositAmount = Math.max(0, Math.round(item.depositAmount));

  return {
    valid: true,
    daysCount,
    pricePerDay: item.pricePerDay,
    machineSubtotal,
    operatorDailyRate: opRate,
    operatorSubtotal,
    rentalSubtotal,
    depositAmount,
    totalDueAfterApproval: rentalSubtotal + depositAmount,
  };
}

export function doDateRangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  if (
    !isValidIsoDate(aStart) ||
    !isValidIsoDate(aEnd) ||
    !isValidIsoDate(bStart) ||
    !isValidIsoDate(bEnd)
  ) {
    return false;
  }
  return aStart <= bEnd && bStart <= aEnd;
}

export function checkRentalAvailability(
  item: RentalItem,
  startDate: string,
  endDate: string,
  bookings: RentalBooking[]
): { available: boolean; reason?: string } {
  if (item.listingStatus !== 'Active') {
    return {
      available: false,
      reason: `This listing is currently ${item.listingStatus.toLowerCase()}.`,
    };
  }

  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) {
    return { available: false, reason: 'Select both start and return dates.' };
  }

  if (endDate < startDate) {
    return {
      available: false,
      reason: 'Return date must be on or after the start date.',
    };
  }

  if (item.availableFrom && startDate < item.availableFrom) {
    return {
      available: false,
      reason: `Item availability begins on ${item.availableFrom}.`,
    };
  }

  if (item.availableTo && endDate > item.availableTo) {
    return {
      available: false,
      reason: `Item is listed as available up to ${item.availableTo}.`,
    };
  }

  const blocked = item.blockedDates.find(
    (d) => isValidIsoDate(d) && d >= startDate && d <= endDate
  );
  if (blocked) {
    return {
      available: false,
      reason: `Date ${blocked} is marked unavailable by the owner.`,
    };
  }

  const conflict = bookings.find(
    (b) =>
      b.itemId === item.id &&
      ACTIVE_LOCK_STATUSES.includes(b.status) &&
      doDateRangesOverlap(startDate, endDate, b.startDate, b.endDate)
  );

  if (conflict) {
    return {
      available: false,
      reason: `Already reserved from ${conflict.startDate} to ${conflict.endDate} (${conflict.status}).`,
    };
  }

  return { available: true };
}

export function isSaleListing(
  item: Pick<RentalItem, 'listingType'>
): boolean {
  return item.listingType === 'sale';
}

export function getDisplayMachineryPrice(
  item: Pick<RentalItem, 'listingType' | 'salePrice' | 'pricePerDay'>
): number {
  if (item.listingType === 'sale') {
    return item.salePrice && item.salePrice > 0 ? item.salePrice : item.pricePerDay;
  }
  return item.pricePerDay;
}

export function isItemAvailableForWindow(
  item: RentalItem,
  windowType: 'all' | 'available-now' | 'this-weekend',
  bookings: RentalBooking[],
  referenceDateIso = new Date().toISOString().slice(0, 10)
): boolean {
  if (windowType === 'all') return true;
  if (item.listingStatus !== 'Active') return false;
  if (item.listingType === 'sale') return true;

  if (windowType === 'available-now') {
    return checkRentalAvailability(item, referenceDateIso, referenceDateIso, bookings)
      .available;
  }

  // Upcoming Saturday-Sunday relative to referenceDateIso
  const ref = new Date(`${referenceDateIso}T00:00:00Z`);
  const day = ref.getUTCDay(); // 0=Sun ... 6=Sat
  const daysToSat = (6 - day + 7) % 7;
  const sat = new Date(ref.getTime() + daysToSat * 86400000);
  const sun = new Date(sat.getTime() + 86400000);
  const satIso = sat.toISOString().slice(0, 10);
  const sunIso = sun.toISOString().slice(0, 10);

  return checkRentalAvailability(item, satIso, sunIso, bookings).available;
}

export function canTransitionRentalStatus(
  current: RentalBookingStatus,
  next: RentalBookingStatus,
  actorRole: 'renter' | 'owner' | 'admin'
): boolean {
  if (actorRole === 'admin') {
    return current !== next;
  }
  if (actorRole === 'owner') {
    if (current === 'Pending' && (next === 'Accepted' || next === 'Payment Pending' || next === 'Rejected')) {
      return true;
    }
    if (current === 'Confirmed' && next === 'Active Rental') return true;
    if (current === 'Active Rental' && next === 'Returned') return true;
    if (current === 'Returned' && (next === 'Completed' || next === 'Disputed')) return true;
    return false;
  }
  if (actorRole === 'renter') {
    if ((current === 'Pending' || current === 'Accepted' || current === 'Payment Pending') && next === 'Cancelled') {
      return true;
    }
    if ((current === 'Accepted' || current === 'Payment Pending') && next === 'Confirmed') {
      return true;
    }
    if (current === 'Returned' && (next === 'Completed' || next === 'Disputed')) {
      return true;
    }
    return false;
  }
  return false;
}

/**
 * Only actual Completed rental subtotals count towards Owner Rental Earnings.
 * Refundable deposits are NEVER added as earnings unless resolved via documented dispute.
 */
export function computeOwnerRentalEarnings(
  bookings: RentalBooking[],
  ownerId: string,
  disputes: RentalDispute[] = []
): {
  completedCount: number;
  activeCount: number;
  grossCompletedRentals: number;
  resolvedDisputePayouts: number;
  totalEarned: number;
} {
  const ownerBookings = bookings.filter((b) => b.ownerId === ownerId);
  const completed = ownerBookings.filter((b) => b.status === 'Completed');
  const active = ownerBookings.filter((b) =>
    ['Confirmed', 'Active Rental', 'Returned'].includes(b.status)
  );

  const grossCompletedRentals = completed.reduce(
    (sum, b) => sum + (Number.isFinite(b.rentalSubtotal) ? b.rentalSubtotal : 0),
    0
  );

  const ownerBookingIds = new Set(ownerBookings.map((b) => b.id));
  const resolvedDisputePayouts = disputes
    .filter(
      (d) =>
        ownerBookingIds.has(d.bookingId) &&
        d.status === 'Resolved - Partial Deduction'
    )
    .reduce((sum, d) => sum + Math.max(0, d.claimAmount), 0);

  return {
    completedCount: completed.length,
    activeCount: active.length,
    grossCompletedRentals,
    resolvedDisputePayouts,
    totalEarned: grossCompletedRentals + resolvedDisputePayouts,
  };
}

export function getRealItemReviewStats(
  itemId: string,
  reviews: RentalReview[]
): { count: number; average: number | null } {
  const matching = reviews.filter((r) => r.itemId === itemId);
  if (matching.length === 0) return { count: 0, average: null };
  const sum = matching.reduce((acc, r) => acc + r.rating, 0);
  return {
    count: matching.length,
    average: Math.round((sum / matching.length) * 10) / 10,
  };
}

export function resolvePrototypeInviteCode(code: string): string | null {
  const normalized = code.trim().toUpperCase();
  return PROTOTYPE_SOCIETY_INVITE_CODES[normalized] ?? null;
}

/**
 * Redacts accidental flat numbers or 10-digit mobile numbers from public item fields
 * so resident privacy is respected across listings.
 */
export function sanitizePublicCommunityText(input: string): string {
  return input
    .replace(/\b(?:\+91[\s-]?)?[6-9]\d{9}\b/g, '[contact private]')
    .replace(/\b(?:flat|apt|apartment|house|unit)\s*(?:no\.?|#)?\s*[a-zA-Z0-9-]{1,8}\b/gi, '[unit private]');
}

export function generateRentalReference(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RN-${yy}${mm}${dd}-${rand}`;
}
