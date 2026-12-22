import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  PauseCircle,
  PlayCircle,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  CustomerAccount,
  PageRoute,
  RentalBooking,
  RentalBookingStatus,
  RentalDispute,
  RentalItem,
  RentalReport,
  RentalReview,
  ResidentVerificationProfile,
} from '../types/marketplace';
import { formatINR } from '../utils/marketplaceLogic';
import {
  computeOwnerRentalEarnings,
  getDisplayMachineryPrice,
  isSaleListing,
} from '../utils/rentalLogic';
import { ListRentalItemModal } from './ListRentalItemModal';
import { SafeImage } from './SafeImage';

interface CommunityRentalsDashboardProps {
  mode: 'customer' | 'owner' | 'admin';
  account: CustomerAccount;
  residentProfile: ResidentVerificationProfile;
  allResidentApplications?: ResidentVerificationProfile[];
  items: RentalItem[];
  bookings: RentalBooking[];
  savedRentalIds: string[];
  reviews: RentalReview[];
  reports: RentalReport[];
  disputes: RentalDispute[];
  isAdminUser: boolean;
  onNavigate: (route: PageRoute) => void;
  onSaveRentalItem: (item: RentalItem) => void;
  onDeleteRentalItem: (itemId: string) => void;
  onToggleSaveRental: (itemId: string) => void;
  onUpdateRentalBooking: (booking: RentalBooking) => void;
  onSubmitRentalReview: (review: RentalReview) => void;
  onCreateRentalDispute: (dispute: RentalDispute) => void;
  onResolveDispute: (
    disputeId: string,
    resolution: 'Resolved - Full Deposit Refunded' | 'Resolved - Partial Deduction' | 'Closed',
    note: string
  ) => void;
  onUpdateReportStatus: (
    reportId: string,
    status: RentalReport['status']
  ) => void;
  onAdminUpdateResidentStatus: (
    uid: string,
    status: ResidentVerificationProfile['verificationStatus']
  ) => void;
}

const BOOKING_STATUS_ORDER: RentalBookingStatus[] = [
  'Pending',
  'Accepted',
  'Rejected',
  'Payment Pending',
  'Confirmed',
  'Active Rental',
  'Returned',
  'Completed',
  'Disputed',
  'Cancelled',
];

export const CommunityRentalsDashboard: React.FC<
  CommunityRentalsDashboardProps
> = ({
  mode,
  account,
  residentProfile,
  allResidentApplications = [],
  items,
  bookings,
  savedRentalIds,
  reviews,
  reports,
  disputes,
  isAdminUser,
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
}) => {
  const [customerView, setCustomerView] = useState<
    'all' | 'requests' | 'active' | 'history' | 'saved'
  >('all');
  const [listModalOpen, setListModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RentalItem | null>(null);

  const [handoverNoteMap, setHandoverNoteMap] = useState<
    Record<string, string>
  >({});
  const [returnNoteMap, setReturnNoteMap] = useState<Record<string, string>>(
    {}
  );

  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const [disputeBooking, setDisputeBooking] = useState<RentalBooking | null>(
    null
  );
  const [disputeReason, setDisputeReason] = useState(
    'Item returned with physical damage'
  );
  const [disputeClaim, setDisputeClaim] = useState('0');
  const [disputeEvidence, setDisputeEvidence] = useState('');

  const [adminUnlockDemo, setAdminUnlockDemo] = useState(false);
  const [adminDisputeNote, setAdminDisputeNote] = useState<
    Record<string, string>
  >({});

  const myCustomerBookings = useMemo(
    () => bookings.filter((b) => b.renterId === account.id),
    [bookings, account.id]
  );

  const returnReminders = useMemo(
    () =>
      myCustomerBookings.filter(
        (b) =>
          b.orderType !== 'purchase' &&
          ['Confirmed', 'Active Rental', 'Returned'].includes(b.status)
      ),
    [myCustomerBookings]
  );

  const filteredCustomerBookings = useMemo(() => {
    if (customerView === 'requests') {
      return myCustomerBookings.filter((b) =>
        ['Pending', 'Accepted', 'Payment Pending'].includes(b.status)
      );
    }
    if (customerView === 'active') {
      return myCustomerBookings.filter((b) =>
        ['Confirmed', 'Active Rental', 'Returned'].includes(b.status)
      );
    }
    if (customerView === 'history') {
      return myCustomerBookings.filter((b) =>
        ['Completed', 'Rejected', 'Cancelled', 'Disputed'].includes(b.status)
      );
    }
    return myCustomerBookings;
  }, [myCustomerBookings, customerView]);

  const savedRentalItems = useMemo(
    () => items.filter((i) => savedRentalIds.includes(i.id)),
    [items, savedRentalIds]
  );

  const myListedItems = useMemo(
    () => items.filter((i) => i.ownerId === account.id),
    [items, account.id]
  );

  const ownerBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.ownerId === account.id ||
          myListedItems.some((item) => item.id === b.itemId)
      ),
    [bookings, account.id, myListedItems]
  );

  const ownerEarnings = useMemo(
    () => computeOwnerRentalEarnings(ownerBookings, account.id, disputes),
    [ownerBookings, account.id, disputes]
  );

  const handlePrototypePayment = (bk: RentalBooking) => {
    onUpdateRentalBooking({
      ...bk,
      status: 'Confirmed',
      paymentStatus: 'Prototype Paid',
      depositStatus:
        bk.depositAmount > 0 ? 'Held (Prototype)' : 'None Required',
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCancelRental = (bk: RentalBooking) => {
    onUpdateRentalBooking({
      ...bk,
      status: 'Cancelled',
      updatedAt: new Date().toISOString(),
    });
  };

  const handleOwnerDecision = (
    bk: RentalBooking,
    decision: 'Payment Pending' | 'Rejected'
  ) => {
    onUpdateRentalBooking({
      ...bk,
      status: decision,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleStartHandover = (bk: RentalBooking) => {
    const note = (
      handoverNoteMap[bk.id] ||
      'Before-handover condition photo checked by owner & renter.'
    ).trim();
    onUpdateRentalBooking({
      ...bk,
      status: 'Active Rental',
      handoverBeforePhotoNote: note,
      handoverBeforeConditionOk: true,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleMarkReturned = (bk: RentalBooking) => {
    const note = (
      returnNoteMap[bk.id] || 'After-return condition photo logged at handover.'
    ).trim();
    onUpdateRentalBooking({
      ...bk,
      status: 'Returned',
      returnAfterPhotoNote: note,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleConfirmCondition = (
    bk: RentalBooking,
    party: 'owner' | 'renter'
  ) => {
    const ownerOk = party === 'owner' ? true : Boolean(bk.ownerReturnConfirmed);
    const renterOk =
      party === 'renter' ? true : Boolean(bk.renterReturnConfirmed);
    const bothConfirmed = ownerOk && renterOk;

    onUpdateRentalBooking({
      ...bk,
      ownerReturnConfirmed: ownerOk,
      renterReturnConfirmed: renterOk,
      status: bothConfirmed ? 'Completed' : 'Returned',
      depositStatus: bothConfirmed
        ? bk.depositAmount > 0
          ? 'Refunded'
          : 'None Required'
        : bk.depositStatus,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRaiseDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeBooking) return;
    const isOwner = disputeBooking.ownerId === account.id;
    const dispute: RentalDispute = {
      id: `disp-${Date.now()}`,
      bookingId: disputeBooking.id,
      bookingRef: disputeBooking.referenceCode,
      itemId: disputeBooking.itemId,
      itemTitle: disputeBooking.itemTitle,
      raisedByUid: account.id,
      raisedByName: account.name.replace(' (Demo User)', ''),
      raisedByRole: isOwner ? 'owner' : 'renter',
      reason: disputeReason,
      claimAmount: Math.min(
        disputeBooking.depositAmount,
        Math.max(0, Number(disputeClaim || 0))
      ),
      evidenceNote:
        disputeEvidence.trim() ||
        'Condition mismatch documented against handover record.',
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
    onCreateRentalDispute(dispute);
    onUpdateRentalBooking({
      ...disputeBooking,
      status: 'Disputed',
      depositStatus: 'Dispute Hold',
      updatedAt: new Date().toISOString(),
    });
    setDisputeBooking(null);
    setDisputeEvidence('');
  };

  const handlePublishRentalReview = (bk: RentalBooking) => {
    if (bk.status !== 'Completed') return;
    if (reviewComment.trim().length < 5) return;
    onSubmitRentalReview({
      id: `rrev-${Date.now()}`,
      bookingId: bk.id,
      itemId: bk.itemId,
      reviewerId: account.id,
      reviewerName: account.name.replace(' (Demo User)', ''),
      societyName: bk.societyName,
      rating: reviewRating,
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString(),
    });
    onUpdateRentalBooking({
      ...bk,
      reviewSubmitted: true,
      updatedAt: new Date().toISOString(),
    });
    setReviewBookingId(null);
    setReviewComment('');
  };

  /* ==========================
   * 1. CUSTOMER RENTAL VIEW
   * ========================== */
  if (mode === 'customer') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#0E2440] dark:text-white">
              Self Help · Machinery &amp; Tool Bookings
            </h2>
            <p className="text-xs sm:text-sm text-[#202B38]/75 dark:text-slate-300">
              Track machinery requests, complete prototype payment after yard approval, confirm return condition, and review completed shifts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'rentals' })}
            className="btn-3d-teal px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer shrink-0"
          >
            Browse Machinery
          </button>
        </div>

        {/* Return Reminders */}
        {returnReminders.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-50/85 dark:bg-amber-950/35 border border-[#E06D22]/30 flex items-start gap-3 text-xs sm:text-sm text-[#0E2440] dark:text-amber-200">
            <Bell className="w-4 h-4 text-[#E06D22] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Return Reminders:</strong>{' '}
              {returnReminders
                .map(
                  (r) =>
                    `${r.itemTitle} (return by ${r.endDate} · ${r.status})`
                )
                .join(' | ')}
            </div>
          </div>
        )}

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${myCustomerBookings.length})` },
            {
              id: 'requests',
              label: `Rental Requests (${
                myCustomerBookings.filter((b) =>
                  ['Pending', 'Accepted', 'Payment Pending'].includes(b.status)
                ).length
              })`,
            },
            {
              id: 'active',
              label: `Active Rentals (${
                myCustomerBookings.filter((b) =>
                  ['Confirmed', 'Active Rental', 'Returned'].includes(b.status)
                ).length
              })`,
            },
            {
              id: 'history',
              label: `Booking History (${
                myCustomerBookings.filter((b) =>
                  ['Completed', 'Rejected', 'Cancelled', 'Disputed'].includes(
                    b.status
                  )
                ).length
              })`,
            },
            { id: 'saved', label: `Saved Items (${savedRentalItems.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setCustomerView(
                  tab.id as 'all' | 'requests' | 'active' | 'history' | 'saved'
                )
              }
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                customerView === tab.id
                  ? 'btn-3d-navy text-white'
                  : 'btn-3d-surface text-[#202B38]/80 dark:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {customerView === 'saved' ? (
          savedRentalItems.length === 0 ? (
            <div className="card-3d rounded-2xl p-8 text-center text-sm text-[#202B38]/75 dark:text-slate-300">
              No saved community rental items yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedRentalItems.map((item) => (
                <div
                  key={item.id}
                  className="card-3d rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div className="h-40 w-full">
                    <SafeImage
                      src={item.photos[0]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="font-bold text-sm text-[#0E2440] dark:text-white line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#202B38]/70 dark:text-slate-300">
                      {formatINR(getDisplayMachineryPrice(item))}{' '}
                      {isSaleListing(item) ? '· For Sale' : '/ day'} · {item.societyName}
                    </p>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ name: 'rental-detail', id: item.id })
                        }
                        className="btn-3d-navy flex-1 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer"
                      >
                        View Item
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSaveRental(item.id)}
                        className="btn-3d-surface px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0E2440] dark:text-slate-100 cursor-pointer"
                      >
                        <Bookmark className="w-3.5 h-3.5 fill-[#E06D22] text-[#E06D22]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : filteredCustomerBookings.length === 0 ? (
          <div className="card-3d rounded-2xl p-10 text-center space-y-3">
            <p className="text-base font-bold text-[#0E2440] dark:text-white">
              No rental bookings in this view yet
            </p>
            <p className="text-sm text-[#202B38]/70 dark:text-slate-300">
              Explore neighbourhood items to submit your first community rental request.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'rentals' })}
              className="btn-3d-navy px-5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            >
              Explore Self Help
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCustomerBookings.map((bk) => {
              const canReview =
                bk.status === 'Completed' &&
                !bk.reviewSubmitted &&
                !reviews.some((r) => r.bookingId === bk.id);
              return (
                <article
                  key={bk.id}
                  className="card-3d rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <SafeImage
                        src={bk.itemPhoto}
                        alt={bk.itemTitle}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-[#0E2440] dark:text-white">
                            {bk.referenceCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#0E76BD] dark:text-[#5BA8DF]">
                            {bk.status}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#202B38]/65 dark:text-slate-400">
                            Payment: {bk.paymentStatus}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#0E2440] dark:text-white">
                          {bk.itemTitle}
                        </h3>
                        <p className="text-xs text-[#202B38]/75 dark:text-slate-300 tabular-nums">
                          {bk.orderType === 'purchase'
                            ? `Purchase Inquiry · Yard Inspection: ${bk.startDate} · ${bk.societyName} (${bk.localityZone})`
                            : `${bk.startDate} to ${bk.endDate} (${bk.daysCount} ${
                                bk.daysCount === 1 ? 'shift' : 'shifts'
                              }) · ${
                                bk.operatorSelected
                                  ? 'With Certified Operator'
                                  : 'Machine-Only'
                              } · ${bk.societyName} (${bk.localityZone})`}
                        </p>
                      </div>
                    </div>

                    <div className="text-left md:text-right text-xs space-y-0.5 shrink-0">
                      <div className="font-bold text-sm text-[#0E2440] dark:text-white tabular-nums">
                        {bk.orderType === 'purchase'
                          ? `Sale Quote: ${formatINR(bk.salePrice ?? bk.rentalSubtotal)}`
                          : `Rental: ${formatINR(bk.rentalSubtotal)}`}
                      </div>
                      <div className="text-[#202B38]/70 dark:text-slate-300 tabular-nums">
                        {bk.orderType === 'purchase'
                          ? 'Inspection & RC Check Flow'
                          : `Deposit: ${formatINR(bk.depositAmount)} (${bk.depositStatus})`}
                      </div>
                    </div>
                  </div>

                  {/* Lifecycle Stage Indicator */}
                  <div className="text-[11px] text-[#202B38]/65 dark:text-slate-400 flex flex-wrap gap-x-2 gap-y-1">
                    <span>
                      Stages:{' '}
                      {BOOKING_STATUS_ORDER.filter(
                        (s) => s === bk.status || s === 'Pending' || s === 'Completed'
                      ).join(' · ')}
                    </span>
                    {bk.handoverBeforePhotoNote && (
                      <span>· Pre-handover: {bk.handoverBeforePhotoNote}</span>
                    )}
                    {bk.returnAfterPhotoNote && (
                      <span>· Return note: {bk.returnAfterPhotoNote}</span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#0E2440]/10 dark:border-slate-700">
                    {(bk.status === 'Accepted' ||
                      bk.status === 'Payment Pending') && (
                      <button
                        type="button"
                        onClick={() => handlePrototypePayment(bk)}
                        className="btn-3d-teal px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                      >
                        Complete Payment (Prototype Flow ·{' '}
                        {formatINR(bk.totalDueAfterApproval)})
                      </button>
                    )}

                    {['Pending', 'Accepted', 'Payment Pending'].includes(
                      bk.status
                    ) && (
                      <button
                        type="button"
                        onClick={() => handleCancelRental(bk)}
                        className="px-3.5 py-2 rounded-xl border border-red-300 dark:border-red-700/70 text-xs font-semibold text-red-700 dark:text-red-300 cursor-pointer"
                      >
                        Cancel Request
                      </button>
                    )}

                    {bk.status === 'Active Rental' && (
                      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <input
                          type="text"
                          value={returnNoteMap[bk.id] || ''}
                          onChange={(e) =>
                            setReturnNoteMap((p) => ({
                              ...p,
                              [bk.id]: e.target.value,
                            }))
                          }
                          placeholder="Return photo / condition note..."
                          className="px-3 py-1.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleMarkReturned(bk)}
                          className="btn-3d-navy px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                        >
                          Mark Item Returned
                        </button>
                      </div>
                    )}

                    {bk.status === 'Returned' && !bk.renterReturnConfirmed && (
                      <button
                        type="button"
                        onClick={() => handleConfirmCondition(bk, 'renter')}
                        className="btn-3d-teal px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                      >
                        Confirm Clean Return &amp; Deposit Release
                      </button>
                    )}

                    {bk.status === 'Returned' && bk.renterReturnConfirmed && !bk.ownerReturnConfirmed && (
                      <span className="text-xs font-semibold text-[#0D8A7E] dark:text-[#5BA8DF]">
                        ✓ Your return confirmation logged — awaiting owner confirmation
                      </span>
                    )}

                    {['Active Rental', 'Returned'].includes(bk.status) && (
                      <button
                        type="button"
                        onClick={() => setDisputeBooking(bk)}
                        className="btn-3d-surface px-3.5 py-2 rounded-xl text-xs font-semibold text-[#E06D22] cursor-pointer"
                      >
                        Raise Issue / Dispute
                      </button>
                    )}

                    {canReview && (
                      <button
                        type="button"
                        onClick={() =>
                          setReviewBookingId(
                            reviewBookingId === bk.id ? null : bk.id
                          )
                        }
                        className="btn-3d-amber px-4 py-2 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Write Verified Review</span>
                      </button>
                    )}
                  </div>

                  {reviewBookingId === bk.id && (
                    <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0E2440] dark:text-white">
                          Review Completed Rental
                        </span>
                        <select
                          value={reviewRating}
                          onChange={(e) =>
                            setReviewRating(Number(e.target.value))
                          }
                          className="px-2.5 py-1 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs"
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} ★
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share honest feedback about item condition and handover..."
                        className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handlePublishRentalReview(bk)}
                        className="btn-3d-navy px-4 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer"
                      >
                        Publish Verified Review
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Dispute Modal */}
        {disputeBooking && (
          <div
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <form
              onSubmit={handleRaiseDisputeSubmit}
              className="w-full max-w-md card-3d rounded-2xl p-6 space-y-4 bg-white dark:bg-[#0F1D32]"
            >
              <h3 className="text-base font-bold text-[#0E2440] dark:text-white">
                Documented Dispute · {disputeBooking.referenceCode}
              </h3>
              <p className="text-xs text-[#202B38]/75 dark:text-slate-300">
                Security deposits are held safely under dispute lock until reviewed and resolved by Admin.
              </p>
              <input
                type="text"
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs"
                placeholder="Reason for dispute"
              />
              <textarea
                rows={3}
                required
                value={disputeEvidence}
                onChange={(e) => setDisputeEvidence(e.target.value)}
                placeholder="Describe before/after condition evidence..."
                className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDisputeBooking(null)}
                  className="btn-3d-surface px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-3d-amber px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                >
                  Submit Dispute
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  /* ==========================
   * 2. OWNER RENTAL VIEW
   * ========================== */
  if (mode === 'owner') {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#0E2440] dark:text-white">
              Self Help · Fleet &amp; Yard Owner Dashboard
            </h2>
            <p className="text-xs sm:text-sm text-[#202B38]/75 dark:text-slate-300">
              Manage your listed machines, approve/reject shift requests, log dispatch condition photos, and track real earnings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setListModalOpen(true);
            }}
            className="btn-3d-teal px-4 py-2.5 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>List Machinery / Tool</span>
          </button>
        </div>

        {/* Real Computed Earnings Cards (No Fake Data) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card-3d rounded-2xl p-5">
            <span className="text-xs text-[#202B38]/65 dark:text-slate-400 flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[#0D8A7E]" aria-hidden="true" />
              Actual Rental Earnings
            </span>
            <p className="text-2xl font-bold text-[#0E2440] dark:text-white tabular-nums mt-1">
              {formatINR(ownerEarnings.totalEarned)}
            </p>
            <span className="text-[11px] text-[#202B38]/60 dark:text-slate-400">
              Computed strictly from completed rentals
            </span>
          </div>
          <div className="card-3d rounded-2xl p-5">
            <span className="text-xs text-[#202B38]/65 dark:text-slate-400">
              Completed Rentals
            </span>
            <p className="text-2xl font-bold text-[#0E2440] dark:text-white tabular-nums mt-1">
              {ownerEarnings.completedCount}
            </p>
          </div>
          <div className="card-3d rounded-2xl p-5">
            <span className="text-xs text-[#202B38]/65 dark:text-slate-400">
              Active / Handover Rentals
            </span>
            <p className="text-2xl font-bold text-[#0E2440] dark:text-white tabular-nums mt-1">
              {ownerEarnings.activeCount}
            </p>
          </div>
        </div>

        {/* My Listed Items */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-[#0E2440] dark:text-white">
            My Listed Machinery &amp; Tools ({myListedItems.length})
          </h3>
          {myListedItems.length === 0 ? (
            <div className="card-3d rounded-2xl p-8 text-center text-sm text-[#202B38]/75 dark:text-slate-300">
              You have not listed any machinery or tools yet. Click &ldquo;List Machinery / Tool&rdquo; above to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myListedItems.map((item) => (
                <div
                  key={item.id}
                  className="card-3d rounded-2xl p-4 flex gap-4 items-start"
                >
                  <SafeImage
                    src={item.photos[0]}
                    alt={item.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-[#0E2440] dark:text-white">
                        {item.title}
                      </h4>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F6FAFD] dark:bg-[#13233B] text-[#0E76BD] dark:text-[#5BA8DF]">
                        {item.listingStatus}
                      </span>
                    </div>
                    <p className="text-xs text-[#202B38]/70 dark:text-slate-300 tabular-nums">
                      {isSaleListing(item)
                        ? `For Sale: ${formatINR(getDisplayMachineryPrice(item))}${
                            item.yearOfManufacture ? ` · ${item.yearOfManufacture} Model` : ''
                          }`
                        : `${formatINR(item.pricePerDay)}/day · Deposit ${formatINR(item.depositAmount)}`}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          setListModalOpen(true);
                        }}
                        className="btn-3d-surface px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" aria-hidden="true" />
                        Edit
                      </button>
                      {item.listingStatus !== 'Suspended' && (
                        <button
                          type="button"
                          onClick={() =>
                            onSaveRentalItem({
                              ...item,
                              listingStatus:
                                item.listingStatus === 'Active'
                                  ? 'Paused'
                                  : 'Active',
                              updatedAt: new Date().toISOString(),
                            })
                          }
                          className="btn-3d-surface px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {item.listingStatus === 'Active' ? (
                            <>
                              <PauseCircle className="w-3 h-3" aria-hidden="true" />
                              Pause
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-3 h-3" aria-hidden="true" />
                              Resume
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteRentalItem(item.id)}
                        className="px-2.5 py-1 rounded-lg border border-red-300 dark:border-red-700/70 text-xs font-semibold text-red-600 dark:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Owner Incoming Requests & Handover Controls */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-[#0E2440] dark:text-white">
            Rental Requests &amp; Active Handovers ({ownerBookings.length})
          </h3>
          {ownerBookings.length === 0 ? (
            <div className="card-3d rounded-2xl p-8 text-center text-sm text-[#202B38]/75 dark:text-slate-300">
              No rental requests received for your items yet.
            </div>
          ) : (
            <div className="space-y-4">
              {ownerBookings.map((bk) => (
                <article
                  key={bk.id}
                  className="card-3d rounded-2xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono font-bold text-[#0E2440] dark:text-white">
                        {bk.referenceCode} ·{' '}
                        <span className="text-[#0E76BD] dark:text-[#5BA8DF]">
                          {bk.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-base text-[#0E2440] dark:text-white">
                        {bk.itemTitle} — {bk.orderType === 'purchase' ? 'Buyer' : 'Renter'}: {bk.renterName}
                      </h4>
                      <p className="text-xs text-[#202B38]/75 dark:text-slate-300 tabular-nums">
                        {bk.orderType === 'purchase'
                          ? `Yard Inspection: ${bk.startDate} · Outright Sale Quote ${formatINR(
                              bk.salePrice ?? bk.rentalSubtotal
                            )}`
                          : `${bk.startDate} to ${bk.endDate} (${bk.daysCount} ${
                              bk.daysCount === 1 ? 'shift' : 'shifts'
                            }) · ${
                              bk.operatorSelected ? 'With Operator' : 'Machine-Only'
                            } · Rental ${formatINR(bk.rentalSubtotal)} · Deposit ${formatINR(
                              bk.depositAmount
                            )} (${bk.depositStatus})`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0E2440]/10 dark:border-slate-700">
                    {bk.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleOwnerDecision(bk, 'Payment Pending')
                          }
                          className="btn-3d-teal px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                        >
                          Accept Request
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOwnerDecision(bk, 'Rejected')}
                          className="px-3.5 py-2 rounded-xl border border-red-300 dark:border-red-700/70 text-xs font-semibold text-red-700 dark:text-red-300 cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {bk.status === 'Confirmed' && (
                      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <input
                          type="text"
                          value={handoverNoteMap[bk.id] || ''}
                          onChange={(e) =>
                            setHandoverNoteMap((p) => ({
                              ...p,
                              [bk.id]: e.target.value,
                            }))
                          }
                          placeholder="Pre-handover photo / condition note..."
                          className="px-3 py-1.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleStartHandover(bk)}
                          className="btn-3d-navy px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm Handover &amp; Start Rental
                        </button>
                      </div>
                    )}

                    {bk.status === 'Returned' && !bk.ownerReturnConfirmed && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleConfirmCondition(bk, 'owner')}
                          className="btn-3d-teal px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm Clean Return (Refund Deposit)
                        </button>
                        <button
                          type="button"
                          onClick={() => setDisputeBooking(bk)}
                          className="btn-3d-amber px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                        >
                          Report Damage &amp; Open Dispute
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <ListRentalItemModal
          isOpen={listModalOpen}
          onClose={() => {
            setListModalOpen(false);
            setEditingItem(null);
          }}
          account={account}
          residentProfile={residentProfile}
          existingItem={editingItem}
          onSaveItem={onSaveRentalItem}
        />

        {disputeBooking && (
          <div
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <form
              onSubmit={handleRaiseDisputeSubmit}
              className="w-full max-w-md card-3d rounded-2xl p-6 space-y-4 bg-white dark:bg-[#0F1D32]"
            >
              <h3 className="text-base font-bold text-[#0E2440] dark:text-white">
                Owner Damage Claim · {disputeBooking.referenceCode}
              </h3>
              <p className="text-xs text-[#202B38]/75 dark:text-slate-300">
                Deposits cannot be auto-deducted. Submit claim details and evidence for Kaamify Community Admin review.
              </p>
              <input
                type="number"
                min={0}
                max={disputeBooking.depositAmount}
                value={disputeClaim}
                onChange={(e) => setDisputeClaim(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs"
                placeholder="Proposed repair/claim amount (₹)"
              />
              <textarea
                rows={3}
                required
                value={disputeEvidence}
                onChange={(e) => setDisputeEvidence(e.target.value)}
                placeholder="Document specific damage compared to pre-handover photo..."
                className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDisputeBooking(null)}
                  className="btn-3d-surface px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-3d-amber px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                >
                  Open Documented Dispute
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  /* ==========================
   * 3. ADMIN MANAGEMENT VIEW
   * ========================== */
  const hasAdminAccess = isAdminUser || adminUnlockDemo;

  if (!hasAdminAccess) {
    return (
      <div className="card-3d rounded-2xl p-8 max-w-2xl space-y-4">
        <div className="flex items-center gap-2.5 text-[#0E2440] dark:text-white">
          <ShieldAlert className="w-6 h-6 text-[#E06D22]" aria-hidden="true" />
          <h2 className="text-xl font-bold">
            Community Rentals Admin Moderation (RBAC Protected)
          </h2>
        </div>
        <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
          Role-based access control restricts listing suspension, dispute resolution, and resident approvals to verified Kaamify Administrators.
        </p>
        {account.authMode === 'guest-demo' && (
          <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] space-y-3 text-xs">
            <p className="text-[#202B38]/80 dark:text-slate-300">
              In guest browser prototype mode, you can preview the Admin Moderation queue locally (production Firebase writes enforce real Admin email / custom claim rules).
            </p>
            <button
              type="button"
              onClick={() => setAdminUnlockDemo(true)}
              className="btn-3d-navy px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            >
              Preview Prototype Admin Console
            </button>
          </div>
        )}
      </div>
    );
  }

  const pendingResidents = allResidentApplications.filter(
    (r) => r.verificationStatus === 'Pending Admin Approval'
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0E2440] dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0D8A7E]" aria-hidden="true" />
            Community Rentals · Admin Management
          </h2>
          <p className="text-xs sm:text-sm text-[#202B38]/75 dark:text-slate-300">
            Moderate listings, inspect flagged reports, resolve deposit disputes, approve society residents, and audit actual transactions.
          </p>
        </div>
      </div>

      {/* Actual Transaction Summary (Zero Fake Metrics) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Listings', value: items.length },
          { label: 'Open Reports', value: reports.filter((r) => r.status === 'Open').length },
          { label: 'Open Disputes', value: disputes.filter((d) => d.status === 'Open').length },
          { label: 'Rental Transactions', value: bookings.length },
        ].map((stat) => (
          <div key={stat.label} className="card-3d rounded-2xl p-4">
            <span className="text-xs text-[#202B38]/65 dark:text-slate-400">
              {stat.label}
            </span>
            <p className="text-2xl font-bold text-[#0E2440] dark:text-white tabular-nums mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Community Resident Approvals */}
      <section className="card-3d rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold text-[#0E2440] dark:text-white">
          Resident Society Approvals ({pendingResidents.length} pending)
        </h3>
        {pendingResidents.length === 0 ? (
          <p className="text-xs text-[#202B38]/70 dark:text-slate-400">
            No pending community verification requests right now.
          </p>
        ) : (
          <div className="space-y-2.5">
            {pendingResidents.map((res) => (
              <div
                key={res.uid}
                className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <strong>{res.societyName}</strong> · {res.localityZone} (Mobile OTP:{' '}
                  {res.mobileVerified ? 'Verified' : 'No'})
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAdminUpdateResidentStatus(res.uid, 'Verified Resident')
                    }
                    className="btn-3d-teal px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer"
                  >
                    Approve Resident
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAdminUpdateResidentStatus(res.uid, 'Unverified')
                    }
                    className="px-3 py-1.5 rounded-lg border border-red-300 text-red-600 font-semibold cursor-pointer"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Disputes Management */}
      <section className="card-3d rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold text-[#0E2440] dark:text-white flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#E06D22]" aria-hidden="true" />
          Deposit &amp; Condition Disputes ({disputes.length})
        </h3>
        {disputes.length === 0 ? (
          <p className="text-xs text-[#202B38]/70 dark:text-slate-400">
            No rental disputes logged.
          </p>
        ) : (
          <div className="space-y-3">
            {disputes.map((d) => (
              <div
                key={d.id}
                className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] space-y-2 text-xs"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <strong className="text-[#0E2440] dark:text-white">
                    {d.bookingRef} · {d.itemTitle} ({d.status})
                  </strong>
                  <span className="tabular-nums font-semibold">
                    Claimed: {formatINR(d.claimAmount)}
                  </span>
                </div>
                <p className="text-[#202B38]/80 dark:text-slate-300">
                  Raised by {d.raisedByName} ({d.raisedByRole}): {d.reason} —{' '}
                  {d.evidenceNote}
                </p>
                {d.status === 'Open' && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={adminDisputeNote[d.id] || ''}
                      onChange={(e) =>
                        setAdminDisputeNote((p) => ({
                          ...p,
                          [d.id]: e.target.value,
                        }))
                      }
                      placeholder="Resolution audit note..."
                      className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onResolveDispute(
                          d.id,
                          'Resolved - Full Deposit Refunded',
                          adminDisputeNote[d.id] ||
                            'Full deposit refunded after review.'
                        )
                      }
                      className="btn-3d-teal px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer"
                    >
                      Refund Full Deposit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onResolveDispute(
                          d.id,
                          'Resolved - Partial Deduction',
                          adminDisputeNote[d.id] ||
                            'Documented repair deduction approved.'
                        )
                      }
                      className="btn-3d-amber px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer"
                    >
                      Approve Partial Deduction
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reported Items */}
      <section className="card-3d rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold text-[#0E2440] dark:text-white">
          Reported Items ({reports.length})
        </h3>
        {reports.length === 0 ? (
          <p className="text-xs text-[#202B38]/70 dark:text-slate-400">
            No item reports submitted.
          </p>
        ) : (
          <div className="space-y-2.5">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="p-3.5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <strong className="text-[#0E2440] dark:text-white">
                    {rep.itemTitle}
                  </strong>{' '}
                  ({rep.status}) — {rep.reason}: {rep.details}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = items.find((i) => i.id === rep.itemId);
                      if (target) {
                        onSaveRentalItem({
                          ...target,
                          listingStatus: 'Suspended',
                          updatedAt: new Date().toISOString(),
                        });
                      }
                      onUpdateReportStatus(rep.id, 'Action Taken');
                    }}
                    className="px-3 py-1 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
                  >
                    Suspend Listing
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateReportStatus(rep.id, 'Dismissed')}
                    className="btn-3d-surface px-3 py-1 rounded-lg font-semibold cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Manage Rental Listings & Actual Transactions */}
      <section className="card-3d rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold text-[#0E2440] dark:text-white flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-[#0E76BD]" aria-hidden="true" />
          Manage Listings ({items.length})
        </h3>
        <div className="divide-y divide-[#0E2440]/10 dark:divide-slate-700 text-xs">
          {items.map((item) => (
            <div
              key={item.id}
              className="py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <strong className="text-[#0E2440] dark:text-white">
                  {item.title}
                </strong>{' '}
                · {item.societyName} ·{' '}
                <span className="font-semibold">{item.listingStatus}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSaveRentalItem({
                      ...item,
                      listingStatus:
                        item.listingStatus === 'Suspended'
                          ? 'Active'
                          : 'Suspended',
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  className="btn-3d-surface px-3 py-1 rounded-lg font-semibold cursor-pointer"
                >
                  {item.listingStatus === 'Suspended'
                    ? 'Restore Active'
                    : 'Suspend'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRentalItem(item.id)}
                  className="px-2.5 py-1 rounded-lg border border-red-300 text-red-600 font-semibold cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Real Rental Activity Ledger */}
      <section className="card-3d rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold text-[#0E2440] dark:text-white flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0D8A7E]" aria-hidden="true" />
          Actual Rental Activity &amp; Transaction Records ({bookings.length})
        </h3>
        {bookings.length === 0 ? (
          <p className="text-xs text-[#202B38]/70 dark:text-slate-400">
            No rental booking transactions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#0E2440]/10 dark:border-slate-700 text-[#202B38]/65 dark:text-slate-400">
                  <th className="py-2 pr-3">Ref</th>
                  <th className="py-2 pr-3">Item</th>
                  <th className="py-2 pr-3">Renter → Owner</th>
                  <th className="py-2 pr-3">Fee / Deposit</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0E2440]/8 dark:divide-slate-800">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2 pr-3 font-mono">{b.referenceCode}</td>
                    <td className="py-2 pr-3">{b.itemTitle}</td>
                    <td className="py-2 pr-3">
                      {b.renterName} → {b.ownerName}
                    </td>
                    <td className="py-2 pr-3 tabular-nums">
                      {formatINR(b.rentalSubtotal)} / {formatINR(b.depositAmount)}
                    </td>
                    <td className="py-2 pr-3 font-semibold">{b.status}</td>
                    <td className="py-2 flex flex-wrap gap-1.5">
                      {b.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleOwnerDecision(b, 'Payment Pending')
                            }
                            className="px-2.5 py-1 rounded bg-[#0D8A7E] text-white font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOwnerDecision(b, 'Rejected')}
                            className="px-2.5 py-1 rounded border border-red-300 text-red-600 font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {b.status === 'Confirmed' && (
                        <button
                          type="button"
                          onClick={() => handleStartHandover(b)}
                          className="px-2.5 py-1 rounded bg-[#0E2440] text-white font-semibold cursor-pointer"
                        >
                          Start Rental
                        </button>
                      )}
                      {b.status === 'Returned' && !b.ownerReturnConfirmed && (
                        <button
                          type="button"
                          onClick={() => handleConfirmCondition(b, 'owner')}
                          className="px-2.5 py-1 rounded bg-[#0D8A7E] text-white font-semibold cursor-pointer"
                        >
                          Confirm Owner Return
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
