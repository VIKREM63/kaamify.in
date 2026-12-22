export type PricingMethod =
  | 'hourly'
  | 'half-day'
  | 'full-day'
  | 'trip-based'
  | 'session-based'
  | 'assessment-required';

export type AvailabilityFilter = 'all' | 'today' | 'weekends' | 'flexible';

export type ServiceGroup =
  | 'Events & Celebrations'
  | 'Fashion & Personal Services'
  | 'Education & Guidance'
  | 'Legal & Financial Services'
  | 'Real Estate & Design'
  | 'Fitness & Wellness'
  | 'Digital & Creative Services'
  | 'Home & Maintenance'
  | 'Pet & Other Services';

export interface PricingTier {
  label: string;
  amount: number | null; // null means assessment / custom quote required
  unit: string;
  notes?: string;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  group: ServiceGroup;
  shortDescription: string;
  fullDescription: string;
  image: string;
  imageAlt: string;
  startingPrice: number | null;
  pricingMethod: PricingMethod;
  pricingUnitLabel: string;
  pricingTiers: PricingTier[];
  options: string[];
  keywords: string[];
  popular: boolean;
  averageRating: number;
  defaultAvailability: 'today' | 'weekends' | 'flexible';
  minDistanceKm: number;
}

export interface DayAvailability {
  day: string;
  slots: {
    time: string;
    available: boolean;
  }[];
}

export interface DemoReview {
  id: string;
  proId?: string;
  bookingId?: string;
  authorName: string;
  area: string;
  dateLabel: string;
  rating: number;
  punctuality?: number;
  quality?: number;
  value?: number;
  comment: string;
  serviceUsed: string;
  isDemo: boolean;
}

export interface PortfolioHighlight {
  title: string;
  locality: string;
  scope: string;
  outcome: string;
}

export interface WorkerBiodata {
  hometown: string;
  qualification: string;
  certification: string;
  workStyle: string;
  notableStrength: string;
  interests: string;
}

export interface Professional {
  id: string;
  name: string;
  initials: string;
  avatarAccent: string;
  photo?: string;
  photoAlt: string;
  serviceSlug: string;
  serviceName: string;
  headline: string;
  about: string;
  biodata?: WorkerBiodata;
  servicesOffered: string[];
  rating: number;
  reviewCount: number;
  age: number;
  experienceYears: number;
  distanceKm: number;
  cityZone: string;
  serviceAreas: string[];
  availabilityLabel: string;
  availabilityCategory: 'today' | 'weekends' | 'flexible';
  schedule: DayAvailability[];
  startingPrice: number | null;
  pricingMethod: PricingMethod;
  pricingBreakdown: PricingTier[];
  skills: string[];
  languages: string[];
  reviews: DemoReview[];
  portfolioHighlights?: PortfolioHighlight[];
  chefProfile?: ChefProfileMeta;
  verificationStatus?: 'Demo Profile' | 'Pending Document Review' | 'Verified';
  featured: boolean;
  isDemo: true;
}

export type ChefCuisine =
  | 'North Indian'
  | 'Mughlai'
  | 'Punjabi'
  | 'South Indian'
  | 'Bengali'
  | 'Rajasthani'
  | 'Maharashtrian'
  | 'Coastal / Konkan'
  | 'Continental'
  | 'Asian'
  | 'Mediterranean'
  | 'Italian'
  | 'Bakery & Desserts'
  | 'Live Chaat & Street Food';

export type ChefDietaryMode =
  | 'Pure Veg'
  | 'Jain (no onion/garlic/roots)'
  | 'Satvik / Fasting'
  | 'Eggitarian'
  | 'Non-Veg'
  | 'Halal-friendly';

export type ChefHeadcountTierId = '1-2' | '4-8' | '10-20' | '25-50+';

export type ChefAddOnId =
  | 'grocery-sourcing'
  | 'crockery-chafing'
  | 'post-meal-cleanup'
  | 'menu-tasting-note';

export interface ChefProfileMeta {
  cuisines: ChefCuisine[];
  dietaryComfort: ChefDietaryMode[];
  maxGuestCapacity: number;
  specialtyNote: string;
  supportsSeparateCookware: boolean;
  supportsDedicatedOilCounter: boolean;
}

export interface ChefConfiguratorState {
  cuisines: ChefCuisine[];
  dietaryMode: ChefDietaryMode;
  separateCookware: boolean;
  dedicatedOilCounter: boolean;
  allergenNotes: string;
  headcountTier: ChefHeadcountTierId;
  addOns: ChefAddOnId[];
  hostNotes: string;
}

export type BookingStatus =
  | 'Pending Confirmation'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export type PaymentMode = 'pay-after-confirmation' | 'upi-token-preview';

export interface BookingFormData {
  serviceSlug: string;
  serviceOption: string;
  professionalId: string;
  requirements: string;
  attachmentName?: string;
  attachmentPreviewUrl?: string;
  address: string;
  area: string;
  city: string;
  pinCode: string;
  preferredDate: string;
  preferredTimeSlot: string;
  durationUnits: number;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  paymentMode: PaymentMode;
}

export interface BookingPriceSummary {
  startingPrice: number | null;
  pricingMethodLabel: string;
  estimatedTotal: number | null;
  requiresAssessment: boolean;
  additionalChargesNote: string;
}

export interface BookingRecord extends BookingFormData {
  id: string;
  userId?: string;
  referenceCode: string;
  serviceName: string;
  professionalName: string;
  status: BookingStatus;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt: string;
  priceSummary: BookingPriceSummary;
  reviewSubmitted?: boolean;
}

export interface SlotLockRecord {
  id: string;
  proId: string;
  date: string;
  slot: string;
  bookingId: string;
  userId?: string;
}

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  mobile: string;
  city: string;
  defaultArea: string;
  photoURL?: string;
  emailVerified?: boolean;
  isSignedIn: boolean;
  authMode: 'guest-demo' | 'firebase-google' | 'firebase-email';
  isPrototype: boolean;
}

export interface SavedAddress {
  id: string;
  userId: string;
  label: string;
  address: string;
  area: string;
  city: string;
  pinCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface AiChatEntry {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  text: string;
  pinCode?: string;
  summary?: string;
  recommendedServiceSlug?: string;
  recommendedProfessionalId?: string;
  createdAt: string;
}

export interface PendingBookingDraft {
  form: BookingFormData;
  step: number;
  chefOverrideActive: boolean;
  initialEstimatedTotal?: number | null;
  initialRequiresAssessment?: boolean;
  initialAdditionalChargesNote?: string;
  initialChefQuoteMode?: boolean;
}

export type GovernmentIdType =
  | 'Aadhaar Last-4'
  | 'PAN Card'
  | 'Driving Licence'
  | 'Passport';

export interface AiConciergeRecommendation {
  intentType: 'service' | 'rental' | 'both' | 'advice';
  detectedIssue?: string;
  assistantSummary: string;
  recommendedServiceSlug?: string;
  recommendedServiceOption?: string;
  recommendedProfessionalId?: string;
  recommendedProfessionalIds?: string[];
  recommendedRentalIds?: string[];
  matchScores?: Record<string, number>;
  inputMode?: 'text' | 'image' | 'multimodal';
  estimatedBudgetRange: string;
  suggestedRequirements: string;
  checklistTips: string[];
  followUpSuggestions: string[];
  extractedPinCode?: string;
  extractedArea?: string;
  extractedCity?: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  pinCode?: string;
  imagePreviewUrl?: string;
  recommendation?: AiConciergeRecommendation;
  timestamp: string;
}

export type SmartSearchInputMode = 'text' | 'image' | 'multimodal';

export interface SmartMatchItem {
  id: string;
  kind: 'service' | 'professional' | 'rental';
  score: number;
  matchPercent: number;
}

export interface SmartMatchResponse {
  services: SmartMatchItem[];
  professionals: SmartMatchItem[];
  rentals: SmartMatchItem[];
  inputMode: SmartSearchInputMode;
  model: string;
}

export interface SearchHistoryEntry {
  id: string;
  userId?: string;
  queryText: string;
  inputMode: SmartSearchInputMode;
  topServiceSlug?: string;
  topProfessionalId?: string;
  topRentalId?: string;
  matchCount: number;
  createdAt: string;
}

export interface BusinessContactConfig {
  supportEmail: string;
  supportPhone: string;
  whatsappNumber: string;
  officeAddress: string;
  upiPreviewHandle: string;
}

export type RentalCategorySlug =
  | 'earthmoving-jcb'
  | 'cranes-lifting'
  | 'tractors-farm'
  | 'concrete-road'
  | 'generators-compressors'
  | 'power-tools-welding'
  | 'material-handling'
  | 'drilling-boring';

export type RentalItemCondition = 'Like New' | 'Good' | 'Gently Used';

export type RentalListingType = 'rent' | 'sale';

export type RentalListingStatus = 'Active' | 'Paused' | 'Suspended';

export type RentalBookingStatus =
  | 'Pending'
  | 'Accepted'
  | 'Rejected'
  | 'Payment Pending'
  | 'Confirmed'
  | 'Active Rental'
  | 'Returned'
  | 'Completed'
  | 'Disputed'
  | 'Cancelled';

export type RentalDepositStatus =
  | 'None Required'
  | 'Pending Collection'
  | 'Held (Prototype)'
  | 'Refunded'
  | 'Dispute Hold'
  | 'Partially Deducted (Resolved)';

export type ResidentVerificationStatus =
  | 'Unverified'
  | 'Pending Admin Approval'
  | 'Verified Resident';

export interface ResidentVerificationProfile {
  uid: string;
  mobileVerified: boolean;
  mobileNumberMasked?: string;
  societyName: string;
  localityZone: string;
  inviteCodeUsed?: string;
  approvalMethod?: 'invite-code' | 'admin-approval';
  verificationStatus: ResidentVerificationStatus;
  /** Stored only on private owner/yard record; never rendered publicly on machinery listings */
  privateUnitHint?: string;
  submittedAt: string;
  updatedAt: string;
}

export interface RentalCategory {
  slug: RentalCategorySlug;
  name: string;
  examples: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface RentalItem {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerVerified: boolean;
  ownerVerificationLabel: ResidentVerificationStatus;
  societyName: string;
  localityZone: string;
  category: RentalCategorySlug;
  listingType?: RentalListingType;
  title: string;
  description: string;
  specsLabel?: string;
  operatorAvailable?: boolean;
  operatorDailyRate?: number;
  shiftHoursLabel?: string;
  photos: string[];
  condition: RentalItemCondition;
  pricePerDay: number;
  salePrice?: number;
  yearOfManufacture?: number;
  hoursLoggedLabel?: string;
  depositAmount: number;
  availableFrom: string;
  availableTo: string;
  blockedDates: string[];
  rules: string;
  listingStatus: RentalListingStatus;
  isSampleCatalog: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RentalBooking {
  id: string;
  referenceCode: string;
  orderType?: 'rent' | 'purchase';
  itemId: string;
  itemTitle: string;
  itemPhoto: string;
  category: RentalCategorySlug;
  societyName: string;
  localityZone: string;
  ownerId: string;
  ownerName: string;
  ownerVerified: boolean;
  renterId: string;
  renterName: string;
  renterVerified: boolean;
  startDate: string;
  endDate: string;
  daysCount: number;
  pricePerDay: number;
  salePrice?: number;
  operatorSelected?: boolean;
  operatorDailyRate?: number;
  operatorSubtotal?: number;
  rentalSubtotal: number;
  depositAmount: number;
  totalDueAfterApproval: number;
  depositStatus: RentalDepositStatus;
  paymentStatus: 'Unpaid' | 'Prototype Paid' | 'Refunded';
  status: RentalBookingStatus;
  purposeNote: string;
  handoverBeforePhotoNote?: string;
  handoverBeforeConditionOk?: boolean;
  returnAfterPhotoNote?: string;
  ownerReturnConfirmed?: boolean;
  renterReturnConfirmed?: boolean;
  reviewSubmitted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RentalReview {
  id: string;
  bookingId: string;
  itemId: string;
  reviewerId: string;
  reviewerName: string;
  societyName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface RentalReport {
  id: string;
  itemId: string;
  itemTitle: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  details: string;
  status: 'Open' | 'Reviewed' | 'Action Taken' | 'Dismissed';
  createdAt: string;
}

export interface RentalDispute {
  id: string;
  bookingId: string;
  bookingRef: string;
  itemId: string;
  itemTitle: string;
  raisedByUid: string;
  raisedByName: string;
  raisedByRole: 'renter' | 'owner';
  reason: string;
  claimAmount: number;
  evidenceNote: string;
  status:
    | 'Open'
    | 'Resolved - Full Deposit Refunded'
    | 'Resolved - Partial Deduction'
    | 'Closed';
  resolutionNote?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface SurveyVideoEntry {
  id: string;
  title: string;
  presenter: string;
  location: string;
  recordedDateLabel: string;
  topicTag: string;
  videoUrl: string;
  posterUrl?: string;
  summary: string;
  highlights: string[];
}

export type DashboardTab =
  | 'profile'
  | 'bookings'
  | 'saved'
  | 'search-history'
  | 'settings'
  | 'rentals-customer'
  | 'rentals-owner'
  | 'rentals-admin';

export type PageRoute =
  | { name: 'home' }
  | { name: 'services'; initialQuery?: string; initialGroup?: ServiceGroup | 'all' }
  | { name: 'service-detail'; slug: string }
  | { name: 'professionals' }
  | { name: 'professional-profile'; id: string }
  | {
      name: 'book';
      serviceSlug?: string;
      serviceOption?: string;
      professionalId?: string;
      initialRequirements?: string;
      initialArea?: string;
      initialCity?: string;
      initialPinCode?: string;
      initialEstimatedTotal?: number | null;
      initialRequiresAssessment?: boolean;
      initialAdditionalChargesNote?: string;
      initialChefQuoteMode?: boolean;
    }
  | { name: 'how-it-works' }
  | { name: 'about' }
  | { name: 'contact' }
  | { name: 'account'; tab?: DashboardTab }
  | { name: 'login' }
  | { name: 'signup' }
  | { name: 'reset-password' }
  | { name: 'privacy' }
  | { name: 'terms' }
  | { name: 'rentals'; category?: RentalCategorySlug }
  | { name: 'rental-detail'; id: string }
  | { name: 'survey' };
