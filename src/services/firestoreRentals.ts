import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  RentalBooking,
  RentalDispute,
  RentalItem,
  RentalReport,
  RentalReview,
  ResidentVerificationProfile,
} from '../types/marketplace';
import { clampString } from '../utils/marketplaceLogic';
import { sanitizePublicCommunityText } from '../utils/rentalLogic';

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function subscribeRentalItems(
  onData: (items: RentalItem[]) => void
): () => void {
  const q = query(collection(db, 'rentalItems'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items: RentalItem[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: String(d.ownerId ?? ''),
          ownerName: String(d.ownerName ?? 'Resident'),
          ownerVerified: Boolean(d.ownerVerified),
          ownerVerificationLabel:
            d.ownerVerificationLabel === 'Verified Resident'
              ? 'Verified Resident'
              : d.ownerVerificationLabel === 'Pending Admin Approval'
              ? 'Pending Admin Approval'
              : 'Unverified',
          societyName: String(d.societyName ?? ''),
          localityZone: String(d.localityZone ?? ''),
          category: (d.category as RentalItem['category']) ?? 'earthmoving-jcb',
          listingType: d.listingType === 'sale' ? 'sale' : 'rent',
          title: String(d.title ?? ''),
          description: String(d.description ?? ''),
          specsLabel: typeof d.specsLabel === 'string' ? d.specsLabel : undefined,
          operatorAvailable: Boolean(d.operatorAvailable),
          operatorDailyRate:
            typeof d.operatorDailyRate === 'number' ? d.operatorDailyRate : undefined,
          shiftHoursLabel:
            typeof d.shiftHoursLabel === 'string' ? d.shiftHoursLabel : undefined,
          photos: Array.isArray(d.photos) ? (d.photos as string[]) : [],
          condition: (d.condition as RentalItem['condition']) ?? 'Good',
          pricePerDay: Number(d.pricePerDay ?? 0),
          salePrice: typeof d.salePrice === 'number' ? d.salePrice : undefined,
          yearOfManufacture:
            typeof d.yearOfManufacture === 'number'
              ? d.yearOfManufacture
              : undefined,
          hoursLoggedLabel:
            typeof d.hoursLoggedLabel === 'string'
              ? d.hoursLoggedLabel
              : undefined,
          depositAmount: Number(d.depositAmount ?? 0),
          availableFrom: String(d.availableFrom ?? ''),
          availableTo: String(d.availableTo ?? ''),
          blockedDates: Array.isArray(d.blockedDates)
            ? (d.blockedDates as string[])
            : [],
          rules: String(d.rules ?? ''),
          listingStatus:
            (d.listingStatus as RentalItem['listingStatus']) ?? 'Active',
          isSampleCatalog: false,
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'rentalItems');
    }
  );
}

export async function upsertRentalItemInFirestore(
  item: RentalItem
): Promise<void> {
  const itemId = item.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `rentalItems/${itemId}`;
  try {
    await setDoc(
      doc(db, 'rentalItems', itemId),
      {
        id: itemId,
        ownerId: clampString(item.ownerId, 128),
        ownerName: clampString(sanitizePublicCommunityText(item.ownerName), 100),
        ownerVerified: Boolean(item.ownerVerified),
        ownerVerificationLabel: item.ownerVerificationLabel,
        societyName: clampString(sanitizePublicCommunityText(item.societyName), 120),
        localityZone: clampString(sanitizePublicCommunityText(item.localityZone), 140),
        category: item.category,
        listingType: item.listingType === 'sale' ? 'sale' : 'rent',
        title: clampString(sanitizePublicCommunityText(item.title), 140),
        description: clampString(
          sanitizePublicCommunityText(item.description),
          1200
        ),
        ...(item.specsLabel
          ? { specsLabel: clampString(sanitizePublicCommunityText(item.specsLabel), 140) }
          : {}),
        operatorAvailable: Boolean(item.operatorAvailable),
        ...(item.operatorAvailable && item.operatorDailyRate
          ? { operatorDailyRate: Math.max(0, Math.round(item.operatorDailyRate)) }
          : {}),
        ...(item.shiftHoursLabel
          ? { shiftHoursLabel: clampString(item.shiftHoursLabel, 40) }
          : {}),
        photos: item.photos.slice(0, 4),
        condition: item.condition,
        pricePerDay:
          item.listingType === 'sale'
            ? Math.max(0, Math.round(item.pricePerDay || 0))
            : Math.max(10, Math.round(item.pricePerDay)),
        ...(item.listingType === 'sale' && item.salePrice
          ? { salePrice: Math.max(1000, Math.round(item.salePrice)) }
          : {}),
        ...(item.yearOfManufacture
          ? { yearOfManufacture: Math.round(item.yearOfManufacture) }
          : {}),
        ...(item.hoursLoggedLabel
          ? {
              hoursLoggedLabel: clampString(
                sanitizePublicCommunityText(item.hoursLoggedLabel),
                80
              ),
            }
          : {}),
        depositAmount: Math.max(0, Math.round(item.depositAmount)),
        availableFrom: clampString(item.availableFrom, 10),
        availableTo: clampString(item.availableTo, 10),
        blockedDates: item.blockedDates.slice(0, 60),
        rules: clampString(sanitizePublicCommunityText(item.rules), 600),
        listingStatus: item.listingStatus,
        createdAt: item.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteRentalItemInFirestore(itemId: string): Promise<void> {
  const cleanId = itemId.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await deleteDoc(doc(db, 'rentalItems', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `rentalItems/${cleanId}`);
  }
}

export function subscribeRentalBookingsForUser(
  uid: string,
  roleFilter: 'renter' | 'owner',
  onData: (bookings: RentalBooking[]) => void
): () => void {
  const field = roleFilter === 'renter' ? 'renterId' : 'ownerId';
  const q = query(collection(db, 'rentalBookings'), where(field, '==', uid), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items: RentalBooking[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          referenceCode: String(d.referenceCode ?? ''),
          orderType: d.orderType === 'purchase' ? 'purchase' : 'rent',
          itemId: String(d.itemId ?? ''),
          itemTitle: String(d.itemTitle ?? ''),
          itemPhoto: String(d.itemPhoto ?? ''),
          category: (d.category as RentalBooking['category']) ?? 'earthmoving-jcb',
          societyName: String(d.societyName ?? ''),
          localityZone: String(d.localityZone ?? ''),
          ownerId: String(d.ownerId ?? ''),
          ownerName: String(d.ownerName ?? ''),
          ownerVerified: Boolean(d.ownerVerified),
          renterId: String(d.renterId ?? ''),
          renterName: String(d.renterName ?? ''),
          renterVerified: Boolean(d.renterVerified),
          startDate: String(d.startDate ?? ''),
          endDate: String(d.endDate ?? ''),
          daysCount: Number(d.daysCount ?? 1),
          pricePerDay: Number(d.pricePerDay ?? 0),
          salePrice: typeof d.salePrice === 'number' ? d.salePrice : undefined,
          operatorSelected: Boolean(d.operatorSelected),
          operatorDailyRate:
            typeof d.operatorDailyRate === 'number' ? d.operatorDailyRate : undefined,
          operatorSubtotal:
            typeof d.operatorSubtotal === 'number' ? d.operatorSubtotal : undefined,
          rentalSubtotal: Number(d.rentalSubtotal ?? 0),
          depositAmount: Number(d.depositAmount ?? 0),
          totalDueAfterApproval: Number(d.totalDueAfterApproval ?? 0),
          depositStatus:
            (d.depositStatus as RentalBooking['depositStatus']) ??
            'Pending Collection',
          paymentStatus:
            (d.paymentStatus as RentalBooking['paymentStatus']) ?? 'Unpaid',
          status: (d.status as RentalBooking['status']) ?? 'Pending',
          purposeNote: String(d.purposeNote ?? ''),
          handoverBeforePhotoNote:
            typeof d.handoverBeforePhotoNote === 'string'
              ? d.handoverBeforePhotoNote
              : undefined,
          handoverBeforeConditionOk:
            typeof d.handoverBeforeConditionOk === 'boolean'
              ? d.handoverBeforeConditionOk
              : undefined,
          returnAfterPhotoNote:
            typeof d.returnAfterPhotoNote === 'string'
              ? d.returnAfterPhotoNote
              : undefined,
          ownerReturnConfirmed: Boolean(d.ownerReturnConfirmed),
          renterReturnConfirmed: Boolean(d.renterReturnConfirmed),
          reviewSubmitted: Boolean(d.reviewSubmitted),
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'rentalBookings');
    }
  );
}

export async function createRentalBookingInFirestore(
  booking: RentalBooking
): Promise<void> {
  const id = booking.id.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await setDoc(doc(db, 'rentalBookings', id), {
      ...booking,
      id,
      purposeNote: clampString(sanitizePublicCommunityText(booking.purposeNote), 400),
      status: 'Pending',
      paymentStatus: 'Unpaid',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `rentalBookings/${id}`);
  }
}

export async function updateRentalBookingInFirestore(
  bookingId: string,
  patch: Partial<RentalBooking>
): Promise<void> {
  const id = bookingId.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await updateDoc(doc(db, 'rentalBookings', id), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rentalBookings/${id}`);
  }
}

export function subscribeResidentVerification(
  uid: string,
  onData: (profile: ResidentVerificationProfile | null) => void
): () => void {
  return onSnapshot(
    doc(db, 'residentProfiles', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        uid,
        mobileVerified: Boolean(d.mobileVerified),
        mobileNumberMasked:
          typeof d.mobileNumberMasked === 'string'
            ? d.mobileNumberMasked
            : undefined,
        societyName: String(d.societyName ?? ''),
        localityZone: String(d.localityZone ?? ''),
        inviteCodeUsed:
          typeof d.inviteCodeUsed === 'string' ? d.inviteCodeUsed : undefined,
        approvalMethod:
          d.approvalMethod === 'invite-code'
            ? 'invite-code'
            : d.approvalMethod === 'admin-approval'
            ? 'admin-approval'
            : undefined,
        verificationStatus:
          (d.verificationStatus as ResidentVerificationProfile['verificationStatus']) ??
          'Unverified',
        privateUnitHint:
          typeof d.privateUnitHint === 'string' ? d.privateUnitHint : undefined,
        submittedAt: tsToIso(d.submittedAt),
        updatedAt: tsToIso(d.updatedAt),
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, `residentProfiles/${uid}`);
    }
  );
}

export async function upsertResidentVerificationInFirestore(
  profile: ResidentVerificationProfile
): Promise<void> {
  try {
    await setDoc(
      doc(db, 'residentProfiles', profile.uid),
      {
        uid: profile.uid,
        mobileVerified: Boolean(profile.mobileVerified),
        mobileNumberMasked: clampString(profile.mobileNumberMasked ?? '', 24),
        societyName: clampString(profile.societyName, 120),
        localityZone: clampString(profile.localityZone, 140),
        inviteCodeUsed: clampString(profile.inviteCodeUsed ?? '', 32),
        approvalMethod: profile.approvalMethod ?? 'admin-approval',
        verificationStatus: profile.verificationStatus,
        privateUnitHint: clampString(profile.privateUnitHint ?? '', 60),
        submittedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `residentProfiles/${profile.uid}`
    );
  }
}

export function subscribeRentalReviews(
  onData: (reviews: RentalReview[]) => void
): () => void {
  const q = query(collection(db, 'rentalReviews'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            bookingId: String(d.bookingId ?? ''),
            itemId: String(d.itemId ?? ''),
            reviewerId: String(d.reviewerId ?? ''),
            reviewerName: String(d.reviewerName ?? ''),
            societyName: String(d.societyName ?? ''),
            rating: Number(d.rating ?? 5),
            comment: String(d.comment ?? ''),
            createdAt: tsToIso(d.createdAt),
          };
        })
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'rentalReviews');
    }
  );
}

export async function submitRentalReviewInFirestore(
  review: RentalReview
): Promise<void> {
  const id = review.id.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await setDoc(doc(db, 'rentalReviews', id), {
      ...review,
      id,
      comment: clampString(review.comment, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `rentalReviews/${id}`);
  }
}

export async function submitRentalReportInFirestore(
  report: RentalReport
): Promise<void> {
  const id = report.id.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await setDoc(doc(db, 'rentalReports', id), {
      ...report,
      id,
      status: 'Open',
      details: clampString(report.details, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `rentalReports/${id}`);
  }
}

export async function submitRentalDisputeInFirestore(
  dispute: RentalDispute
): Promise<void> {
  const id = dispute.id.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await setDoc(doc(db, 'rentalDisputes', id), {
      ...dispute,
      id,
      status: 'Open',
      evidenceNote: clampString(dispute.evidenceNote, 800),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `rentalDisputes/${id}`);
  }
}

export async function updateRentalDisputeInFirestore(
  disputeId: string,
  patch: Partial<RentalDispute>
): Promise<void> {
  const id = disputeId.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await updateDoc(doc(db, 'rentalDisputes', id), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rentalDisputes/${id}`);
  }
}
