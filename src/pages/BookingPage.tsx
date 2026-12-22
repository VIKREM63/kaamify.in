import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  Info,
  Loader2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { PROFESSIONALS } from '../data/professionals';
import { SERVICES } from '../data/services';
import {
  BookingFormData,
  BookingRecord,
  BusinessContactConfig,
  CustomerAccount,
  PageRoute,
  PendingBookingDraft,
  SavedAddress,
  SlotLockRecord,
} from '../types/marketplace';
import {
  estimateZoneDistanceKm,
  lookupDelhiNcrPinCode,
} from '../utils/delhiNcrLocations';
import {
  buildWhatsAppBookingSummaryUrl,
  calculateBookingPriceSummary,
  formatINR,
  generateBookingReference,
  isSlotAlreadyReserved,
  validateBookingStep,
} from '../utils/marketplaceLogic';
import { ProAvatar } from '../components/SafeImage';
import { InvoiceModal } from '../components/InvoiceModal';
import {
  CelebrationBurst,
  EASE_OUT_SNAPPY,
  SPRING_MODAL,
} from '../components/MotionPrimitives';

interface BookingPageProps {
  initialServiceSlug?: string;
  initialServiceOption?: string;
  initialProfessionalId?: string;
  initialRequirements?: string;
  initialEstimatedTotal?: number | null;
  initialRequiresAssessment?: boolean;
  initialAdditionalChargesNote?: string;
  initialChefQuoteMode?: boolean;
  initialArea?: string;
  initialCity?: string;
  initialPinCode?: string;
  pendingDraft?: PendingBookingDraft | null;
  onConsumeDraft?: () => void;
  savedAddresses?: SavedAddress[];
  account: CustomerAccount;
  existingBookings: BookingRecord[];
  slotLocks: SlotLockRecord[];
  contactConfig: BusinessContactConfig;
  onSubmitBooking: (record: BookingRecord) => Promise<void> | void;
  onRequireAuthForBooking?: (
    draft: PendingBookingDraft,
    mode?: 'login' | 'signup'
  ) => void;
  onResendVerification?: () => Promise<void>;
  onCheckVerification?: () => Promise<boolean>;
  onNavigate: (route: PageRoute) => void;
}

const STEP_LABELS = [
  '1. Service',
  '2. Requirements',
  '3. Location',
  '4. Date & Time',
  '5. Price Details',
  '6. Your Details',
  '7. Review',
  '8. Confirm',
];

export const BookingPage: React.FC<BookingPageProps> = ({
  initialServiceSlug,
  initialServiceOption,
  initialProfessionalId,
  initialRequirements,
  initialEstimatedTotal,
  initialRequiresAssessment,
  initialAdditionalChargesNote,
  initialChefQuoteMode,
  initialArea,
  initialCity,
  initialPinCode,
  pendingDraft,
  onConsumeDraft,
  savedAddresses = [],
  account,
  existingBookings,
  slotLocks,
  contactConfig,
  onSubmitBooking,
  onRequireAuthForBooking,
  onResendVerification,
  onCheckVerification,
  onNavigate,
}) => {
  const defaultPro =
    PROFESSIONALS.find(
      (p) => p.id === (pendingDraft?.form.professionalId ?? initialProfessionalId)
    ) ??
    PROFESSIONALS.find(
      (p) => p.serviceSlug === (pendingDraft?.form.serviceSlug ?? initialServiceSlug)
    ) ??
    PROFESSIONALS[0];

  const defaultService =
    SERVICES.find(
      (s) =>
        s.slug ===
        (pendingDraft?.form.serviceSlug ?? initialServiceSlug ?? defaultPro.serviceSlug)
    ) ?? SERVICES[0];

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split('T')[0];

  const [step, setStep] = useState<number>(() => pendingDraft?.step ?? 1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState('');
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<BookingRecord | null>(
    null
  );
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [aiRefining, setAiRefining] = useState(false);
  const [aiRefineError, setAiRefineError] = useState('');
  const [chefOverrideActive, setChefOverrideActive] = useState<boolean>(
    () =>
      pendingDraft?.chefOverrideActive ??
      (initialServiceSlug === 'chef' &&
        (initialEstimatedTotal !== undefined ||
          initialRequiresAssessment !== undefined ||
          initialChefQuoteMode !== undefined))
  );

  const [form, setForm] = useState<BookingFormData>(() => {
    if (pendingDraft?.form) {
      return {
        ...pendingDraft.form,
        customerName:
          pendingDraft.form.customerName ||
          (account.isSignedIn ? account.name : ''),
        customerMobile:
          pendingDraft.form.customerMobile ||
          (account.isSignedIn ? account.mobile : ''),
        customerEmail:
          pendingDraft.form.customerEmail ||
          (account.isSignedIn ? account.email : ''),
      };
    }
    return {
      serviceSlug: defaultService.slug,
      serviceOption: initialServiceOption ?? defaultService.options[0],
      professionalId: defaultPro.id,
      requirements: initialRequirements ?? '',
      attachmentName: '',
      attachmentPreviewUrl: '',
      address: '',
      area: initialArea ?? (account.isSignedIn ? account.defaultArea : ''),
      city: initialCity ?? (account.isSignedIn ? account.city : 'New Delhi'),
      pinCode: initialPinCode ?? '',
      preferredDate: defaultDateStr,
      preferredTimeSlot: '',
      durationUnits: 2,
      customerName: account.isSignedIn ? account.name : '',
      customerMobile: account.isSignedIn ? account.mobile : '',
      customerEmail: account.isSignedIn ? account.email : '',
      paymentMode: 'pay-after-confirmation',
    };
  });

  const effectiveEstimatedTotal =
    pendingDraft?.initialEstimatedTotal !== undefined
      ? pendingDraft.initialEstimatedTotal
      : initialEstimatedTotal;
  const effectiveRequiresAssessment =
    pendingDraft?.initialRequiresAssessment !== undefined
      ? pendingDraft.initialRequiresAssessment
      : initialRequiresAssessment;
  const effectiveAdditionalChargesNote =
    pendingDraft?.initialAdditionalChargesNote ?? initialAdditionalChargesNote;
  const effectiveChefQuoteMode =
    pendingDraft?.initialChefQuoteMode !== undefined
      ? pendingDraft.initialChefQuoteMode
      : initialChefQuoteMode;

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.slug === form.serviceSlug) ?? SERVICES[0],
    [form.serviceSlug]
  );

  const matchingPros = useMemo(
    () => PROFESSIONALS.filter((p) => p.serviceSlug === selectedService.slug),
    [selectedService.slug]
  );

  const selectedPro = useMemo(
    () =>
      PROFESSIONALS.find((p) => p.id === form.professionalId) ??
      matchingPros[0] ??
      PROFESSIONALS[0],
    [form.professionalId, matchingPros]
  );

  const pinLookup = useMemo(
    () => lookupDelhiNcrPinCode(form.pinCode),
    [form.pinCode]
  );

  const estimatedDistance = useMemo(
    () => estimateZoneDistanceKm(pinLookup, selectedPro.cityZone),
    [pinLookup, selectedPro.cityZone]
  );

  const priceSummary = useMemo(() => {
    const base = calculateBookingPriceSummary(
      selectedService,
      selectedPro,
      form.serviceOption,
      form.durationUnits
    );
    if (!chefOverrideActive || selectedService.slug !== 'chef') {
      return base;
    }
    const requiresAssessment = Boolean(effectiveRequiresAssessment);
    const defaultBaseRate = defaultPro.startingPrice ?? selectedService.startingPrice ?? 999;
    const selectedBaseRate = selectedPro.startingPrice ?? selectedService.startingPrice ?? 999;
    const rateDelta = selectedBaseRate - defaultBaseRate;
    const estimatedTotal = requiresAssessment
      ? null
      : effectiveEstimatedTotal !== null && effectiveEstimatedTotal !== undefined
      ? Math.max(0, effectiveEstimatedTotal + rateDelta)
      : base.estimatedTotal;
    return {
      ...base,
      requiresAssessment,
      estimatedTotal,
      pricingMethodLabel: requiresAssessment
        ? 'Custom Quote (25–50+ Guests)'
        : 'Configured Chef Session',
      additionalChargesNote:
        effectiveAdditionalChargesNote || base.additionalChargesNote,
    };
  }, [
    selectedService,
    selectedPro,
    form.serviceOption,
    form.durationUnits,
    chefOverrideActive,
    effectiveRequiresAssessment,
    effectiveEstimatedTotal,
    effectiveAdditionalChargesNote,
    defaultPro.startingPrice,
  ]);

  const isChefQuoteMode =
    chefOverrideActive &&
    selectedService.slug === 'chef' &&
    Boolean(effectiveChefQuoteMode || effectiveRequiresAssessment);

  const isUnverifiedEmailAccount =
    account.isSignedIn &&
    account.authMode === 'firebase-email' &&
    account.emailVerified === false;

  const buildCurrentDraft = (): PendingBookingDraft => ({
    form,
    step: 8,
    chefOverrideActive,
    initialEstimatedTotal: effectiveEstimatedTotal,
    initialRequiresAssessment: effectiveRequiresAssessment,
    initialAdditionalChargesNote: effectiveAdditionalChargesNote,
    initialChefQuoteMode: effectiveChefQuoteMode,
  });

  const handleServiceChange = (newSlug: string) => {
    const svc = SERVICES.find((s) => s.slug === newSlug) ?? SERVICES[0];
    const firstPro =
      PROFESSIONALS.find((p) => p.serviceSlug === svc.slug) ?? PROFESSIONALS[0];
    if (newSlug !== 'chef') {
      setChefOverrideActive(false);
    }
    setForm((prev) => ({
      ...prev,
      serviceSlug: svc.slug,
      serviceOption: svc.options[0],
      professionalId: firstPro.id,
      preferredTimeSlot: '',
    }));
    setErrors({});
  };

  const handlePinChange = (rawPin: string) => {
    const cleaned = rawPin.replace(/[^0-9]/g, '').slice(0, 6);
    const info = lookupDelhiNcrPinCode(cleaned);
    setForm((prev) => ({
      ...prev,
      pinCode: cleaned,
      city: info ? info.city : prev.city,
      area: info && !prev.area.trim() ? info.localities[0] : prev.area,
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        attachmentName: file.name,
        attachmentPreviewUrl:
          typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAiRefine = async () => {
    if (form.requirements.trim().length < 4) {
      setAiRefineError('Type a brief note first (e.g., "dinner party for 8 veg guests").');
      return;
    }
    setAiRefining(true);
    setAiRefineError('');
    try {
      const res = await fetch('/api/ai/refine-requirements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceName: selectedService.name,
          serviceOption: form.serviceOption,
          draftNotes: form.requirements,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiRefineError(data.error || 'Could not polish requirements right now.');
        return;
      }
      if (data.refinedRequirements) {
        setForm((prev) => ({ ...prev, requirements: data.refinedRequirements }));
      }
    } catch {
      setAiRefineError('Network error while connecting to Kaamify AI.');
    } finally {
      setAiRefining(false);
    }
  };

  const handleNext = () => {
    const validation = validateBookingStep(
      step,
      form,
      selectedPro,
      existingBookings,
      slotLocks
    );
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setStep((s) => Math.min(8, s + 1));
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handleFinalSubmit = async () => {
    if (!account.isSignedIn) {
      onRequireAuthForBooking?.(buildCurrentDraft());
      return;
    }
    if (isUnverifiedEmailAccount) {
      setSubmitError('Please verify your email address above before confirming your booking.');
      return;
    }
    setSubmitError('');
    setSubmittingBooking(true);
    const record: BookingRecord = {
      ...form,
      id: `bk-${Date.now()}`,
      referenceCode: generateBookingReference(),
      serviceName: selectedService.name,
      professionalName: selectedPro.name,
      status: 'Pending Confirmation',
      createdAt: new Date().toISOString(),
      priceSummary,
    };
    try {
      await onSubmitBooking(record);
      onConsumeDraft?.();
      setSubmittedBooking(record);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not save your booking right now. Please try again.'
      );
    } finally {
      setSubmittingBooking(false);
    }
  };

  if (submittedBooking) {
    const whatsappHref = buildWhatsAppBookingSummaryUrl(
      submittedBooking,
      contactConfig.whatsappNumber
    );
    return (
      <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-12 transition-colors">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={SPRING_MODAL}
            className="card-3d no-css-lift rounded-2xl p-6 sm:p-10"
          >
            <CelebrationBurst />

            <p className="text-xs font-semibold tracking-wider text-[#0D8A7E] dark:text-[#5BA8DF] mb-1">
              {isChefQuoteMode ? 'QUOTE REQUEST SUBMITTED' : 'BOOKING REQUEST SUBMITTED'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0E2440] dark:text-white mb-3">
              {isChefQuoteMode ? 'Custom Quote Request Pending' : 'Request Pending Confirmation'}
            </h1>
            <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed mb-6">
              Your booking request and slot reservation lock have been securely saved to your Kaamify cloud account and will stay synced across all your devices. A booking is confirmed only after the specialist accepts the schedule and final scope.
            </p>

            <div className="rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 p-5 space-y-3 text-sm mb-8">
              <div className="flex justify-between gap-4">
                <span className="text-[#202B38]/65 dark:text-slate-400">Booking Reference</span>
                <span className="font-mono font-semibold text-[#0E2440] dark:text-white tabular-nums">
                  {submittedBooking.referenceCode}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#202B38]/65 dark:text-slate-400">Selected Service</span>
                <span className="font-semibold text-[#0E2440] dark:text-white text-right">
                  {submittedBooking.serviceName} ({submittedBooking.serviceOption})
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#202B38]/65 dark:text-slate-400">Professional</span>
                <span className="font-semibold text-[#0E2440] dark:text-white">
                  {submittedBooking.professionalName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#202B38]/65 dark:text-slate-400">Preferred Date &amp; Slot</span>
                <span className="font-semibold text-[#0E2440] dark:text-white tabular-nums text-right">
                  {submittedBooking.preferredDate} · {submittedBooking.preferredTimeSlot}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#202B38]/65 dark:text-slate-400">Location</span>
                <span className="font-medium text-[#202B38] dark:text-slate-200 text-right">
                  {submittedBooking.area}, {submittedBooking.city} – {submittedBooking.pinCode}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#202B38]/65 dark:text-slate-400">Price Estimate</span>
                <span className="font-bold text-[#0E76BD] dark:text-[#5BA8DF] tabular-nums text-right">
                  {submittedBooking.priceSummary.requiresAssessment
                    ? isChefQuoteMode
                      ? 'Custom Quote'
                      : 'Pending Professional Assessment'
                    : formatINR(submittedBooking.priceSummary.estimatedTotal)}
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-[#0E2440]/10 dark:border-slate-700">
                <span className="text-[#202B38]/65 dark:text-slate-400">Booking Status</span>
                <span className="font-semibold text-[#E06D22] dark:text-[#F2985A]">
                  {submittedBooking.status}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'account', tab: 'bookings' })}
                className="btn-3d-navy px-5 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
              >
                View in My Bookings
              </button>
              <button
                type="button"
                onClick={() => setInvoiceOpen(true)}
                className="btn-3d-surface px-4 py-2.5 rounded-xl text-[#0E2440] dark:text-slate-100 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF]" aria-hidden="true" />
                <span>View Receipt Summary</span>
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d-teal px-4 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Share via WhatsApp</span>
              </a>
            </div>
          </motion.div>
        </div>

        <InvoiceModal
          booking={invoiceOpen ? submittedBooking : null}
          contactConfig={contactConfig}
          onClose={() => setInvoiceOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-8 lg:py-12 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'professionals' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E76BD] dark:text-[#5BA8DF] hover:text-[#0E2440] dark:hover:text-white mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Professionals</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0E2440] dark:text-white">
            {isChefQuoteMode ? 'Request a Quote' : 'Request a Service Booking'}
          </h1>
          <p className="text-sm text-[#202B38]/75 dark:text-slate-300 mt-1">
            Step {step} of 8 — {STEP_LABELS[step - 1]}
          </p>
        </div>

        {/* Step Indicator */}
        <nav aria-label="Booking progress" className="mb-8 overflow-x-auto pb-2">
          <ol className="flex items-center gap-2 min-w-max">
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1;
              const isCurrent = stepNum === step;
              const isDone = stepNum < step;
              return (
                <li
                  key={label}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    isCurrent
                      ? 'bg-[#0E2440] dark:bg-[#0E76BD] text-white'
                      : isDone
                      ? 'bg-[#0D8A7E]/15 text-[#0D8A7E] dark:text-[#5BA8DF]'
                      : 'bg-white dark:bg-[#0F1D32] border border-[#0E2440]/10 dark:border-slate-700 text-[#202B38]/55 dark:text-slate-400'
                  }`}
                >
                  {label}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Active Step Card */}
        <div className="card-3d no-css-lift rounded-2xl p-6 sm:p-8 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={`booking-step-${step}`}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2, ease: EASE_OUT_SNAPPY }}
            >
          {/* STEP 1 — SERVICE DETAILS */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-1">
                  Step 1 — Service Details
                </h2>
                <p className="text-sm text-[#202B38]/70 dark:text-slate-300">
                  Confirm the service category, specific option, and preferred professional.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="bk-service"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                  >
                    Service Category
                  </label>
                  <select
                    id="bk-service"
                    value={form.serviceSlug}
                    onChange={(e) => handleServiceChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 text-sm text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
                  >
                    {SERVICES.map((svc) => (
                      <option key={svc.id} value={svc.slug}>
                        {svc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bk-option"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                  >
                    Service Option
                  </label>
                  <select
                    id="bk-option"
                    value={form.serviceOption}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, serviceOption: e.target.value }))
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 text-sm text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
                  >
                    {selectedService.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="bk-pro"
                  className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-2"
                >
                  Choose Professional ({matchingPros.length} Demo Profiles Available)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matchingPros.map((pro) => {
                    const selected = pro.id === selectedPro.id;
                    return (
                      <button
                        key={pro.id}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            professionalId: pro.id,
                            preferredTimeSlot: '',
                          }))
                        }
                        className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#0E76BD] dark:border-[#5BA8DF] bg-[#F6FAFD] dark:bg-[#13233B] ring-1 ring-[#0E76BD]/30 dark:ring-[#5BA8DF]/30'
                            : 'border-[#0E2440]/12 dark:border-slate-700 bg-white dark:bg-[#0B1728] hover:bg-[#F6FAFD] dark:hover:bg-[#13233B]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#0E2440]/10 dark:border-slate-700">
                            <ProAvatar pro={pro} className="w-full h-full" size="sm" />
                          </div>
                          <div className="min-w-0">
                            <span className="block text-sm font-bold text-[#0E2440] dark:text-white truncate">
                              {pro.name}
                            </span>
                            <span className="block text-xs text-[#202B38]/70 dark:text-slate-300 truncate">
                              {pro.cityZone} · {pro.experienceYears} yrs · ★{' '}
                              {pro.rating.toFixed(1)}
                            </span>
                            {pro.biodata && (
                              <span className="block text-[11px] text-[#0D8A7E] dark:text-[#5BA8DF] truncate">
                                {pro.biodata.hometown}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#0E2440] dark:text-white tabular-nums shrink-0">
                          {formatINR(pro.startingPrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 — REQUIREMENTS */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-1">
                  Step 2 — Requirements
                </h2>
                <p className="text-sm text-[#202B38]/70 dark:text-slate-300">
                  Describe what you need so {selectedPro.name} can prepare accurately.
                </p>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="bk-req"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200"
                  >
                    Service Requirements *
                  </label>
                  <button
                    type="button"
                    onClick={handleAiRefine}
                    disabled={aiRefining}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-[#E06D22]/35 dark:border-amber-500/40 text-[11px] font-semibold text-[#0E2440] dark:text-amber-200 cursor-pointer disabled:opacity-60"
                  >
                    {aiRefining ? (
                      <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="w-3 h-3 text-[#E06D22] dark:text-[#F2985A]" aria-hidden="true" />
                    )}
                    <span>{aiRefining ? 'Polishing...' : 'Polish Brief with AI'}</span>
                  </button>
                </div>
                {chefOverrideActive && selectedService.slug === 'chef' && (
                  <p className="text-xs font-medium text-[#0B9B9A] dark:text-[#4CC3B7] mb-2">
                    Chef brief pre-filled — review or add extra notes below.
                  </p>
                )}
                <textarea
                  id="bk-req"
                  rows={6}
                  value={form.requirements}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, requirements: e.target.value }))
                  }
                  placeholder="Describe your task, number of people/rooms/devices, parking or society gate notes, or specific preferences..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#0E76BD] dark:focus:border-[#5BA8DF]"
                />
                {aiRefineError && (
                  <p className="text-xs text-[#E06D22] dark:text-[#F2985A] mt-1">{aiRefineError}</p>
                )}
                {errors.requirements && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                    {errors.requirements}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bk-file"
                  className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                >
                  Optional Reference Image Upload
                </label>
                <label
                  htmlFor="bk-file"
                  className="flex flex-col items-center justify-center p-5 rounded-xl border border-dashed border-[#0E2440]/25 dark:border-slate-600 bg-[#F6FAFD] dark:bg-[#13233B] hover:border-[#0E76BD] dark:hover:border-[#5BA8DF] cursor-pointer text-center"
                >
                  <Upload className="w-5 h-5 text-[#0E76BD] dark:text-[#5BA8DF] mb-2" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#0E2440] dark:text-slate-200">
                    {form.attachmentName
                      ? `Attached: ${form.attachmentName}`
                      : 'Click to upload a photo (optional — e.g., room, garden, or device setup)'}
                  </span>
                  <input
                    id="bk-file"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
                {form.attachmentPreviewUrl && (
                  <img
                    src={form.attachmentPreviewUrl}
                    alt="Uploaded requirement preview"
                    className="mt-3 h-28 rounded-lg object-cover border border-[#0E2440]/10 dark:border-slate-700"
                  />
                )}
              </div>
            </div>
          )}

          {/* STEP 3 — LOCATION + REAL DELHI NCR PIN CODE LOOKUP */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-1">
                  Step 3 — Location
                </h2>
                <p className="text-sm text-[#202B38]/70 dark:text-slate-300">
                  Enter your 6-digit Delhi NCR PIN code to auto-detect city, locality suggestions, and specialist distance.
                </p>
              </div>

              {account.isSignedIn && savedAddresses.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200">
                    Quick-fill from saved addresses
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            address: addr.address,
                            area: addr.area,
                            city: addr.city,
                            pinCode: addr.pinCode,
                          }))
                        }
                        className="btn-3d-chip px-3 py-1.5 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MapPin className="w-3 h-3 text-[#0D8A7E]" aria-hidden="true" />
                        <span>{addr.label}</span>
                        <span className="text-[10px] font-normal text-[#202B38]/60 dark:text-slate-400">
                          ({addr.area} · {addr.pinCode})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="bk-pin"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                  >
                    PIN Code *
                  </label>
                  <input
                    id="bk-pin"
                    type="text"
                    maxLength={6}
                    inputMode="numeric"
                    value={form.pinCode}
                    onChange={(e) => handlePinChange(e.target.value)}
                    placeholder="e.g., 122002"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 dark:placeholder:text-slate-400 font-mono tabular-nums"
                  />
                  {errors.pinCode && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                      {errors.pinCode}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="bk-city"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                  >
                    City *
                  </label>
                  <select
                    id="bk-city"
                    value={form.city}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, city: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 text-sm text-[#202B38] dark:text-slate-100 bg-white dark:bg-[#13233B]"
                  >
                    <option value="New Delhi">New Delhi</option>
                    <option value="Gurugram">Gurugram</option>
                    <option value="Noida">Noida</option>
                    <option value="Greater Noida">Greater Noida</option>
                    <option value="Faridabad">Faridabad</option>
                    <option value="Ghaziabad">Ghaziabad</option>
                  </select>
                  {errors.city && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="bk-area"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                  >
                    Area / Locality *
                  </label>
                  <input
                    id="bk-area"
                    type="text"
                    value={form.area}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, area: e.target.value }))
                    }
                    placeholder="e.g., Defence Colony"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 dark:placeholder:text-slate-400"
                  />
                  {errors.area && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                      {errors.area}
                    </p>
                  )}
                </div>
              </div>

              {pinLookup && (
                <div className="p-3.5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E76BD]/25 dark:border-[#5BA8DF]/30 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0E2440] dark:text-white">
                      <MapPin className="w-3.5 h-3.5 text-[#0E76BD] dark:text-[#5BA8DF]" aria-hidden="true" />
                      Detected Zone: {pinLookup.zone}, {pinLookup.city}
                    </span>
                    {estimatedDistance !== null && (
                      <span className="font-semibold text-[#0D8A7E] dark:text-[#5BA8DF] tabular-nums">
                        ~{estimatedDistance} km from {selectedPro.name} ({selectedPro.cityZone})
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#202B38]/65 dark:text-slate-400 mr-1">Suggested localities:</span>
                    {pinLookup.localities.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, area: loc }))}
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                          form.area === loc
                            ? 'bg-[#0E76BD] border-[#0E76BD] text-white'
                            : 'bg-white dark:bg-[#0B1728] border-[#0E2440]/15 dark:border-slate-700 text-[#0E2440] dark:text-slate-200 hover:border-[#0E76BD] dark:hover:border-[#5BA8DF]'
                        }`}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="bk-address"
                  className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                >
                  Full Address (House / Flat / Building) *
                </label>
                <input
                  id="bk-address"
                  type="text"
                  value={form.address}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  placeholder="e.g., Flat 402, Tower B, Maple Residency"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 dark:placeholder:text-slate-400"
                />
                {errors.address && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                    {errors.address}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 4 — DATE AND TIME WITH SLOT CONFLICT LOCK */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-1">
                  Step 4 — Date and Time
                </h2>
                <p className="text-sm text-[#202B38]/70 dark:text-slate-300">
                  Choose a preferred date and an open time slot for {selectedPro.name}. Reserved or unavailable slots cannot be selected.
                </p>
              </div>

              <div className="max-w-xs">
                <label
                  htmlFor="bk-date"
                  className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                >
                  Preferred Date *
                </label>
                <input
                  id="bk-date"
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      preferredDate: e.target.value,
                      preferredTimeSlot: '',
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 tabular-nums"
                />
                {errors.preferredDate && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                    {errors.preferredDate}
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <span className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200">
                  Available Time Slots *
                </span>
                {selectedPro.schedule.map((block) => (
                  <div key={block.day}>
                    <p className="text-xs font-medium text-[#202B38]/65 dark:text-slate-400 mb-2">
                      {block.day}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {block.slots.map((slot) => {
                        const alreadyReserved = isSlotAlreadyReserved(
                          selectedPro.id,
                          form.preferredDate,
                          slot.time,
                          existingBookings,
                          slotLocks
                        );
                        const disabled = !slot.available || alreadyReserved;
                        const isSelected = form.preferredTimeSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={disabled}
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                preferredTimeSlot: slot.time,
                              }))
                            }
                            className={`px-4 py-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                              disabled
                                ? 'bg-[#202B38]/5 dark:bg-slate-800/40 border-[#0E2440]/8 dark:border-slate-800 text-[#202B38]/40 dark:text-slate-500 cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-[#0E2440] dark:bg-[#0E76BD] border-[#0E2440] dark:border-[#5BA8DF] text-white cursor-pointer'
                                : 'bg-[#F6FAFD] dark:bg-[#13233B] border-[#0E2440]/12 dark:border-slate-700 text-[#0E2440] dark:text-slate-100 hover:border-[#0E76BD] dark:hover:border-[#5BA8DF] cursor-pointer'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              {slot.time}
                            </span>
                            <span>
                              {alreadyReserved
                                ? 'Reserved'
                                : !slot.available
                                ? 'Unavailable'
                                : isSelected
                                ? 'Selected'
                                : 'Available'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {errors.preferredTimeSlot && (
                  <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                    {errors.preferredTimeSlot}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 5 — PRICE DETAILS & UPI TOKEN PREVIEW */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-1">
                  Step 5 — Price Details
                </h2>
                <p className="text-sm text-[#202B38]/70 dark:text-slate-300">
                  Review transparent pricing details and choose how you prefer to settle payment after confirmation.
                </p>
              </div>

              {selectedPro.pricingMethod === 'hourly' && !priceSummary.requiresAssessment && (
                <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 flex items-center justify-between gap-4">
                  <div>
                    <label
                      htmlFor="bk-hours"
                      className="block text-sm font-semibold text-[#0E2440] dark:text-white"
                    >
                      Estimated Duration (Hours)
                    </label>
                    <span className="text-xs text-[#202B38]/65 dark:text-slate-400">
                      Minimum 2 hours for hourly bookings
                    </span>
                  </div>
                  <select
                    id="bk-hours"
                    value={form.durationUnits}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        durationUnits: Number(e.target.value),
                      }))
                    }
                    className="px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-sm font-semibold text-[#0E2440] dark:text-white tabular-nums"
                  >
                    {[2, 3, 4, 5, 6, 8, 10].map((hr) => (
                      <option key={hr} value={hr}>
                        {hr} hours
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 p-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#202B38]/70 dark:text-slate-300">Starting Price</span>
                  <span className="font-semibold text-[#0E2440] dark:text-white tabular-nums">
                    {formatINR(priceSummary.startingPrice)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#202B38]/70 dark:text-slate-300">Service Pricing Method</span>
                  <span className="font-semibold text-[#0E2440] dark:text-white">
                    {priceSummary.pricingMethodLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#202B38]/70 dark:text-slate-300">Kaamify Platform Convenience Fee</span>
                  <span className="font-semibold text-[#0D8A7E] dark:text-[#5BA8DF]">₹0 (NCR Launch Waiver)</span>
                </div>
                <div className="flex justify-between gap-4 pt-3 border-t border-[#0E2440]/10 dark:border-slate-700">
                  <span className="font-semibold text-[#0E2440] dark:text-white">Estimated Total</span>
                  <span className="text-lg font-bold text-[#0E76BD] dark:text-[#5BA8DF] tabular-nums">
                    {priceSummary.requiresAssessment
                      ? isChefQuoteMode
                        ? 'Custom Quote'
                        : 'Assessment Required'
                      : formatINR(priceSummary.estimatedTotal)}
                  </span>
                </div>
              </div>

              {/* Payment Preference */}
              <div className="space-y-2.5">
                <span className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200">
                  Settlement Preference (No Real Online Charge Today)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        paymentMode: 'pay-after-confirmation',
                      }))
                    }
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      form.paymentMode === 'pay-after-confirmation'
                        ? 'border-[#0E76BD] dark:border-[#5BA8DF] bg-[#F6FAFD] dark:bg-[#13233B]'
                        : 'border-[#0E2440]/12 dark:border-slate-700 bg-white dark:bg-[#0B1728]'
                    }`}
                  >
                    <span className="block text-xs font-bold text-[#0E2440] dark:text-white">
                      Pay After Service Confirmation (₹0 Upfront)
                    </span>
                    <span className="block text-[11px] text-[#202B38]/70 dark:text-slate-400 mt-1">
                      Confirm scope first and pay directly after service completion.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        paymentMode: 'upi-token-preview',
                      }))
                    }
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      form.paymentMode === 'upi-token-preview'
                        ? 'border-[#0E76BD] dark:border-[#5BA8DF] bg-[#F6FAFD] dark:bg-[#13233B]'
                        : 'border-[#0E2440]/12 dark:border-slate-700 bg-white dark:bg-[#0B1728]'
                    }`}
                  >
                    <span className="block text-xs font-bold text-[#0E2440] dark:text-white">
                      UPI Token Receipt Preview (₹199 Deductible)
                    </span>
                    <span className="block text-[11px] text-[#202B38]/70 dark:text-slate-400 mt-1">
                      Generates a printable UPI advance receipt preview ({contactConfig.upiPreviewHandle}) — no live payment debited.
                    </span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#0B1728] border border-[#0E2440]/12 dark:border-slate-700 flex items-start gap-3 text-xs text-[#202B38]/80 dark:text-slate-300">
                <Info className="w-4 h-4 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="text-[#0E2440] dark:text-white block mb-0.5">
                    Additional Charges &amp; Assessment Policy
                  </strong>
                  <span>{priceSummary.additionalChargesNote}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6 — CUSTOMER DETAILS */}
          {step === 6 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-1">
                  Step 6 — Customer Details
                </h2>
                <p className="text-sm text-[#202B38]/70 dark:text-slate-300">
                  Provide your contact details for this booking request.
                </p>
              </div>

              <div>
                <label
                  htmlFor="bk-cust-name"
                  className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="bk-cust-name"
                  type="text"
                  value={form.customerName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, customerName: e.target.value }))
                  }
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 dark:placeholder:text-slate-400"
                />
                {errors.customerName && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                    {errors.customerName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="bk-cust-mobile"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="bk-cust-mobile"
                    type="tel"
                    value={form.customerMobile}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, customerMobile: e.target.value }))
                    }
                    placeholder="10-digit Indian mobile number"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 dark:placeholder:text-slate-400 tabular-nums"
                  />
                  {errors.customerMobile && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                      {errors.customerMobile}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="bk-cust-email"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="bk-cust-email"
                    type="email"
                    value={form.customerEmail}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, customerEmail: e.target.value }))
                    }
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100 dark:placeholder:text-slate-400"
                  />
                  {errors.customerEmail && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                      {errors.customerEmail}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 7 — REVIEW BOOKING */}
          {step === 7 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-1">
                  Step 7 — Review Booking
                </h2>
                <p className="text-sm text-[#202B38]/70 dark:text-slate-300">
                  Check every detail below. You can jump back to edit any section before submitting.
                </p>
              </div>

              <div className="divide-y divide-[#0E2440]/10 dark:divide-slate-700 border border-[#0E2440]/10 dark:border-slate-700 rounded-xl overflow-hidden">
                {[
                  {
                    title: 'Service & Professional',
                    editStep: 1,
                    value: `${selectedService.name} (${form.serviceOption}) with ${selectedPro.name}`,
                  },
                  {
                    title: 'Requirements',
                    editStep: 2,
                    value:
                      form.requirements +
                      (form.attachmentName ? ` · Attachment: ${form.attachmentName}` : ''),
                  },
                  {
                    title: 'Location',
                    editStep: 3,
                    value: `${form.address}, ${form.area}, ${form.city} – ${form.pinCode}`,
                  },
                  {
                    title: 'Date & Time Slot',
                    editStep: 4,
                    value: `${form.preferredDate} · ${form.preferredTimeSlot}`,
                  },
                  {
                    title: 'Price Estimate & Settlement',
                    editStep: 5,
                    value: `${
                      priceSummary.requiresAssessment
                        ? isChefQuoteMode
                          ? 'Custom Quote (25–50+ Guests)'
                          : `Starting ${formatINR(priceSummary.startingPrice)} · Final price after assessment`
                        : `${formatINR(priceSummary.estimatedTotal)} (${priceSummary.pricingMethodLabel})`
                    } · ${
                      form.paymentMode === 'upi-token-preview'
                        ? 'UPI Token Receipt Preview'
                        : 'Pay After Confirmation'
                    }`,
                  },
                  {
                    title: 'Customer Contact',
                    editStep: 6,
                    value: `${form.customerName} · ${form.customerMobile} · ${form.customerEmail}`,
                  },
                ].map((row) => (
                  <div
                    key={row.title}
                    className="p-4 bg-white dark:bg-[#0B1728] flex items-start justify-between gap-4"
                  >
                    <div>
                      <span className="block text-xs font-semibold text-[#202B38]/60 dark:text-slate-400 mb-0.5">
                        {row.title}
                      </span>
                      <p className="text-sm font-medium text-[#0E2440] dark:text-slate-100 whitespace-pre-line">{row.value}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(row.editStep)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:text-[#0E2440] dark:hover:text-white shrink-0 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 8 — CONFIRM REQUEST */}
          {step === 8 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-1">
                  Step 8 — Confirm Request
                </h2>
                <p className="text-sm text-[#202B38]/75 dark:text-slate-300">
                  No bank or UPI payment is debited here. Submitting creates a service request with initial status{' '}
                  <strong className="text-[#E06D22] dark:text-[#F2985A]">Pending Confirmation</strong> and locks the chosen time slot.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 space-y-2 text-sm text-[#202B38] dark:text-slate-200">
                <p>
                  <strong className="text-[#0E2440] dark:text-white">Service:</strong> {selectedService.name} —{' '}
                  {form.serviceOption}
                </p>
                <p>
                  <strong className="text-[#0E2440] dark:text-white">Professional:</strong> {selectedPro.name} (
                  {selectedPro.cityZone})
                </p>
                <p>
                  <strong className="text-[#0E2440] dark:text-white">Schedule:</strong> {form.preferredDate} ·{' '}
                  {form.preferredTimeSlot}
                </p>
                <p>
                  <strong className="text-[#0E2440] dark:text-white">Estimate:</strong>{' '}
                  {priceSummary.requiresAssessment
                    ? isChefQuoteMode
                      ? 'Custom Quote (25–50+ Guests)'
                      : 'Pending professional assessment'
                    : formatINR(priceSummary.estimatedTotal)}
                </p>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              {!account.isSignedIn ? (
                <div className="p-5 rounded-2xl bg-[#0879D9]/8 dark:bg-[#0879D9]/15 border border-[#0879D9]/30 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#0879D9]/15 text-[#0879D9] dark:text-[#5BA8DF] flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0E2440] dark:text-white">
                        Sign in to confirm &amp; save your booking
                      </h3>
                      <p className="text-xs text-[#202B38]/75 dark:text-slate-300 mt-1 leading-relaxed">
                        Log in or create a free Kaamify account so this booking stays synced across all your devices. All your selected details are saved and restored automatically after you sign in.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onRequireAuthForBooking?.(buildCurrentDraft(), 'login')}
                      className="btn-3d-primary py-3 rounded-xl text-white text-sm font-semibold cursor-pointer"
                    >
                      Log In to Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequireAuthForBooking?.(buildCurrentDraft(), 'signup')}
                      className="btn-3d-surface py-3 rounded-xl text-[#0E2440] dark:text-white text-sm font-semibold cursor-pointer"
                    >
                      Sign Up &amp; Confirm
                    </button>
                  </div>
                </div>
              ) : isUnverifiedEmailAccount ? (
                <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-[#E06D22]/40 space-y-3">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#E06D22] dark:text-[#F2985A] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-xs text-[#0E2440] dark:text-amber-100 leading-relaxed">
                      <strong className="block text-sm mb-0.5">Verify your email to confirm</strong>
                      Please verify <strong>{account.email}</strong> via the link sent to your inbox so your booking can be saved securely to the cloud.
                    </div>
                  </div>
                  {verifyNotice && (
                    <p className="text-xs font-medium text-[#0D8A7E] dark:text-[#4CC3B7]">
                      {verifyNotice}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={verifyBusy}
                      onClick={async () => {
                        if (!onCheckVerification) return;
                        setVerifyBusy(true);
                        setVerifyNotice('');
                        try {
                          const ok = await onCheckVerification();
                          setVerifyNotice(
                            ok
                              ? 'Email verified! You can submit your booking now.'
                              : 'Still waiting for verification. Check your inbox and try again.'
                          );
                        } finally {
                          setVerifyBusy(false);
                        }
                      }}
                      className="btn-3d-teal px-4 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${verifyBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>I&apos;ve Verified — Check</span>
                    </button>
                    <button
                      type="button"
                      disabled={verifyBusy}
                      onClick={async () => {
                        if (!onResendVerification) return;
                        setVerifyBusy(true);
                        setVerifyNotice('');
                        try {
                          await onResendVerification();
                          setVerifyNotice('Verification email resent! Check your inbox or spam folder.');
                        } catch (err) {
                          setSubmitError(
                            err instanceof Error ? err.message : 'Could not resend verification email.'
                          );
                        } finally {
                          setVerifyBusy(false);
                        }
                      }}
                      className="btn-3d-surface px-4 py-2 rounded-xl text-[#0E2440] dark:text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      Resend Verification Email
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={submittingBooking}
                  onClick={() => void handleFinalSubmit()}
                  className="btn-3d-amber w-full py-3.5 rounded-xl text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submittingBooking && (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>
                    {submittingBooking
                      ? 'Saving Booking...'
                      : isChefQuoteMode
                      ? 'Submit Quote Request'
                      : 'Submit Booking Request'}
                  </span>
                </button>
              )}
            </div>
          )}
            </motion.div>
          </AnimatePresence>

          {/* Footer Stepper Buttons */}
          <div className="mt-8 pt-6 border-t border-[#0E2440]/10 dark:border-slate-700 flex items-center justify-between gap-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="btn-3d-surface px-4 py-2.5 rounded-xl text-sm font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
            ) : (
              <div />
            )}

            {step < 8 && (
              <button
                type="button"
                onClick={handleNext}
                className="btn-3d-navy px-5 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{step === 7 ? 'Proceed to Confirm' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
