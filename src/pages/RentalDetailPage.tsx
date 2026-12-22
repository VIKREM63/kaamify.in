import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Flag,
  HardHat,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Star,
  Wrench,
} from 'lucide-react';
import { RENTAL_CATEGORIES } from '../data/rentals';
import {
  CustomerAccount,
  PageRoute,
  RentalBooking,
  RentalItem,
  RentalReport,
  RentalReview,
  ResidentVerificationProfile,
} from '../types/marketplace';
import { formatINR } from '../utils/marketplaceLogic';
import {
  calculateRentalBreakdown,
  checkRentalAvailability,
  generateRentalReference,
  getDisplayMachineryPrice,
  getRealItemReviewStats,
  isSaleListing,
  sanitizePublicCommunityText,
} from '../utils/rentalLogic';
import { SafeImage } from '../components/SafeImage';

interface RentalDetailPageProps {
  itemId: string;
  items: RentalItem[];
  bookings: RentalBooking[];
  reviews: RentalReview[];
  savedRentalIds: string[];
  account: CustomerAccount;
  residentProfile: ResidentVerificationProfile;
  onNavigate: (route: PageRoute) => void;
  onToggleSaveRental: (itemId: string) => void;
  onCreateRentalBooking: (booking: RentalBooking) => void;
  onSubmitRentalReport: (report: RentalReport) => void;
}

export const RentalDetailPage: React.FC<RentalDetailPageProps> = ({
  itemId,
  items,
  bookings,
  reviews,
  savedRentalIds,
  account,
  residentProfile,
  onNavigate,
  onToggleSaveRental,
  onCreateRentalBooking,
  onSubmitRentalReport,
}) => {
  const item = items.find((i) => i.id === itemId);

  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(tomorrow);
  const [inspectionDate, setInspectionDate] = useState(tomorrow);
  const [deliveryPreference, setDeliveryPreference] = useState(
    'Self-Pickup from NCR Yard (Low-Bed Trailer)'
  );
  const [includeOperator, setIncludeOperator] = useState(
    Boolean(item?.operatorAvailable)
  );
  const [purposeNote, setPurposeNote] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submittedBooking, setSubmittedBooking] =
    useState<RentalBooking | null>(null);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading machine specs');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const itemReviews = useMemo(
    () => reviews.filter((r) => r.itemId === itemId),
    [reviews, itemId]
  );
  const reviewStats = useMemo(
    () => getRealItemReviewStats(itemId, reviews),
    [itemId, reviews]
  );
  const itemReservedRanges = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.itemId === itemId &&
          ['Accepted', 'Payment Pending', 'Confirmed', 'Active Rental'].includes(
            b.status
          )
      ),
    [bookings, itemId]
  );

  if (!item) {
    return (
      <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-16 px-4">
        <div className="max-w-xl mx-auto card-3d rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#0E2440] dark:text-white">
            Machinery Listing Not Found
          </h1>
          <p className="text-sm text-[#202B38]/75 dark:text-slate-300">
            This machine or equipment listing may have been removed or suspended.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'rentals' })}
            className="btn-3d-navy px-5 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
          >
            Back to Self Help
          </button>
        </div>
      </div>
    );
  }

  const categoryInfo = RENTAL_CATEGORIES.find((c) => c.slug === item.category);
  const isSaved = savedRentalIds.includes(item.id);
  const isOwnListing = item.ownerId === account.id;
  const forSale = isSaleListing(item);
  const displayPrice = getDisplayMachineryPrice(item);
  const hasOperatorOption =
    !forSale &&
    Boolean(item.operatorAvailable) &&
    (item.operatorDailyRate ?? 0) > 0;

  const costBreakdown = calculateRentalBreakdown(
    item,
    startDate,
    endDate,
    hasOperatorOption && includeOperator
  );
  const availabilityCheck = checkRentalAvailability(
    item,
    startDate,
    endDate,
    bookings
  );

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');

    if (isOwnListing) {
      setBookingError(
        forSale
          ? 'You cannot submit a purchase inquiry on your own yard listing.'
          : 'You cannot book your own fleet/machinery listing.'
      );
      return;
    }

    if (forSale) {
      if (!inspectionDate || inspectionDate < today) {
        setBookingError('Please select a valid yard inspection date.');
        return;
      }
      if (purposeNote.trim().length < 5) {
        setBookingError(
          'Briefly enter your buyer/company city and inspection or transport requirements.'
        );
        return;
      }

      const now = new Date().toISOString();
      const record: RentalBooking = {
        id: `rb-${Date.now()}`,
        referenceCode: generateRentalReference(),
        orderType: 'purchase',
        itemId: item.id,
        itemTitle: item.title,
        itemPhoto: item.photos[0] || '',
        category: item.category,
        societyName: item.societyName,
        localityZone: item.localityZone,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        ownerVerified: item.ownerVerified,
        renterId: account.id,
        renterName: account.name.replace(' (Demo User)', ''),
        renterVerified:
          residentProfile.verificationStatus === 'Verified Resident',
        startDate: inspectionDate,
        endDate: inspectionDate,
        daysCount: 1,
        pricePerDay: 0,
        salePrice: displayPrice,
        operatorSelected: false,
        operatorDailyRate: 0,
        operatorSubtotal: 0,
        rentalSubtotal: displayPrice,
        depositAmount: 0,
        totalDueAfterApproval: displayPrice,
        depositStatus: 'None Required',
        paymentStatus: 'Unpaid',
        status: 'Pending',
        purposeNote: sanitizePublicCommunityText(
          `[${deliveryPreference}] ${purposeNote.trim()}`
        ),
        createdAt: now,
        updatedAt: now,
      };

      onCreateRentalBooking(record);
      setSubmittedBooking(record);
      return;
    }

    if (!costBreakdown.valid) {
      setBookingError(costBreakdown.error || 'Select valid rental dates.');
      return;
    }
    if (!availabilityCheck.available) {
      setBookingError(
        availabilityCheck.reason || 'Selected dates are not available.'
      );
      return;
    }
    if (purposeNote.trim().length < 5) {
      setBookingError(
        'Briefly specify site address/sector, work scope, and shift dispatch timing.'
      );
      return;
    }

    const now = new Date().toISOString();
    const record: RentalBooking = {
      id: `rb-${Date.now()}`,
      referenceCode: generateRentalReference(),
      orderType: 'rent',
      itemId: item.id,
      itemTitle: item.title,
      itemPhoto: item.photos[0] || '',
      category: item.category,
      societyName: item.societyName,
      localityZone: item.localityZone,
      ownerId: item.ownerId,
      ownerName: item.ownerName,
      ownerVerified: item.ownerVerified,
      renterId: account.id,
      renterName: account.name.replace(' (Demo User)', ''),
      renterVerified:
        residentProfile.verificationStatus === 'Verified Resident',
      startDate,
      endDate,
      daysCount: costBreakdown.daysCount,
      pricePerDay: item.pricePerDay,
      operatorSelected: hasOperatorOption && includeOperator,
      operatorDailyRate:
        hasOperatorOption && includeOperator
          ? costBreakdown.operatorDailyRate
          : 0,
      operatorSubtotal: costBreakdown.operatorSubtotal,
      rentalSubtotal: costBreakdown.rentalSubtotal,
      depositAmount: costBreakdown.depositAmount,
      totalDueAfterApproval: costBreakdown.totalDueAfterApproval,
      depositStatus:
        costBreakdown.depositAmount > 0 ? 'Pending Collection' : 'None Required',
      paymentStatus: 'Unpaid',
      status: 'Pending',
      purposeNote: sanitizePublicCommunityText(purposeNote.trim()),
      createdAt: now,
      updatedAt: now,
    };

    onCreateRentalBooking(record);
    setSubmittedBooking(record);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportDetails.trim().length < 5) return;
    onSubmitRentalReport({
      id: `rep-${Date.now()}`,
      itemId: item.id,
      itemTitle: item.title,
      reporterId: account.id,
      reporterName: account.name.replace(' (Demo User)', ''),
      reason: reportReason,
      details: sanitizePublicCommunityText(reportDetails.trim()),
      status: 'Open',
      createdAt: new Date().toISOString(),
    });
    setReportSubmitted(true);
    setReportOpen(false);
    setReportDetails('');
  };

  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-8 lg:py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'rentals' })}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0E2440] dark:text-slate-200 hover:text-[#0E76BD] dark:hover:text-[#5BA8DF] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Self Help</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSaveRental(item.id)}
              className="btn-3d-surface px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  isSaved ? 'fill-[#E06D22] text-[#E06D22]' : ''
                }`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Saved' : 'Save Machine'}</span>
            </button>
            <button
              type="button"
              onClick={() => setReportOpen((prev) => !prev)}
              className="btn-3d-surface px-3.5 py-2 rounded-xl text-xs font-semibold text-[#202B38]/80 dark:text-slate-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5 text-red-500" aria-hidden="true" />
              <span>Report Issue</span>
            </button>
          </div>
        </div>

        {reportSubmitted && (
          <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/35 border border-[#0D8A7E]/30 text-xs sm:text-sm text-[#0E2440] dark:text-teal-200">
            Thank you. Your report has been logged for Kaamify Admin review in the Moderation Dashboard.
          </div>
        )}

        {reportOpen && (
          <form
            onSubmit={handleReportSubmit}
            className="card-3d rounded-2xl p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-[#0E2440] dark:text-white">
              Report Listing to Kaamify Admin
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs text-[#202B38] dark:text-slate-100"
              >
                <option value="Misleading machine specs">
                  Misleading machine specs
                </option>
                <option value="Safety or maintenance concern">
                  Safety or maintenance concern
                </option>
                <option value="Privacy / contact policy violation">
                  Privacy / contact policy violation
                </option>
                <option value="Suspected unverified yard account">
                  Suspected unverified yard account
                </option>
              </select>
              <input
                type="text"
                required
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Describe the concern briefly..."
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs text-[#202B38] dark:text-slate-100"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-[#202B38]/70 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-3d-navy px-4 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Photos, Specs, Yard Info, Rules */}
          <div className="lg:col-span-7 space-y-6">
            <div className="card-3d rounded-2xl overflow-hidden">
              <div className="aspect-[4/3] w-full bg-[#0E2440]/5 dark:bg-[#13233B]">
                <SafeImage
                  src={item.photos[activePhotoIndex] || item.photos[0]}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </div>
              {item.photos.length > 1 && (
                <div className="p-3 flex gap-2.5 overflow-x-auto bg-white dark:bg-[#0F1D32]">
                  {item.photos.map((photo, idx) => (
                    <button
                      key={`${photo.slice(0, 20)}-${idx}`}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                        activePhotoIndex === idx
                          ? 'border-[#0E76BD]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={photo}
                        alt={`${item.title} thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="card-3d rounded-2xl p-6 space-y-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#202B38]/70 dark:text-slate-400">
                  <span
                    className={`px-2 py-0.5 rounded font-bold text-white ${
                      forSale ? 'bg-[#E06D22]' : 'bg-[#0D8A7E]'
                    }`}
                  >
                    {forSale ? 'For Sale' : 'For Rent'}
                  </span>
                  <span className="font-semibold text-[#0E76BD] dark:text-[#5BA8DF]">
                    {categoryInfo?.name || item.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Condition: {item.condition}</span>
                  {forSale && item.yearOfManufacture && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Model {item.yearOfManufacture}</span>
                    </>
                  )}
                  {forSale && item.hoursLoggedLabel ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.hoursLoggedLabel}</span>
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.shiftHoursLabel || '8-Hr Shift / Day'}</span>
                    </>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0E2440] dark:text-white">
                  {item.title}
                </h1>
                {item.specsLabel && (
                  <p className="text-xs sm:text-sm font-semibold text-[#0D8A7E] dark:text-[#5BA8DF]">
                    Specs: {item.specsLabel}
                  </p>
                )}
              </div>

              <p className="text-sm sm:text-base text-[#202B38]/85 dark:text-slate-200 leading-relaxed">
                {item.description}
              </p>

              {/* Fleet Owner & Yard Location Info */}
              <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0E2440] dark:text-white">
                    {forSale ? 'Selling Yard / Owner:' : 'Fleet / Yard Owner:'} {item.ownerName}
                  </span>
                  {item.ownerVerified &&
                  item.ownerVerificationLabel === 'Verified Resident' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D8A7E] dark:text-[#5BA8DF]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Verified Yard / Owner
                    </span>
                  ) : (
                    <span className="text-xs text-[#202B38]/65 dark:text-slate-400">
                      Verification Status: {item.ownerVerificationLabel}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#202B38]/75 dark:text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0E76BD]" aria-hidden="true" />
                  <span>
                    {item.societyName} · {item.localityZone}
                  </span>
                </p>
                <p className="text-[11px] text-[#202B38]/60 dark:text-slate-400">
                  Privacy Notice: Exact shed/plot numbers and direct phone contacts stay hidden publicly and are shared only after owner approval.
                </p>
              </div>

              {/* Site & Fuel Rules */}
              <div className="space-y-2">
                <h2 className="text-sm font-bold text-[#0E2440] dark:text-white">
                  {forSale
                    ? 'RC Documentation, Yard Inspection & Transport Terms'
                    : 'Operational Terms, Fuel & Site Rules'}
                </h2>
                <p className="text-xs sm:text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
                  {item.rules}
                </p>
              </div>

              {/* Availability Calendar Overview */}
              <div className="space-y-2 pt-2 border-t border-[#0E2440]/10 dark:border-slate-700">
                <h2 className="text-sm font-bold text-[#0E2440] dark:text-white inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#0E76BD]" aria-hidden="true" />
                  {forSale ? 'Yard Inspection Schedule' : 'Dispatch Availability Window'}
                </h2>
                {forSale ? (
                  <p className="text-xs text-[#0D8A7E] dark:text-[#5BA8DF]">
                    Unit is parked at the yard and ready for physical inspection &amp; test run.
                  </p>
                ) : (
                  <>
                    <p className="text-xs text-[#202B38]/75 dark:text-slate-300 tabular-nums">
                      Open schedule: <strong>{item.availableFrom}</strong> to{' '}
                      <strong>{item.availableTo}</strong>
                    </p>
                    {itemReservedRanges.length > 0 ? (
                      <div className="text-xs text-[#E06D22] dark:text-[#F2985A] space-y-1">
                        <span className="font-semibold block">
                          Reserved Dates:
                        </span>
                        {itemReservedRanges.map((b) => (
                          <div key={b.id} className="tabular-nums">
                            • {b.startDate} to {b.endDate} ({b.status})
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#0D8A7E] dark:text-[#5BA8DF]">
                        No conflicting reservations currently scheduled.
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Policy Box */}
              <div className="p-4 rounded-xl bg-amber-50/75 dark:bg-amber-950/25 border border-[#E06D22]/30 space-y-1.5">
                <h2 className="text-xs sm:text-sm font-bold text-[#0E2440] dark:text-amber-300 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#E06D22]" aria-hidden="true" />
                  {forSale
                    ? 'Yard Inspection, RC Verification & Prototype Inquiry Policy'
                    : 'Refundable Deposit, Hour-Meter & Damage Policy'}
                </h2>
                <p className="text-xs text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
                  {forSale ? (
                    <>
                      Submitting a purchase inquiry reserves an inspection slot without any online payment. Verify chassis serial number, RC / Form 35 hypothecation status, and hydraulic performance in person at the yard before finalizing sale paperwork.
                    </>
                  ) : (
                    <>
                      Both site hirer and fleet owner log hour-meter readings and condition photos before dispatch and after return. Security deposits are held separately and are{' '}
                      <strong>
                        never automatically deducted without a documented dispute reviewed by Kaamify Admin
                      </strong>
                      .
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Verified Completed-Rental Reviews Only */}
            <div className="card-3d rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0E2440] dark:text-white">
                  Reviews from Completed Rentals
                </h2>
                <span className="text-xs font-semibold text-[#202B38]/70 dark:text-slate-300 inline-flex items-center gap-1">
                  <Star className="w-4 h-4 text-[#E06D22]" aria-hidden="true" />
                  {reviewStats.count > 0 && reviewStats.average !== null
                    ? `${reviewStats.average} / 5 (${reviewStats.count})`
                    : '0 verified reviews'}
                </span>
              </div>

              {itemReviews.length === 0 ? (
                <p className="text-xs sm:text-sm text-[#202B38]/70 dark:text-slate-400">
                  No completed-rental reviews yet. Reviews can only be submitted after a machine booking reaches &ldquo;Completed&rdquo; status with confirmed return condition.
                </p>
              ) : (
                <div className="space-y-3">
                  {itemReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <strong className="text-[#0E2440] dark:text-white">
                          {rev.reviewerName} · {rev.societyName}
                        </strong>
                        <span className="font-semibold text-amber-600 dark:text-[#F2985A] tabular-nums">
                          {rev.rating} ★
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#202B38]/85 dark:text-slate-200">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Rental Calculator OR Machinery Purchase & Yard Inspection Form */}
          <div className="lg:col-span-5">
            <div className="card-3d rounded-2xl p-6 sticky top-24 space-y-5">
              {forSale ? (
                <div className="flex items-baseline justify-between border-b border-[#0E2440]/10 dark:border-slate-700 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#E06D22] block">
                      Outright Sale Price
                    </span>
                    <span className="text-2xl font-bold text-[#0E2440] dark:text-white tabular-nums">
                      {formatINR(displayPrice)}
                    </span>
                    <span className="text-xs text-[#202B38]/65 dark:text-slate-400 block">
                      Ex-Yard Price · Inspect Before Purchase
                    </span>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-[#202B38]/60 dark:text-slate-400 block">
                      Model / Usage
                    </span>
                    <strong className="text-[#0E2440] dark:text-white">
                      {item.yearOfManufacture || 'Verified'} · {item.condition}
                    </strong>
                  </div>
                </div>
              ) : (
                <div className="flex items-baseline justify-between border-b border-[#0E2440]/10 dark:border-slate-700 pb-4">
                  <div>
                    <span className="text-2xl font-bold text-[#0E2440] dark:text-white tabular-nums">
                      {formatINR(item.pricePerDay)}
                    </span>
                    <span className="text-xs text-[#202B38]/65 dark:text-slate-400">
                      {' '}
                      / {item.shiftHoursLabel ? item.shiftHoursLabel : 'day (8-hr shift)'}
                    </span>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-[#202B38]/60 dark:text-slate-400 block">
                      Security Deposit
                    </span>
                    <strong className="text-[#0E2440] dark:text-white tabular-nums">
                      {item.depositAmount > 0
                        ? `${formatINR(item.depositAmount)} (Refundable)`
                        : 'None Required'}
                    </strong>
                  </div>
                </div>
              )}

              {submittedBooking ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/35 border border-[#0D8A7E]/30 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0E2440] dark:text-white">
                      <CheckCircle2 className="w-5 h-5 text-[#0D8A7E]" aria-hidden="true" />
                      {forSale
                        ? 'Purchase & Inspection Inquiry Submitted (Pending)'
                        : 'Machinery Request Submitted (Pending)'}
                    </div>
                    <p className="text-xs text-[#202B38]/80 dark:text-slate-200">
                      Reference:{' '}
                      <strong className="font-mono">
                        {submittedBooking.referenceCode}
                      </strong>
                      {forSale
                        ? ` · Yard Visit: ${submittedBooking.startDate}`
                        : submittedBooking.operatorSelected
                        ? ' · With Certified Operator'
                        : ' · Machine-Only'}
                    </p>
                    <p className="text-xs text-[#202B38]/75 dark:text-slate-300">
                      {forSale
                        ? 'Your yard inspection request is awaiting confirmation from the equipment owner. Zero online payment has been charged in this prototype flow.'
                        : 'Your request is awaiting yard owner approval. No payment has been charged yet. Once approved, complete the prototype payment step in your Machinery Dashboard.'}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({
                          name: 'account',
                          tab: 'rentals-customer',
                        })
                      }
                      className="btn-3d-navy flex-1 py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                    >
                      Track {forSale ? 'Inquiry Status' : 'Booking Status'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmittedBooking(null)}
                      className="btn-3d-surface flex-1 py-2.5 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 cursor-pointer"
                    >
                      {forSale ? 'Send Another Inquiry' : 'Book Another Shift'}
                    </button>
                  </div>
                </div>
              ) : forSale ? (
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="sale-inspect-date"
                      className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                    >
                      Preferred Physical Yard Inspection Date *
                    </label>
                    <input
                      id="sale-inspect-date"
                      type="date"
                      min={today}
                      value={inspectionDate}
                      onChange={(e) => setInspectionDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sale-delivery-pref"
                      className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                    >
                      Transport &amp; Delivery Preference
                    </label>
                    <select
                      id="sale-delivery-pref"
                      value={deliveryPreference}
                      onChange={(e) => setDeliveryPreference(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
                    >
                      <option value="Self-Pickup from NCR Yard (Low-Bed Trailer)">
                        Self-Pickup from NCR Yard (Low-Bed Trailer)
                      </option>
                      <option value="Need Yard Transport Quote to Site">
                        Need Yard Transport Quote to Site
                      </option>
                    </select>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between text-[#202B38]/80 dark:text-slate-300">
                      <span>Quoted Outright Sale Price</span>
                      <span className="font-bold text-[#0E2440] dark:text-white tabular-nums">
                        {formatINR(displayPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#202B38]/80 dark:text-slate-300">
                      <span>Online Booking Fee</span>
                      <span className="font-semibold text-[#0D8A7E] dark:text-[#5BA8DF]">
                        ₹0 (Inspect First)
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#0E2440]/10 dark:border-slate-700 text-[11px] text-[#202B38]/70 dark:text-slate-300">
                      Verify RC, Form 29/30, Form 35 NOC, and machine logbook directly at the yard.
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rental-purpose"
                      className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                    >
                      Buyer City, Company / Farm Name &amp; Inspection Note *
                    </label>
                    <textarea
                      id="rental-purpose"
                      rows={2}
                      value={purposeNote}
                      onChange={(e) => setPurposeNote(e.target.value)}
                      placeholder="e.g. Bringing our JCB mechanic from Gurugram at 11 AM to inspect hydraulics and RC papers."
                      className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs text-[#202B38] dark:text-slate-100"
                    />
                  </div>

                  {bookingError && (
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      {bookingError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isOwnListing}
                    className="btn-3d-amber w-full py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
                  >
                    {isOwnListing
                      ? 'This Is Your Listing'
                      : 'Request Yard Inspection & Purchase'}
                  </button>

                  <p className="text-[11px] text-[#202B38]/60 dark:text-slate-400 text-center">
                    No online payment is charged. Yard gate pass opens after owner approval.
                  </p>
                </form>
              ) : (
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="rental-start"
                        className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                      >
                        Start Date
                      </label>
                      <input
                        id="rental-start"
                        type="date"
                        min={today}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="rental-end"
                        className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                      >
                        Return Date
                      </label>
                      <input
                        id="rental-end"
                        type="date"
                        min={startDate || today}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
                      />
                    </div>
                  </div>

                  {/* With-Operator vs Machine-Only Toggle */}
                  {hasOperatorOption && (
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200">
                        Operation Mode
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setIncludeOperator(true)}
                          aria-pressed={includeOperator}
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            includeOperator
                              ? 'border-[#0D8A7E] bg-[#0D8A7E]/10 dark:bg-[#0D8A7E]/20 text-[#0E2440] dark:text-white'
                              : 'border-[#0E2440]/15 dark:border-slate-700 text-[#202B38]/75 dark:text-slate-300'
                          }`}
                        >
                          <div className="text-xs font-bold flex items-center gap-1.5">
                            <HardHat className="w-3.5 h-3.5 text-[#0D8A7E]" aria-hidden="true" />
                            <span>With Operator</span>
                          </div>
                          <div className="text-[11px] opacity-80 mt-0.5 tabular-nums">
                            +{formatINR(item.operatorDailyRate ?? 0)} / shift
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setIncludeOperator(false)}
                          aria-pressed={!includeOperator}
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            !includeOperator
                              ? 'border-[#0E76BD] bg-[#0E76BD]/10 dark:bg-[#0E76BD]/20 text-[#0E2440] dark:text-white'
                              : 'border-[#0E2440]/15 dark:border-slate-700 text-[#202B38]/75 dark:text-slate-300'
                          }`}
                        >
                          <div className="text-xs font-bold flex items-center gap-1.5">
                            <Wrench className="w-3.5 h-3.5 text-[#0E76BD]" aria-hidden="true" />
                            <span>Machine-Only</span>
                          </div>
                          <div className="text-[11px] opacity-80 mt-0.5">
                            Self-operate / own driver
                          </div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Cost Breakdown */}
                  <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between text-[#202B38]/80 dark:text-slate-300">
                      <span>
                        Machine Fee ({costBreakdown.daysCount}{' '}
                        {costBreakdown.daysCount === 1 ? 'shift' : 'shifts'} ×{' '}
                        {formatINR(item.pricePerDay)})
                      </span>
                      <span className="font-semibold tabular-nums">
                        {costBreakdown.valid
                          ? formatINR(costBreakdown.machineSubtotal)
                          : '—'}
                      </span>
                    </div>
                    {hasOperatorOption && includeOperator && (
                      <div className="flex justify-between text-[#0D8A7E] dark:text-[#5BA8DF]">
                        <span>
                          Certified Operator ({costBreakdown.daysCount} ×{' '}
                          {formatINR(costBreakdown.operatorDailyRate)})
                        </span>
                        <span className="font-semibold tabular-nums">
                          {costBreakdown.valid
                            ? `+${formatINR(costBreakdown.operatorSubtotal)}`
                            : '—'}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#202B38]/80 dark:text-slate-300">
                      <span>Refundable Security Deposit (Separate)</span>
                      <span className="font-semibold tabular-nums">
                        {formatINR(costBreakdown.depositAmount)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#0E2440]/10 dark:border-slate-700 flex justify-between font-bold text-[#0E2440] dark:text-white">
                      <span>Total Due After Approval</span>
                      <span className="tabular-nums">
                        {costBreakdown.valid
                          ? formatINR(costBreakdown.totalDueAfterApproval)
                          : '—'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rental-purpose"
                      className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                    >
                      Site Location, Work Scope &amp; Shift Timing *
                    </label>
                    <textarea
                      id="rental-purpose"
                      rows={2}
                      value={purposeNote}
                      onChange={(e) => setPurposeNote(e.target.value)}
                      placeholder="e.g. Plot foundation excavation at Sector 82 Gurugram, 8 AM morning shift dispatch."
                      className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs text-[#202B38] dark:text-slate-100"
                    />
                  </div>

                  {!availabilityCheck.available && (
                    <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/35 border border-red-300 dark:border-red-700/70 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{availabilityCheck.reason}</span>
                    </div>
                  )}

                  {bookingError && (
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      {bookingError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={!availabilityCheck.available || isOwnListing}
                    className="btn-3d-teal w-full py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
                  >
                    {isOwnListing
                      ? 'This Is Your Listing'
                      : 'Review & Submit Machinery Request'}
                  </button>

                  <p className="text-[11px] text-[#202B38]/60 dark:text-slate-400 text-center">
                    Payment unlocks only after the yard owner confirms availability.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
