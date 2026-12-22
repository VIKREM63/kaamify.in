import { PROFESSIONALS } from '../data/professionals';
import { INITIAL_RENTAL_ITEMS } from '../data/rentals';
import { SERVICES } from '../data/services';
import {
  BookingRecord,
  BusinessContactConfig,
  CustomerAccount,
  DemoReview,
  RentalBooking,
  RentalDispute,
  RentalItem,
  RentalReport,
  RentalReview,
  ResidentVerificationProfile,
  SearchHistoryEntry,
} from '../types/marketplace';

const BOOKINGS_KEY = 'kaamify_bookings_v2';
const SAVED_PROS_KEY = 'kaamify_saved_pros_v1';
const ACCOUNT_KEY = 'kaamify_customer_account_v2';
const REVIEWS_KEY = 'kaamify_customer_reviews_v1';
const CONTACT_CONFIG_KEY = 'kaamify_contact_config_v1';

const RENTAL_ITEMS_KEY = 'kaamify_rental_items_v1';
const RENTAL_BOOKINGS_KEY = 'kaamify_rental_bookings_v1';
const SAVED_RENTALS_KEY = 'kaamify_saved_rentals_v1';
const RESIDENT_VERIFY_KEY = 'kaamify_resident_verification_v1';
const RENTAL_REVIEWS_KEY = 'kaamify_rental_reviews_v1';
const RENTAL_REPORTS_KEY = 'kaamify_rental_reports_v1';
const RENTAL_DISPUTES_KEY = 'kaamify_rental_disputes_v1';
const SEARCH_HISTORY_KEY = 'kaamify_search_history_v1';

// One-time migration from legacy browser storage keys so returning guests keep data.
const LEGACY_KEY_MAP: [string, string][] = [
  ['fixora_bookings_v2', BOOKINGS_KEY],
  ['fixora_saved_pros_v1', SAVED_PROS_KEY],
  ['fixora_customer_account_v2', ACCOUNT_KEY],
  ['fixora_customer_reviews_v1', REVIEWS_KEY],
  ['fixora_contact_config_v1', CONTACT_CONFIG_KEY],
  ['fixora_rental_items_v1', RENTAL_ITEMS_KEY],
  ['fixora_rental_bookings_v1', RENTAL_BOOKINGS_KEY],
  ['fixora_saved_rentals_v1', SAVED_RENTALS_KEY],
  ['fixora_resident_verification_v1', RESIDENT_VERIFY_KEY],
  ['fixora_rental_reviews_v1', RENTAL_REVIEWS_KEY],
  ['fixora_rental_reports_v1', RENTAL_REPORTS_KEY],
  ['fixora_rental_disputes_v1', RENTAL_DISPUTES_KEY],
  ['fixora_theme', 'kaamify_theme'],
  ['fixora_ai_chat_v2', 'kaamify_ai_chat_v2'],
];

if (typeof window !== 'undefined') {
  try {
    for (const [oldKey, newKey] of LEGACY_KEY_MAP) {
      if (window.localStorage.getItem(newKey) === null) {
        const legacyVal = window.localStorage.getItem(oldKey);
        if (legacyVal !== null) {
          window.localStorage.setItem(newKey, legacyVal);
        }
      }
    }
  } catch {
    // ignore storage access issues
  }
}

export const DEFAULT_CONTACT_CONFIG: BusinessContactConfig = {
  supportEmail: 'support@kaamify.in',
  supportPhone: '+91 11 4089 2210',
  whatsappNumber: '919810011223',
  officeAddress: 'Block B, Connaught Place Inner Circle, New Delhi 110001',
  upiPreviewHandle: 'kaamify@upi',
};

const defaultSvc1 = SERVICES.find((s) => s.slug === 'electrician') ?? SERVICES[0];
const defaultPro1 =
  PROFESSIONALS.find((p) => p.serviceSlug === defaultSvc1.slug) ?? PROFESSIONALS[0];
const defaultSvc2 = SERVICES.find((s) => s.slug === 'tech-support-professional') ?? SERVICES[1];
const defaultPro2 =
  PROFESSIONALS.find((p) => p.serviceSlug === defaultSvc2.slug) ?? PROFESSIONALS[1];
const defaultSavedProIds = [
  PROFESSIONALS.find((p) => p.serviceSlug === 'event-organizer')?.id ?? PROFESSIONALS[0].id,
  defaultPro1.id,
].filter((v, i, arr) => arr.indexOf(v) === i);

const DEFAULT_BOOKINGS: BookingRecord[] = [
  {
    id: 'bk-demo-101',
    referenceCode: 'KM-261110-4821',
    serviceSlug: defaultSvc1.slug,
    serviceName: defaultSvc1.name,
    serviceOption: defaultSvc1.options[0] ?? defaultSvc1.shortName,
    professionalId: defaultPro1.id,
    professionalName: defaultPro1.name,
    requirements: 'Install two ceiling fans, check living room MCB panel, and replace one loose socket.',
    address: 'House 18, Block C, Defence Colony',
    area: 'Defence Colony',
    city: 'New Delhi',
    pinCode: '110024',
    preferredDate: '2026-11-22',
    preferredTimeSlot: '05:00 PM – 07:00 PM',
    durationUnits: 1,
    customerName: 'Rohan Malhotra',
    customerMobile: '9810011223',
    customerEmail: 'rohan.demo@example.com',
    paymentMode: 'pay-after-confirmation',
    status: 'Pending Confirmation',
    createdAt: '2026-11-10T11:30:00.000Z',
    priceSummary: {
      startingPrice: defaultSvc1.startingPrice,
      pricingMethodLabel: 'Session-Based',
      estimatedTotal: defaultSvc1.startingPrice,
      requiresAssessment: false,
      additionalChargesNote:
        'Demo sample request. Any replacement switches or wiring parts are quoted before installation.',
    },
  },
  {
    id: 'bk-demo-102',
    referenceCode: 'KM-261103-1904',
    serviceSlug: defaultSvc2.slug,
    serviceName: defaultSvc2.name,
    serviceOption: defaultSvc2.options[0] ?? defaultSvc2.shortName,
    professionalId: defaultPro2.id,
    professionalName: defaultPro2.name,
    requirements: 'Configure 3-node mesh router across two floors and link wireless printer.',
    address: 'B-204, DLF Phase 4',
    area: 'DLF Phase 4',
    city: 'Gurugram',
    pinCode: '122002',
    preferredDate: '2026-11-05',
    preferredTimeSlot: '10:30 AM – 12:30 PM',
    durationUnits: 1,
    customerName: 'Rohan Malhotra',
    customerMobile: '9810011223',
    customerEmail: 'rohan.demo@example.com',
    paymentMode: 'upi-token-preview',
    status: 'Completed',
    createdAt: '2026-11-03T09:15:00.000Z',
    priceSummary: {
      startingPrice: defaultSvc2.startingPrice,
      pricingMethodLabel: 'Session-Based',
      estimatedTotal: defaultSvc2.startingPrice,
      requiresAssessment: false,
      additionalChargesNote: 'Demo sample completed booking.',
    },
  },
];

export const DEFAULT_ACCOUNT: CustomerAccount = {
  id: '',
  name: '',
  email: '',
  mobile: '',
  city: 'New Delhi',
  defaultArea: '',
  isSignedIn: false,
  authMode: 'guest-demo',
  isPrototype: false,
};

export function loadBookings(): BookingRecord[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) {
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(DEFAULT_BOOKINGS));
      return DEFAULT_BOOKINGS;
    }
    return JSON.parse(raw) as BookingRecord[];
  } catch {
    return DEFAULT_BOOKINGS;
  }
}

export function saveBookings(bookings: BookingRecord[]): void {
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSavedProIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_PROS_KEY);
    if (!raw) {
      localStorage.setItem(SAVED_PROS_KEY, JSON.stringify(defaultSavedProIds));
      return defaultSavedProIds;
    }
    return JSON.parse(raw) as string[];
  } catch {
    return [defaultPro1.id];
  }
}

export function saveSavedProIds(ids: string[]): void {
  try {
    localStorage.setItem(SAVED_PROS_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function loadAccount(): CustomerAccount {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(DEFAULT_ACCOUNT));
      return DEFAULT_ACCOUNT;
    }
    return JSON.parse(raw) as CustomerAccount;
  } catch {
    return DEFAULT_ACCOUNT;
  }
}

export function saveAccount(account: CustomerAccount): void {
  try {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  } catch {
    // ignore
  }
}

export function loadCustomerReviews(): DemoReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    return raw ? (JSON.parse(raw) as DemoReview[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomerReviews(reviews: DemoReview[]): void {
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
  } catch {
    // ignore
  }
}

export function loadContactConfig(): BusinessContactConfig {
  try {
    const raw = localStorage.getItem(CONTACT_CONFIG_KEY);
    return raw ? (JSON.parse(raw) as BusinessContactConfig) : DEFAULT_CONTACT_CONFIG;
  } catch {
    return DEFAULT_CONTACT_CONFIG;
  }
}

export function saveContactConfig(config: BusinessContactConfig): void {
  try {
    localStorage.setItem(CONTACT_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

/* ================================
 * Community Rentals Local Storage
 * ================================ */

const RENTAL_CATALOG_VERSION_KEY = 'kaamify_rentals_catalog_v5_rent_and_sale';
const VALID_MACHINERY_CATEGORIES = new Set([
  'earthmoving-jcb',
  'cranes-lifting',
  'tractors-farm',
  'concrete-road',
  'generators-compressors',
  'power-tools-welding',
  'material-handling',
  'drilling-boring',
]);

export function loadRentalItems(): RentalItem[] {
  try {
    const raw = localStorage.getItem(RENTAL_ITEMS_KEY);
    if (!raw) {
      localStorage.setItem(RENTAL_ITEMS_KEY, JSON.stringify(INITIAL_RENTAL_ITEMS));
      localStorage.setItem(RENTAL_CATALOG_VERSION_KEY, '1');
      return INITIAL_RENTAL_ITEMS;
    }
    const parsed = JSON.parse(raw) as RentalItem[];
    if (parsed.length === 0) {
      localStorage.setItem(RENTAL_ITEMS_KEY, JSON.stringify(INITIAL_RENTAL_ITEMS));
      localStorage.setItem(RENTAL_CATALOG_VERSION_KEY, '1');
      return INITIAL_RENTAL_ITEMS;
    }
    if (!localStorage.getItem(RENTAL_CATALOG_VERSION_KEY)) {
      const userListings = parsed
        .filter((item) => !item.isSampleCatalog && !item.id.startsWith('rent-'))
        .map((item) => ({
          ...item,
          category: VALID_MACHINERY_CATEGORIES.has(item.category)
            ? item.category
            : ('power-tools-welding' as const),
        }));
      const merged = [...userListings, ...INITIAL_RENTAL_ITEMS];
      localStorage.setItem(RENTAL_ITEMS_KEY, JSON.stringify(merged));
      localStorage.setItem(RENTAL_CATALOG_VERSION_KEY, '1');
      return merged;
    }
    return parsed;
  } catch {
    return INITIAL_RENTAL_ITEMS;
  }
}

export function saveRentalItems(items: RentalItem[]): void {
  try {
    localStorage.setItem(RENTAL_ITEMS_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function loadRentalBookings(): RentalBooking[] {
  try {
    const raw = localStorage.getItem(RENTAL_BOOKINGS_KEY);
    return raw ? (JSON.parse(raw) as RentalBooking[]) : [];
  } catch {
    return [];
  }
}

export function saveRentalBookings(bookings: RentalBooking[]): void {
  try {
    localStorage.setItem(RENTAL_BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    // ignore
  }
}

export function loadSavedRentalIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_RENTALS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveSavedRentalIds(ids: string[]): void {
  try {
    localStorage.setItem(SAVED_RENTALS_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export const DEFAULT_RESIDENT_VERIFICATION: ResidentVerificationProfile = {
  uid: 'cust-demo-1',
  mobileVerified: false,
  societyName: '',
  localityZone: '',
  verificationStatus: 'Unverified',
  submittedAt: '',
  updatedAt: '',
};

export function loadResidentVerification(): ResidentVerificationProfile {
  try {
    const raw = localStorage.getItem(RESIDENT_VERIFY_KEY);
    return raw
      ? (JSON.parse(raw) as ResidentVerificationProfile)
      : DEFAULT_RESIDENT_VERIFICATION;
  } catch {
    return DEFAULT_RESIDENT_VERIFICATION;
  }
}

export function saveResidentVerification(
  profile: ResidentVerificationProfile
): void {
  try {
    localStorage.setItem(RESIDENT_VERIFY_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function loadRentalReviews(): RentalReview[] {
  try {
    const raw = localStorage.getItem(RENTAL_REVIEWS_KEY);
    return raw ? (JSON.parse(raw) as RentalReview[]) : [];
  } catch {
    return [];
  }
}

export function saveRentalReviews(reviews: RentalReview[]): void {
  try {
    localStorage.setItem(RENTAL_REVIEWS_KEY, JSON.stringify(reviews));
  } catch {
    // ignore
  }
}

export function loadRentalReports(): RentalReport[] {
  try {
    const raw = localStorage.getItem(RENTAL_REPORTS_KEY);
    return raw ? (JSON.parse(raw) as RentalReport[]) : [];
  } catch {
    return [];
  }
}

export function saveRentalReports(reports: RentalReport[]): void {
  try {
    localStorage.setItem(RENTAL_REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // ignore
  }
}

export function loadRentalDisputes(): RentalDispute[] {
  try {
    const raw = localStorage.getItem(RENTAL_DISPUTES_KEY);
    return raw ? (JSON.parse(raw) as RentalDispute[]) : [];
  } catch {
    return [];
  }
}

export function saveRentalDisputes(disputes: RentalDispute[]): void {
  try {
    localStorage.setItem(RENTAL_DISPUTES_KEY, JSON.stringify(disputes));
  } catch {
    // ignore
  }
}

export function loadSearchHistory(): SearchHistoryEntry[] {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SearchHistoryEntry[];
    return Array.isArray(parsed) ? parsed.slice(0, 20) : [];
  } catch {
    return [];
  }
}

export function saveSearchHistory(entries: SearchHistoryEntry[]): void {
  try {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(entries.slice(0, 20)));
  } catch {
    // ignore
  }
}

