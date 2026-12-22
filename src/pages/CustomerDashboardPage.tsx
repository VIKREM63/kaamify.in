import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cloud,
  FileText,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Star,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { PROFESSIONALS } from '../data/professionals';
import { SERVICES } from '../data/services';
import {
  AiChatEntry,
  BookingRecord,
  BusinessContactConfig,
  CustomerAccount,
  DashboardTab,
  DemoReview,
  PageRoute,
  Professional,
  RentalBooking,
  RentalDispute,
  RentalItem,
  RentalReport,
  RentalReview,
  ResidentVerificationProfile,
  SavedAddress,
  SearchHistoryEntry,
} from '../types/marketplace';
import { lookupDelhiNcrPinCode } from '../utils/delhiNcrLocations';
import {
  buildWhatsAppBookingSummaryUrl,
  formatINR,
} from '../utils/marketplaceLogic';
import { ProfessionalCard } from '../components/ProfessionalCard';
import { InvoiceModal } from '../components/InvoiceModal';
import { CommunityRentalsDashboard } from '../components/CommunityRentalsDashboard';
import { EASE_OUT_SNAPPY, SPRING_MODAL, SPRING_SNAPPY } from '../components/MotionPrimitives';

type BookingTabKey = 'upcoming' | 'completed' | 'cancelled';

const CANCEL_REASON_PRESETS = [
  'Schedule changed',
  'Found an alternative specialist',
  'Entered wrong date or address',
  'Need to adjust service scope',
  'Other',
];

function formatDateTime(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return 'K';
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

interface CustomerDashboardPageProps {
  initialTab?: DashboardTab;
  account: CustomerAccount;
  bookings: BookingRecord[];
  savedProIds: string[];
  savedServiceSlugs: string[];
  savedAddresses: SavedAddress[];
  aiChats: AiChatEntry[];
  contactConfig: BusinessContactConfig;
  residentProfile: ResidentVerificationProfile;
  rentalItems: RentalItem[];
  rentalBookings: RentalBooking[];
  savedRentalIds: string[];
  rentalReviews: RentalReview[];
  rentalReports: RentalReport[];
  rentalDisputes: RentalDispute[];
  isAdminUser: boolean;
  onGoogleSignIn: () => Promise<void>;
  onResendVerification: () => Promise<void>;
  onCheckVerification: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
  onUpdateAccount: (updated: CustomerAccount) => Promise<void> | void;
  onCancelBooking: (booking: BookingRecord, reason: string) => Promise<void> | void;
  onSubmitReview: (review: DemoReview & { proId: string; bookingId: string }) => void;
  onToggleSave: (proId: string) => void;
  onToggleSaveService: (slug: string) => void;
  onSaveAddress: (address: {
    id: string;
    label: string;
    address: string;
    area: string;
    city: string;
    pinCode: string;
  }) => Promise<void> | void;
  onDeleteAddress: (addressId: string) => Promise<void> | void;
  onDeleteAiChat: (messageId: string) => Promise<void> | void;
  onClearAiChats: () => Promise<void> | void;
  onBookPro: (pro: Professional) => void;
  onNavigate: (route: PageRoute) => void;
  onSaveRentalItem: (item: RentalItem) => void;
  onDeleteRentalItem: (itemId: string) => void;
  onToggleSaveRental: (itemId: string) => void;
  onUpdateRentalBooking: (booking: RentalBooking) => void;
  onSubmitRentalReview: (review: RentalReview) => void;
  onCreateRentalDispute: (dispute: RentalDispute) => void;
  onResolveDispute: (
    disputeId: string,
    resolution:
      | 'Resolved - Full Deposit Refunded'
      | 'Resolved - Partial Deduction'
      | 'Closed',
    note: string
  ) => void;
  onUpdateReportStatus: (reportId: string, status: RentalReport['status']) => void;
  onAdminUpdateResidentStatus: (
    uid: string,
    status: ResidentVerificationProfile['verificationStatus']
  ) => void;
  searchHistory?: SearchHistoryEntry[];
  onDeleteSearchHistory?: (searchId: string) => void;
}

export const CustomerDashboardPage: React.FC<CustomerDashboardPageProps> = ({
  initialTab = 'bookings',
  account,
  bookings,
  savedProIds,
  savedServiceSlugs,
  savedAddresses,
  aiChats,
  contactConfig,
  residentProfile,
  rentalItems,
  rentalBookings,
  savedRentalIds,
  rentalReviews,
  rentalReports,
  rentalDisputes,
  isAdminUser,
  onGoogleSignIn,
  onResendVerification,
  onCheckVerification,
  onSignOut,
  onUpdateAccount,
  onCancelBooking,
  onSubmitReview,
  onToggleSave,
  onToggleSaveService,
  onSaveAddress,
  onDeleteAddress,
  onDeleteAiChat,
  onClearAiChats,
  onBookPro,
  onNavigate,
  onSaveRentalItem,
  onDeleteRentalItem,
  onToggleSaveRental,
  onUpdateRentalBooking,
  onSubmitRentalReview,
  onCreateRentalDispute,
  onResolveDispute,
  onUpdateReportStatus,
  onAdminUpdateResidentStatus,
  searchHistory = [],
  onDeleteSearchHistory,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const [bookingTab, setBookingTab] = useState<BookingTabKey>('upcoming');
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null);
  const [invoiceBooking, setInvoiceBooking] = useState<BookingRecord | null>(null);

  // Cancellation modal state
  const [cancellingBooking, setCancellingBooking] = useState<BookingRecord | null>(null);
  const [cancelReasonPreset, setCancelReasonPreset] = useState(CANCEL_REASON_PRESETS[0]);
  const [cancelReasonNote, setCancelReasonNote] = useState('');
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [cancelError, setCancelError] = useState('');

  // Review state
  const [reviewingBookingId, setReviewingBookingId] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState({
    punctuality: 5,
    quality: 5,
    value: 5,
    comment: '',
  });
  const [reviewError, setReviewError] = useState('');

  // Verification banner state
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyErr, setVerifyErr] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState('');

  // Settings / Profile form
  const [settingsForm, setSettingsForm] = useState({
    name: account.name,
    mobile: account.mobile,
    city: account.city || 'New Delhi',
    defaultArea: account.defaultArea,
  });
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  useEffect(() => {
    setSettingsForm({
      name: account.name,
      mobile: account.mobile,
      city: account.city || 'New Delhi',
      defaultArea: account.defaultArea,
    });
  }, [account.name, account.mobile, account.city, account.defaultArea]);

  // Saved address form
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    address: '',
    area: '',
    city: 'New Delhi',
    pinCode: '',
  });
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState('');

  const isUnverifiedEmail =
    account.isSignedIn &&
    account.authMode === 'firebase-email' &&
    account.emailVerified === false;

  const savedPros = useMemo(
    () => PROFESSIONALS.filter((p) => savedProIds.includes(p.id)),
    [savedProIds]
  );

  const savedServices = useMemo(
    () => SERVICES.filter((s) => savedServiceSlugs.includes(s.slug)),
    [savedServiceSlugs]
  );

  const upcomingBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === 'Pending Confirmation' || b.status === 'Confirmed'
      ),
    [bookings]
  );

  const completedBookings = useMemo(
    () => bookings.filter((b) => b.status === 'Completed'),
    [bookings]
  );

  const cancelledBookings = useMemo(
    () => bookings.filter((b) => b.status === 'Cancelled'),
    [bookings]
  );

  const visibleBookings =
    bookingTab === 'upcoming'
      ? upcomingBookings
      : bookingTab === 'completed'
      ? completedBookings
      : cancelledBookings;

  // Signed-out gate — never display fake demo account data
  if (!account.isSignedIn) {
    const handleQuickGoogle = async () => {
      setGoogleError('');
      setGoogleLoading(true);
      try {
        await onGoogleSignIn();
      } catch (err) {
        setGoogleError(
          err instanceof Error ? err.message : 'Google sign-in could not be completed.'
        );
      } finally {
        setGoogleLoading(false);
      }
    };

    return (
      <div className="bg-kaamify-mesh min-h-[76vh] py-14 lg:py-20">
        <div className="max-w-lg mx-auto px-4">
          <div className="card-3d rounded-3xl p-8 sm:p-10 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#0879D9]/12 text-[#0879D9] dark:text-[#5BA8DF] flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#092B50] dark:text-white">
                Sign In to Your Kaamify Account
              </h1>
              <p className="text-sm text-[#202B38]/75 dark:text-slate-300 mt-2 leading-relaxed">
                Access your upcoming, completed, and cancelled bookings, saved services &amp; specialists, Delhi NCR addresses, and AI chat history synced across every device.
              </p>
            </div>

            {googleError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 text-left"
              >
                {googleError}
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => void handleQuickGoogle()}
                disabled={googleLoading}
                className="btn-3d-teal w-full py-3 rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {googleLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{googleLoading ? 'Connecting Google...' : 'Continue with Google'}</span>
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'login' })}
                  className="btn-3d-primary py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'signup' })}
                  className="btn-3d-surface py-2.5 rounded-xl text-[#092B50] dark:text-white text-sm font-semibold cursor-pointer"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleConfirmCancel = async () => {
    if (!cancellingBooking) return;
    const reasonText =
      cancelReasonPreset === 'Other'
        ? cancelReasonNote.trim() || 'Cancelled by customer'
        : cancelReasonNote.trim()
        ? `${cancelReasonPreset} — ${cancelReasonNote.trim()}`
        : cancelReasonPreset;
    setCancelError('');
    setCancelSubmitting(true);
    try {
      await onCancelBooking(cancellingBooking, reasonText);
      setCancellingBooking(null);
      setCancelReasonPreset(CANCEL_REASON_PRESETS[0]);
      setCancelReasonNote('');
      setBookingTab('cancelled');
    } catch (err) {
      setCancelError(
        err instanceof Error ? err.message : 'Could not cancel booking right now.'
      );
    } finally {
      setCancelSubmitting(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUnverifiedEmail) {
      setSettingsError('Please verify your email address before saving profile changes.');
      return;
    }
    setSettingsError('');
    setSettingsSaving(true);
    try {
      await onUpdateAccount({
        ...account,
        name: settingsForm.name.trim() || account.name,
        mobile: settingsForm.mobile.trim(),
        city: settingsForm.city.trim() || 'New Delhi',
        defaultArea: settingsForm.defaultArea.trim(),
      });
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 3000);
    } catch (err) {
      setSettingsError(
        err instanceof Error ? err.message : 'Could not save profile updates.'
      );
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleAddressPinChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9]/g, '').slice(0, 6);
    const info = lookupDelhiNcrPinCode(cleaned);
    setAddressForm((prev) => ({
      ...prev,
      pinCode: cleaned,
      city: info ? info.city : prev.city,
      area: info && !prev.area.trim() ? info.localities[0] : prev.area,
    }));
  };

  const handleSaveAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUnverifiedEmail) {
      setAddressError('Please verify your email address before saving addresses.');
      return;
    }
    if (!addressForm.address.trim() || !addressForm.area.trim()) {
      setAddressError('Please enter your street address and area/locality.');
      return;
    }
    if (!/^\d{6}$/.test(addressForm.pinCode.trim())) {
      setAddressError('Please enter a valid 6-digit Delhi NCR PIN code.');
      return;
    }
    setAddressError('');
    setAddressSaving(true);
    try {
      await onSaveAddress({
        id: `addr-${Date.now()}`,
        label: addressForm.label.trim() || 'Home',
        address: addressForm.address.trim(),
        area: addressForm.area.trim(),
        city: addressForm.city.trim() || 'New Delhi',
        pinCode: addressForm.pinCode.trim(),
      });
      setAddressForm({
        label: 'Home',
        address: '',
        area: '',
        city: 'New Delhi',
        pinCode: '',
      });
      setAddressFormOpen(false);
    } catch (err) {
      setAddressError(
        err instanceof Error ? err.message : 'Could not save address right now.'
      );
    } finally {
      setAddressSaving(false);
    }
  };

  const handleReviewSubmit = (bk: BookingRecord) => {
    if (reviewForm.comment.trim().length < 10) {
      setReviewError('Please write at least 10 characters describing your experience.');
      return;
    }
    const overall =
      Math.round(
        ((reviewForm.punctuality + reviewForm.quality + reviewForm.value) / 3) * 10
      ) / 10;
    onSubmitReview({
      id: `rev-${Date.now()}`,
      proId: bk.professionalId,
      bookingId: bk.id,
      authorName: account.name || 'Customer',
      area: bk.area || account.defaultArea || 'Delhi NCR',
      dateLabel: new Date().toISOString().slice(0, 10),
      rating: overall,
      punctuality: reviewForm.punctuality,
      quality: reviewForm.quality,
      value: reviewForm.value,
      comment: reviewForm.comment.trim(),
      serviceUsed: bk.serviceOption,
      isDemo: false,
    });
    setReviewingBookingId(null);
    setReviewForm({ punctuality: 5, quality: 5, value: 5, comment: '' });
    setReviewError('');
  };

  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-10 lg:py-14 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Verification Banner for Email/Password Accounts */}
        {isUnverifiedEmail ? (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-[#E06D22]/40 space-y-2.5 text-xs sm:text-sm text-[#0E2440] dark:text-amber-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#E06D22] dark:text-[#F2985A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Verify your email ({account.email}):</strong> Click the link sent to your inbox to unlock full cloud writes for bookings, addresses, favorites, and chat history.
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={verifyBusy}
                  onClick={async () => {
                    setVerifyBusy(true);
                    setVerifyMsg('');
                    setVerifyErr('');
                    try {
                      const ok = await onCheckVerification();
                      setVerifyMsg(
                        ok
                          ? 'Email verified! Your cloud sync is now active.'
                          : 'Still awaiting verification. Check your inbox or spam folder.'
                      );
                    } catch (err) {
                      setVerifyErr(
                        err instanceof Error ? err.message : 'Could not check status.'
                      );
                    } finally {
                      setVerifyBusy(false);
                    }
                  }}
                  className="btn-3d-teal px-3.5 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${verifyBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>I&apos;ve Verified — Refresh</span>
                </button>
                <button
                  type="button"
                  disabled={verifyBusy}
                  onClick={async () => {
                    setVerifyBusy(true);
                    setVerifyMsg('');
                    setVerifyErr('');
                    try {
                      await onResendVerification();
                      setVerifyMsg('Verification email resent! Please check your inbox.');
                    } catch (err) {
                      setVerifyErr(
                        err instanceof Error ? err.message : 'Could not resend email.'
                      );
                    } finally {
                      setVerifyBusy(false);
                    }
                  }}
                  className="btn-3d-surface px-3.5 py-2 rounded-xl text-[#0E2440] dark:text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  Resend Email
                </button>
              </div>
            </div>
            {verifyMsg && (
              <p className="text-xs font-medium text-[#0D8A7E] dark:text-[#4CC3B7] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {verifyMsg}
              </p>
            )}
            {verifyErr && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                {verifyErr}
              </p>
            )}
          </div>
        ) : (
          <div className="mb-6 p-3.5 rounded-xl bg-teal-50/80 dark:bg-teal-950/30 border border-[#0D8A7E]/25 dark:border-teal-500/30 flex items-center gap-2.5 text-xs sm:text-sm text-[#0E2440] dark:text-slate-100">
            <Cloud className="w-4 h-4 text-[#0D8A7E] dark:text-[#4CC3B7] shrink-0" aria-hidden="true" />
            <span>
              <strong>Synced across devices</strong> · Signed in as{' '}
              <span className="font-semibold">{account.email}</span>
            </span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4 min-w-0">
            {account.photoURL ? (
              <img
                src={account.photoURL}
                alt={account.name || 'Account avatar'}
                className="w-14 h-14 rounded-2xl object-cover border border-[#0E2440]/15 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[#0E2440] dark:bg-[#0879D9] text-white font-bold text-lg flex items-center justify-center shrink-0">
                {getInitials(account.name || account.email)}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0E2440] dark:text-white truncate">
                {account.name || 'My Account'}
              </h1>
              <p className="text-xs sm:text-sm text-[#202B38]/70 dark:text-slate-300 mt-0.5 truncate">
                {account.email}
                {account.defaultArea || account.city
                  ? ` · ${[account.defaultArea, account.city].filter(Boolean).join(', ')}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'book' })}
              className="btn-3d-primary px-4 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
            >
              Book a Service
            </button>
            <button
              type="button"
              onClick={() => {
                void onSignOut();
                onNavigate({ name: 'home' });
              }}
              className="btn-3d-surface px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          className="flex flex-wrap gap-2 mb-8 border-b border-[#0E2440]/10 dark:border-slate-800 pb-3"
          role="tablist"
          aria-label="Account sections"
        >
          {[
            { id: 'bookings', label: `My Bookings (${bookings.length})`, icon: Calendar },
            {
              id: 'saved',
              label: `Saved (${savedPros.length + savedServices.length})`,
              icon: Bookmark,
            },
            {
              id: 'search-history',
              label: `History (${searchHistory.length + aiChats.length})`,
              icon: Clock,
            },
            { id: 'profile', label: 'Profile & Addresses', icon: User },
            { id: 'settings', label: 'Account Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setActiveTab(tab.id as DashboardTab)}
                  className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'btn-3d-surface text-[#202B38]/80 dark:text-slate-200 hover:text-[#0E2440] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="account-nav-pill"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className="btn-3d-navy absolute inset-0 rounded-xl"
                    />
                  )}
                  <Icon className="relative z-10 w-4 h-4" aria-hidden="true" />
                  <span className="relative z-10">{tab.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* MY BOOKINGS: Upcoming / Completed / Cancelled */}
          {activeTab === 'bookings' && (
            <div className="space-y-6">
              <div
                className="inline-flex p-1 rounded-xl bg-white dark:bg-[#0F1D32] border border-[#0E2440]/12 dark:border-slate-700 gap-1"
                role="tablist"
                aria-label="Booking status tabs"
              >
                {(
                  [
                    { key: 'upcoming', label: `Upcoming (${upcomingBookings.length})` },
                    { key: 'completed', label: `Completed (${completedBookings.length})` },
                    { key: 'cancelled', label: `Cancelled (${cancelledBookings.length})` },
                  ] as const
                ).map((tab) => {
                  const active = bookingTab === tab.key;
                  return (
                    <motion.button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      whileTap={{ scale: 0.96 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setBookingTab(tab.key)}
                      className={`relative px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'text-white'
                          : 'text-[#202B38]/75 dark:text-slate-300 hover:text-[#0E2440] dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="account-booking-tab-pill"
                          transition={SPRING_SNAPPY}
                          aria-hidden="true"
                          className="btn-3d-primary absolute inset-0 rounded-lg"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={bookingTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_SNAPPY }}
                >
                  {visibleBookings.length === 0 ? (
                    <div className="card-3d rounded-2xl p-10 text-center">
                <Calendar className="w-8 h-8 text-[#0879D9] dark:text-[#5BA8DF] mx-auto mb-3" aria-hidden="true" />
                <p className="text-base font-semibold text-[#0E2440] dark:text-white mb-2">
                  {bookingTab === 'upcoming'
                    ? 'No upcoming bookings yet'
                    : bookingTab === 'completed'
                    ? 'No completed bookings yet'
                    : 'No cancelled bookings yet'}
                </p>
                <p className="text-sm text-[#202B38]/70 dark:text-slate-300 mb-5">
                  {bookingTab === 'upcoming'
                    ? 'Book a trusted Delhi NCR specialist and track your appointment here from any device.'
                    : bookingTab === 'completed'
                    ? 'Once a specialist completes your service, it will appear here with receipt and review options.'
                    : 'Cancelled bookings and their cancellation details will appear here.'}
                </p>
                {bookingTab === 'upcoming' && (
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'services' })}
                    className="btn-3d-navy px-5 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
                  >
                    Explore Services
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {visibleBookings.map((bk) => {
                  const isExpanded = expandedBookingId === bk.id;
                  const isReviewOpen = reviewingBookingId === bk.id;
                  const canCancel =
                    bk.status === 'Pending Confirmation' || bk.status === 'Confirmed';
                  const whatsappHref = buildWhatsAppBookingSummaryUrl(
                    bk,
                    contactConfig.whatsappNumber
                  );
                  return (
                    <article
                      key={bk.id}
                      className="card-3d rounded-2xl overflow-hidden"
                    >
                      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#202B38]/65 dark:text-slate-400">
                            <span className="font-mono font-semibold text-[#0E2440] dark:text-white tabular-nums">
                              {bk.referenceCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`font-semibold ${
                                bk.status === 'Pending Confirmation'
                                  ? 'text-[#E06D22] dark:text-[#F2985A]'
                                  : bk.status === 'Completed'
                                  ? 'text-[#0D8A7E] dark:text-[#4CC3B7]'
                                  : bk.status === 'Cancelled'
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-[#0879D9] dark:text-[#5BA8DF]'
                              }`}
                            >
                              {bk.status}
                            </span>
                          </div>
                          <h2 className="text-lg font-bold text-[#0E2440] dark:text-white">
                            {bk.serviceName} — {bk.serviceOption}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#202B38]/75 dark:text-slate-300">
                            Specialist:{' '}
                            <strong className="text-[#0E2440] dark:text-white">
                              {bk.professionalName}
                            </strong>{' '}
                            · <span className="tabular-nums">{bk.preferredDate}</span> (
                            {bk.preferredTimeSlot})
                          </p>
                          {bk.status === 'Cancelled' && (bk.cancelledAt || bk.cancellationReason) && (
                            <p className="text-xs text-red-700/90 dark:text-red-300 pt-0.5">
                              {bk.cancelledAt
                                ? `Cancelled on ${formatDateTime(bk.cancelledAt)}`
                                : 'Cancelled'}
                              {bk.cancellationReason ? ` · Reason: ${bk.cancellationReason}` : ''}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <div className="text-left md:text-right mr-1">
                            <span className="block text-[11px] text-[#202B38]/55 dark:text-slate-400">
                              Estimate
                            </span>
                            <span className="text-sm font-bold text-[#0E2440] dark:text-white tabular-nums">
                              {bk.priceSummary.requiresAssessment
                                ? 'Assessment'
                                : formatINR(bk.priceSummary.estimatedTotal)}
                            </span>
                          </div>

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => {
                                setCancellingBooking(bk);
                                setCancelReasonPreset(CANCEL_REASON_PRESETS[0]);
                                setCancelReasonNote('');
                                setCancelError('');
                              }}
                              className="px-3.5 py-2 rounded-xl border border-red-300 dark:border-red-700/70 bg-white dark:bg-red-950/30 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/60 cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedBookingId(isExpanded ? null : bk.id)
                            }
                            aria-expanded={isExpanded}
                            className="btn-3d-surface px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{isExpanded ? 'Hide' : 'Details'}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-5 pb-5 pt-4 bg-[#F6FAFD] dark:bg-[#13233B] border-t border-[#0E2440]/8 dark:border-slate-700 space-y-3 text-xs sm:text-sm text-[#202B38] dark:text-slate-200">
                          <p>
                            <strong className="text-[#0E2440] dark:text-white">Requirements:</strong>{' '}
                            {bk.requirements}
                          </p>
                          <p>
                            <strong className="text-[#0E2440] dark:text-white">Location:</strong>{' '}
                            {bk.address}, {bk.area}, {bk.city} – {bk.pinCode}
                          </p>
                          <p>
                            <strong className="text-[#0E2440] dark:text-white">Pricing Notes:</strong>{' '}
                            {bk.priceSummary.additionalChargesNote}
                          </p>
                          {bk.status === 'Cancelled' && (
                            <p className="text-red-700 dark:text-red-300">
                              <strong>Cancellation details:</strong>{' '}
                              {bk.cancellationReason || 'Cancelled by customer'}
                              {bk.cancelledAt ? ` (${formatDateTime(bk.cancelledAt)})` : ''}
                            </p>
                          )}

                          <div className="pt-2 flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => setInvoiceBooking(bk)}
                              className="btn-3d-surface px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#0879D9] dark:text-[#5BA8DF]" aria-hidden="true" />
                              <span>Receipt / Invoice</span>
                            </button>

                            <a
                              href={whatsappHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-3d-teal px-3.5 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5"
                            >
                              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>WhatsApp Summary</span>
                            </a>

                            {bk.status === 'Completed' && !bk.reviewSubmitted && (
                              <button
                                type="button"
                                onClick={() => {
                                  setReviewingBookingId(isReviewOpen ? null : bk.id);
                                  setReviewError('');
                                }}
                                className="btn-3d-amber px-3.5 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Write a Review</span>
                              </button>
                            )}

                            {bk.reviewSubmitted && (
                              <span className="text-xs font-semibold text-[#0D8A7E] dark:text-[#4CC3B7]">
                                Review Submitted
                              </span>
                            )}
                          </div>

                          {isReviewOpen && (
                            <div className="mt-3 p-4 rounded-xl bg-white dark:bg-[#0B1728] border border-[#0E2440]/12 dark:border-slate-700 space-y-3">
                              <h3 className="text-sm font-bold text-[#0E2440] dark:text-white">
                                Rate {bk.professionalName}
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {(['punctuality', 'quality', 'value'] as const).map(
                                  (metric) => (
                                    <div key={metric}>
                                      <label
                                        htmlFor={`rev-${metric}-${bk.id}`}
                                        className="block text-[11px] font-semibold text-[#0E2440] dark:text-slate-200 capitalize mb-1"
                                      >
                                        {metric === 'quality' ? 'Work Quality' : metric} (1–5)
                                      </label>
                                      <select
                                        id={`rev-${metric}-${bk.id}`}
                                        value={reviewForm[metric]}
                                        onChange={(e) =>
                                          setReviewForm((p) => ({
                                            ...p,
                                            [metric]: Number(e.target.value),
                                          }))
                                        }
                                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 text-xs text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
                                      >
                                        {[5, 4, 3, 2, 1].map((n) => (
                                          <option key={n} value={n}>
                                            {n} ★
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  )
                                )}
                              </div>
                              <div>
                                <label
                                  htmlFor={`rev-comment-${bk.id}`}
                                  className="block text-[11px] font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                                >
                                  Your Feedback *
                                </label>
                                <textarea
                                  id={`rev-comment-${bk.id}`}
                                  rows={2}
                                  value={reviewForm.comment}
                                  onChange={(e) =>
                                    setReviewForm((p) => ({ ...p, comment: e.target.value }))
                                  }
                                  placeholder="Share how punctual, transparent, and helpful the specialist was..."
                                  className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs text-[#202B38] dark:text-slate-100"
                                />
                                {reviewError && (
                                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                                    {reviewError}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleReviewSubmit(bk)}
                                  className="btn-3d-navy px-4 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer"
                                >
                                  Publish Review
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setReviewingBookingId(null)}
                                  className="px-3 py-2 rounded-lg text-xs font-medium text-[#202B38]/70 dark:text-slate-300 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
                </motion.div>
              </AnimatePresence>
          </div>
        )}

        {/* SAVED SERVICES & PROFESSIONALS */}
        {activeTab === 'saved' && (
          <div className="space-y-10">
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white">
                  Saved Services ({savedServices.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'services' })}
                  className="text-xs font-semibold text-[#0879D9] dark:text-[#5BA8DF] hover:underline cursor-pointer"
                >
                  Browse services →
                </button>
              </div>
              {savedServices.length === 0 ? (
                <div className="card-3d rounded-2xl p-8 text-center">
                  <p className="text-sm font-semibold text-[#0E2440] dark:text-white mb-1">
                    No saved services yet
                  </p>
                  <p className="text-xs text-[#202B38]/70 dark:text-slate-300">
                    Open any service detail page and tap &quot;Save Service&quot; to keep it synced here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedServices.map((svc) => (
                    <div
                      key={svc.slug}
                      className="card-3d rounded-2xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <p className="text-[11px] font-semibold text-[#0D8A7E] dark:text-[#4CC3B7]">
                          {svc.group}
                        </p>
                        <h3 className="text-base font-bold text-[#0E2440] dark:text-white mt-0.5">
                          {svc.name}
                        </h3>
                        <p className="text-xs text-[#202B38]/70 dark:text-slate-300 mt-1 line-clamp-2">
                          {svc.shortDescription}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#0E2440]/10 dark:border-slate-700/70">
                        <span className="text-sm font-bold text-[#0E2440] dark:text-white tabular-nums">
                          {svc.startingPrice !== null
                            ? formatINR(svc.startingPrice)
                            : 'Custom Quote'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleSaveService(svc.slug)}
                            aria-label={`Remove ${svc.name} from saved services`}
                            className="p-2 rounded-lg border border-[#0E2440]/15 dark:border-slate-700 text-[#0879D9] dark:text-[#5BA8DF] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ name: 'service-detail', slug: svc.slug })
                            }
                            className="btn-3d-primary px-3 py-1.5 rounded-lg text-white text-xs font-semibold cursor-pointer"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white">
                  Saved Professionals ({savedPros.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'professionals' })}
                  className="text-xs font-semibold text-[#0879D9] dark:text-[#5BA8DF] hover:underline cursor-pointer"
                >
                  Browse professionals →
                </button>
              </div>
              {savedPros.length === 0 ? (
                <div className="card-3d rounded-2xl p-8 text-center">
                  <p className="text-sm font-semibold text-[#0E2440] dark:text-white mb-1">
                    No saved professionals yet
                  </p>
                  <p className="text-xs text-[#202B38]/70 dark:text-slate-300">
                    Bookmark specialists while browsing to compare and book them anytime.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedPros.map((pro) => (
                    <ProfessionalCard
                      key={pro.id}
                      pro={pro}
                      isSaved={true}
                      onToggleSave={onToggleSave}
                      onViewProfile={(id) =>
                        onNavigate({ name: 'professional-profile', id })
                      }
                      onBookNow={onBookPro}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* SEARCH & AI CHAT HISTORY */}
        {activeTab === 'search-history' && (
          <div className="space-y-10">
            {/* AI Chat History */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#0E2440] dark:text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#E06D22]" aria-hidden="true" />
                    Kaamify AI Chat History ({aiChats.length})
                  </h2>
                  <p className="text-xs sm:text-sm text-[#202B38]/70 dark:text-slate-300 mt-0.5">
                    Synced across devices (text &amp; match metadata only; photos are never stored).
                  </p>
                </div>
                {aiChats.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void onClearAiChats()}
                    className="btn-3d-surface px-3.5 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear Chat History</span>
                  </button>
                )}
              </div>

              {aiChats.length === 0 ? (
                <div className="card-3d rounded-2xl p-8 text-center">
                  <p className="text-sm font-semibold text-[#0E2440] dark:text-white mb-1">
                    No AI chat history yet
                  </p>
                  <p className="text-xs text-[#202B38]/70 dark:text-slate-300">
                    Open Kaamify AI from the header or corner button to ask for service matches.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {aiChats.map((msg) => (
                    <article
                      key={msg.id}
                      className="card-3d rounded-2xl p-4 flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span
                            className={`font-bold uppercase tracking-wider ${
                              msg.role === 'assistant'
                                ? 'text-[#0D8A7E] dark:text-[#4CC3B7]'
                                : 'text-[#0879D9] dark:text-[#5BA8DF]'
                            }`}
                          >
                            {msg.role === 'assistant' ? 'Kaamify AI' : 'You'}
                          </span>
                          <span className="text-[#202B38]/55 dark:text-slate-400 tabular-nums">
                            {formatDateTime(msg.createdAt)}
                          </span>
                          {msg.pinCode && (
                            <span className="font-mono text-[#202B38]/65 dark:text-slate-400">
                              PIN {msg.pinCode}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#0E2440] dark:text-slate-100 leading-relaxed">
                          {msg.text}
                        </p>
                        {msg.recommendedServiceSlug && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({
                                name: 'service-detail',
                                slug: msg.recommendedServiceSlug!,
                              })
                            }
                            className="text-xs font-semibold text-[#0879D9] dark:text-[#5BA8DF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>View matched service</span>
                            <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteAiChat(msg.id)}
                        aria-label="Delete chat entry"
                        className="btn-3d-surface p-2 rounded-xl text-[#202B38]/60 hover:text-red-600 dark:text-slate-300 dark:hover:text-red-400 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Smart Search History */}
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white">
                  Smart Search History ({searchHistory.length})
                </h2>
                <p className="text-xs sm:text-sm text-[#202B38]/70 dark:text-slate-300 mt-0.5">
                  Recent service &amp; photo match queries saved to your account.
                </p>
              </div>

              {searchHistory.length === 0 ? (
                <div className="card-3d rounded-2xl p-8 text-center">
                  <Search className="w-7 h-7 text-[#0879D9] dark:text-[#5BA8DF] mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[#0E2440] dark:text-white mb-1">
                    No searches saved yet
                  </p>
                  <p className="text-xs text-[#202B38]/70 dark:text-slate-300">
                    Try Smart Match on the Home page to see your saved search history here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {searchHistory.map((entry) => {
                    const matchedSvc = entry.topServiceSlug
                      ? SERVICES.find((s) => s.slug === entry.topServiceSlug)
                      : undefined;
                    const matchedPro = entry.topProfessionalId
                      ? PROFESSIONALS.find((p) => p.id === entry.topProfessionalId)
                      : undefined;
                    const matchedRental = entry.topRentalId
                      ? rentalItems.find((r) => r.id === entry.topRentalId)
                      : undefined;

                    return (
                      <article
                        key={entry.id}
                        className="card-3d rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#0D8A7E] dark:text-[#4CC3B7]">
                              {entry.inputMode === 'image' || entry.inputMode === 'multimodal' ? (
                                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              {entry.inputMode === 'image'
                                ? 'Photo match'
                                : entry.inputMode === 'multimodal'
                                ? 'Text + Photo'
                                : 'Smart search'}
                            </span>
                            <span aria-hidden="true" className="text-[#202B38]/40">·</span>
                            <span className="text-[#202B38]/65 dark:text-slate-400 tabular-nums">
                              {entry.matchCount} matches
                            </span>
                            <span aria-hidden="true" className="text-[#202B38]/40">·</span>
                            <span className="text-[#202B38]/55 dark:text-slate-400 tabular-nums">
                              {formatDateTime(entry.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm sm:text-base font-bold text-[#0E2440] dark:text-white truncate">
                            {entry.queryText}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 pt-0.5">
                            {matchedSvc && (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate({ name: 'service-detail', slug: matchedSvc.slug })
                                }
                                className="text-xs font-semibold text-[#0879D9] dark:text-[#5BA8DF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                              >
                                <span>{matchedSvc.name}</span>
                                <ArrowRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                            )}
                            {matchedPro && (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate({ name: 'professional-profile', id: matchedPro.id })
                                }
                                className="text-xs font-semibold text-[#0D8A7E] dark:text-[#4CC3B7] hover:underline inline-flex items-center gap-1 cursor-pointer"
                              >
                                <span>{matchedPro.name}</span>
                                <ArrowRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                            )}
                            {matchedRental && (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate({ name: 'rental-detail', id: matchedRental.id })
                                }
                                className="text-xs font-semibold text-[#C85A17] dark:text-[#F2985A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                              >
                                <span>{matchedRental.title}</span>
                                <ArrowRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        {onDeleteSearchHistory && (
                          <button
                            type="button"
                            onClick={() => onDeleteSearchHistory(entry.id)}
                            aria-label={`Delete search history entry ${entry.queryText}`}
                            className="btn-3d-surface p-2.5 rounded-xl text-[#202B38]/65 hover:text-red-600 dark:text-slate-300 dark:hover:text-red-400 self-start sm:self-center shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* PROFILE & SAVED DELHI NCR ADDRESSES */}
        {activeTab === 'profile' && (
          <div className="space-y-8 max-w-3xl">
            <div className="card-3d rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white">
                  Profile Information
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="text-xs font-semibold text-[#0879D9] dark:text-[#5BA8DF] hover:underline cursor-pointer"
                >
                  Edit Profile
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B]">
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400 mb-1">
                    Full Name
                  </span>
                  <span className="font-semibold text-[#0E2440] dark:text-white">
                    {account.name || 'Not added yet'}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B]">
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400 mb-1">
                    Email
                  </span>
                  <span className="font-semibold text-[#0E2440] dark:text-white">
                    {account.email}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B]">
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400 mb-1">
                    Mobile
                  </span>
                  <span className="font-semibold text-[#0E2440] dark:text-white tabular-nums">
                    {account.mobile || 'Not added yet'}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B]">
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400 mb-1">
                    Default Delhi NCR Zone
                  </span>
                  <span className="font-semibold text-[#0E2440] dark:text-white">
                    {[account.defaultArea, account.city].filter(Boolean).join(', ') ||
                      'New Delhi'}
                  </span>
                </div>
              </div>
            </div>

            <div className="card-3d rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#0E2440] dark:text-white">
                    Saved Delhi NCR Addresses ({savedAddresses.length})
                  </h2>
                  <p className="text-xs text-[#202B38]/70 dark:text-slate-300 mt-0.5">
                    Quick-fill these addresses during checkout from any device.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAddressError('');
                    setAddressFormOpen((v) => !v);
                  }}
                  className="btn-3d-primary px-3.5 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {addressFormOpen ? (
                    <>
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Close</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Address</span>
                    </>
                  )}
                </button>
              </div>

              {addressFormOpen && (
                <form
                  onSubmit={(e) => void handleSaveAddressSubmit(e)}
                  className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/12 dark:border-slate-700 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="addr-label" className="block text-[11px] font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                        Label
                      </label>
                      <select
                        id="addr-label"
                        value={addressForm.label}
                        onChange={(e) =>
                          setAddressForm((p) => ({ ...p, label: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs text-[#202B38] dark:text-slate-100"
                      >
                        <option value="Home">Home</option>
                        <option value="Office">Office</option>
                        <option value="Parents">Parents</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="addr-pin" className="block text-[11px] font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                        PIN Code *
                      </label>
                      <input
                        id="addr-pin"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={addressForm.pinCode}
                        onChange={(e) => handleAddressPinChange(e.target.value)}
                        placeholder="e.g., 110024"
                        className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs font-mono text-[#202B38] dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label htmlFor="addr-city" className="block text-[11px] font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                        City *
                      </label>
                      <select
                        id="addr-city"
                        value={addressForm.city}
                        onChange={(e) =>
                          setAddressForm((p) => ({ ...p, city: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs text-[#202B38] dark:text-slate-100"
                      >
                        <option value="New Delhi">New Delhi</option>
                        <option value="Gurugram">Gurugram</option>
                        <option value="Noida">Noida</option>
                        <option value="Greater Noida">Greater Noida</option>
                        <option value="Faridabad">Faridabad</option>
                        <option value="Ghaziabad">Ghaziabad</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="addr-area" className="block text-[11px] font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                        Area / Locality *
                      </label>
                      <input
                        id="addr-area"
                        type="text"
                        value={addressForm.area}
                        onChange={(e) =>
                          setAddressForm((p) => ({ ...p, area: e.target.value }))
                        }
                        placeholder="e.g., Defence Colony"
                        className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs text-[#202B38] dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label htmlFor="addr-street" className="block text-[11px] font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                        Flat / House / Building *
                      </label>
                      <input
                        id="addr-street"
                        type="text"
                        value={addressForm.address}
                        onChange={(e) =>
                          setAddressForm((p) => ({ ...p, address: e.target.value }))
                        }
                        placeholder="e.g., Flat 402, Tower B"
                        className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs text-[#202B38] dark:text-slate-100"
                      />
                    </div>
                  </div>
                  {addressError && (
                    <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                      {addressError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={addressSaving}
                    className="btn-3d-navy px-4 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {addressSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                    <span>{addressSaving ? 'Saving...' : 'Save Address'}</span>
                  </button>
                </form>
              )}

              {savedAddresses.length === 0 ? (
                <p className="text-sm text-[#202B38]/65 dark:text-slate-400">
                  No saved addresses yet. Add your home or office address for faster bookings.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {savedAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <MapPin className="w-4 h-4 text-[#0D8A7E] shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0E2440] dark:text-white">
                            {addr.label}
                          </p>
                          <p className="text-sm text-[#202B38]/85 dark:text-slate-200 mt-0.5">
                            {addr.address}, {addr.area}, {addr.city} –{' '}
                            <span className="font-mono">{addr.pinCode}</span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteAddress(addr.id)}
                        aria-label={`Delete ${addr.label} address`}
                        className="p-2 rounded-lg text-[#202B38]/60 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ACCOUNT SETTINGS */}
        {activeTab === 'settings' && (
          <form
            onSubmit={(e) => void handleSaveSettings(e)}
            className="card-3d rounded-2xl p-6 sm:p-8 max-w-2xl space-y-5"
          >
            <h2 className="text-xl font-bold text-[#0E2440] dark:text-white">
              Account Settings
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="acc-name" className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                  Full Name
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={settingsForm.name}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="acc-email" className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                  Account Email
                </label>
                <input
                  id="acc-email"
                  type="email"
                  disabled
                  value={account.email}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/12 dark:border-slate-700 bg-[#F0F5FA] dark:bg-[#0B1728] text-sm text-[#202B38]/70 dark:text-slate-400 cursor-not-allowed"
                />
              </div>
              <div>
                <label htmlFor="acc-mobile" className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                  Mobile Number
                </label>
                <input
                  id="acc-mobile"
                  type="tel"
                  value={settingsForm.mobile}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({ ...prev, mobile: e.target.value }))
                  }
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="acc-city" className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                  Default City
                </label>
                <select
                  id="acc-city"
                  value={settingsForm.city}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({ ...prev, city: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
                >
                  <option value="New Delhi">New Delhi</option>
                  <option value="Gurugram">Gurugram</option>
                  <option value="Noida">Noida</option>
                  <option value="Greater Noida">Greater Noida</option>
                  <option value="Faridabad">Faridabad</option>
                  <option value="Ghaziabad">Ghaziabad</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="acc-area" className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                  Default Locality / Area
                </label>
                <input
                  id="acc-area"
                  type="text"
                  value={settingsForm.defaultArea}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      defaultArea: e.target.value,
                    }))
                  }
                  placeholder="e.g., Defence Colony, DLF Phase 4, Sector 62"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
                />
              </div>
            </div>

            {settingsError && (
              <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                {settingsError}
              </p>
            )}

            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={settingsSaving}
                className="btn-3d-navy px-5 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {settingsSaving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{settingsSaving ? 'Saving...' : 'Save Changes'}</span>
              </button>
              {settingsSaved && (
                <span className="text-xs font-semibold text-[#0D8A7E] dark:text-[#4CC3B7]">
                  Saved to your Kaamify cloud profile.
                </span>
              )}
            </div>
          </form>
        )}

        {(activeTab === 'rentals-customer' ||
          activeTab === 'rentals-owner' ||
          activeTab === 'rentals-admin') && (
          <CommunityRentalsDashboard
            mode={
              activeTab === 'rentals-owner'
                ? 'owner'
                : activeTab === 'rentals-admin'
                ? 'admin'
                : 'customer'
            }
            account={account}
            residentProfile={residentProfile}
            allResidentApplications={
              residentProfile.verificationStatus === 'Pending Admin Approval'
                ? [residentProfile]
                : []
            }
            items={rentalItems}
            bookings={rentalBookings}
            savedRentalIds={savedRentalIds}
            reviews={rentalReviews}
            reports={rentalReports}
            disputes={rentalDisputes}
            isAdminUser={isAdminUser}
            onNavigate={onNavigate}
            onSaveRentalItem={onSaveRentalItem}
            onDeleteRentalItem={onDeleteRentalItem}
            onToggleSaveRental={onToggleSaveRental}
            onUpdateRentalBooking={onUpdateRentalBooking}
            onSubmitRentalReview={onSubmitRentalReview}
            onCreateRentalDispute={onCreateRentalDispute}
            onResolveDispute={onResolveDispute}
            onUpdateReportStatus={onUpdateReportStatus}
            onAdminUpdateResidentStatus={onAdminUpdateResidentStatus}
          />
        )}
      </div>

      {/* Cancellation Confirmation Modal */}
      <AnimatePresence>
        {cancellingBooking && (
          <motion.div
            key="cancel-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT_SNAPPY }}
            onClick={() => setCancellingBooking(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-booking-title"
          >
            <motion.div
              key="cancel-dialog"
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={SPRING_MODAL}
              onClick={(e) => e.stopPropagation()}
              className="card-3d no-css-lift rounded-2xl w-full max-w-md p-6 space-y-4"
            >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="cancel-booking-title"
                  className="text-lg font-bold text-[#0E2440] dark:text-white"
                >
                  Cancel Booking?
                </h2>
                <p className="text-xs text-[#202B38]/70 dark:text-slate-300 mt-0.5">
                  {cancellingBooking.serviceName} ({cancellingBooking.referenceCode}) ·{' '}
                  {cancellingBooking.preferredDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancellingBooking(null)}
                aria-label="Close cancel modal"
                className="p-1 rounded-lg text-[#202B38]/60 hover:text-[#0E2440] dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label
                htmlFor="cancel-reason-select"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                Reason for cancellation
              </label>
              <select
                id="cancel-reason-select"
                value={cancelReasonPreset}
                onChange={(e) => setCancelReasonPreset(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
              >
                {CANCEL_REASON_PRESETS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="cancel-reason-note"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                Additional note (optional)
              </label>
              <textarea
                id="cancel-reason-note"
                rows={2}
                maxLength={240}
                value={cancelReasonNote}
                onChange={(e) => setCancelReasonNote(e.target.value)}
                placeholder="Any detail you would like recorded..."
                className="w-full px-3 py-2 rounded-xl border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs text-[#202B38] dark:text-slate-100"
              />
            </div>

            {cancelError && (
              <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                {cancelError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setCancellingBooking(null)}
                disabled={cancelSubmitting}
                className="btn-3d-surface px-4 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelSubmitting}
                onClick={() => void handleConfirmCancel()}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {cancelSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                <span>{cancelSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}</span>
              </button>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <InvoiceModal
        booking={invoiceBooking}
        contactConfig={contactConfig}
        onClose={() => setInvoiceBooking(null)}
      />
    </div>
  );
};
