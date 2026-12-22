import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AiChatEntry,
  BookingRecord,
  CustomerAccount,
  DemoReview,
  SavedAddress,
  SearchHistoryEntry,
  SlotLockRecord,
} from '../types/marketplace';
import { buildSlotLockKey } from '../utils/delhiNcrLocations';
import { clampString } from '../utils/marketplaceLogic';

/* ================================
 * Firebase Authentication Helpers
 * ================================ */

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const trimmedName = name.trim();
  if (trimmedName) {
    await updateProfile(cred.user, { displayName: trimmedName });
  }
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // Non-fatal: user can click resend verification email in UI
  }
  return cred.user;
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('No signed-in user to send verification email to.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function reloadCurrentUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await reload(auth.currentUser);
  // Force token refresh so Firestore rules see updated email_verified claim immediately
  await auth.currentUser.getIdToken(true);
  return auth.currentUser;
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

export const signOutCurrentUser = signOutGoogle;

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function optionalTsToIso(val: unknown): string | undefined {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val.trim()) return val;
  return undefined;
}

/* ================================
 * User Profile & Favorites Sync
 * ================================ */

export interface SyncedUserProfile extends Partial<CustomerAccount> {
  savedProIds?: string[];
  savedServiceSlugs?: string[];
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: SyncedUserProfile | null) => void
): () => void {
  const ref = doc(db, 'users', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        id: uid,
        name: typeof d.name === 'string' ? d.name : '',
        email: typeof d.email === 'string' ? d.email : '',
        mobile: typeof d.mobile === 'string' ? d.mobile : '',
        city: typeof d.city === 'string' ? d.city : 'New Delhi',
        defaultArea: typeof d.defaultArea === 'string' ? d.defaultArea : '',
        savedProIds: Array.isArray(d.savedProIds) ? (d.savedProIds as string[]) : [],
        savedServiceSlugs: Array.isArray(d.savedServiceSlugs)
          ? (d.savedServiceSlugs as string[])
          : [],
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }
  );
}

export async function upsertUserProfile(
  uid: string,
  account: CustomerAccount,
  savedProIds: string[],
  savedServiceSlugs: string[] = []
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        uid,
        name: clampString(account.name || 'Kaamify Member', 100),
        email: clampString(account.email || 'user@example.com', 160),
        mobile: clampString(account.mobile || '', 20),
        city: clampString(account.city || 'New Delhi', 60),
        defaultArea: clampString(account.defaultArea || '', 100),
        savedProIds: savedProIds.slice(0, 50),
        savedServiceSlugs: savedServiceSlugs.slice(0, 55),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/* ================================
 * Saved Delhi NCR Addresses CRUD
 * ================================ */

export function subscribeSavedAddresses(
  uid: string,
  onData: (addresses: SavedAddress[]) => void
): () => void {
  const path = `users/${uid}/savedAddresses`;
  const q = query(
    collection(db, 'users', uid, 'savedAddresses'),
    where('userId', '==', uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: SavedAddress[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          userId: String(d.userId ?? uid),
          label: String(d.label ?? 'Home'),
          address: String(d.address ?? ''),
          area: String(d.area ?? ''),
          city: String(d.city ?? 'New Delhi'),
          pinCode: String(d.pinCode ?? ''),
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        };
      });
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveAddressToFirestore(
  uid: string,
  address: {
    id: string;
    label: string;
    address: string;
    area: string;
    city: string;
    pinCode: string;
  }
): Promise<void> {
  const addrId = address.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const path = `users/${uid}/savedAddresses/${addrId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedAddresses', addrId), {
      userId: uid,
      label: clampString(address.label.trim() || 'Home', 40),
      address: clampString(address.address.trim(), 240),
      area: clampString(address.area.trim(), 100),
      city: clampString(address.city.trim(), 60),
      pinCode: clampString(address.pinCode.trim(), 6),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAddressFromFirestore(
  uid: string,
  addressId: string
): Promise<void> {
  const safeId = addressId.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `users/${uid}/savedAddresses/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedAddresses', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ================================
 * Kaamify AI Chat History Sync
 * ================================ */

export function subscribeAiChats(
  uid: string,
  onData: (entries: AiChatEntry[]) => void
): () => void {
  const path = `users/${uid}/aiChats`;
  const q = query(
    collection(db, 'users', uid, 'aiChats'),
    where('userId', '==', uid),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: AiChatEntry[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          userId: String(d.userId ?? uid),
          role: d.role === 'assistant' ? 'assistant' : 'user',
          text: String(d.text ?? ''),
          pinCode: typeof d.pinCode === 'string' && d.pinCode ? d.pinCode : undefined,
          summary: typeof d.summary === 'string' && d.summary ? d.summary : undefined,
          recommendedServiceSlug:
            typeof d.recommendedServiceSlug === 'string' && d.recommendedServiceSlug
              ? d.recommendedServiceSlug
              : undefined,
          recommendedProfessionalId:
            typeof d.recommendedProfessionalId === 'string' && d.recommendedProfessionalId
              ? d.recommendedProfessionalId
              : undefined,
          createdAt: tsToIso(d.createdAt),
        };
      });
      items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveAiChatEntryToFirestore(
  uid: string,
  entry: Omit<AiChatEntry, 'userId' | 'createdAt'>
): Promise<void> {
  const msgId = entry.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const path = `users/${uid}/aiChats/${msgId}`;
  const payload: Record<string, unknown> = {
    userId: uid,
    role: entry.role,
    text: clampString(entry.text.trim() || 'Message', 2000),
    createdAt: serverTimestamp(),
  };
  if (entry.pinCode) payload.pinCode = clampString(entry.pinCode, 6);
  if (entry.summary) payload.summary = clampString(entry.summary, 600);
  if (entry.recommendedServiceSlug) {
    payload.recommendedServiceSlug = clampString(entry.recommendedServiceSlug, 80);
  }
  if (entry.recommendedProfessionalId) {
    payload.recommendedProfessionalId = clampString(entry.recommendedProfessionalId, 80);
  }
  try {
    await setDoc(doc(db, 'users', uid, 'aiChats', msgId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAiChatEntryFromFirestore(
  uid: string,
  messageId: string
): Promise<void> {
  const safeId = messageId.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `users/${uid}/aiChats/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'aiChats', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearAiChatsInFirestore(
  uid: string,
  messageIds: string[]
): Promise<void> {
  if (messageIds.length === 0) return;
  const path = `users/${uid}/aiChats`;
  try {
    const batch = writeBatch(db);
    for (const rawId of messageIds.slice(0, 30)) {
      const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
      if (safeId) {
        batch.delete(doc(db, 'users', uid, 'aiChats', safeId));
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ================================
 * Service Bookings & Slot Locks
 * ================================ */

export function subscribeUserBookings(
  uid: string,
  onData: (bookings: BookingRecord[]) => void
): () => void {
  const path = 'bookings';
  const q = query(collection(db, path), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: BookingRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          userId: String(d.userId ?? uid),
          referenceCode: String(d.referenceCode ?? ''),
          serviceSlug: String(d.serviceSlug ?? ''),
          serviceName: String(d.serviceName ?? ''),
          serviceOption: String(d.serviceOption ?? ''),
          professionalId: String(d.professionalId ?? ''),
          professionalName: String(d.professionalName ?? ''),
          requirements: String(d.requirements ?? ''),
          attachmentName:
            typeof d.attachmentName === 'string' ? d.attachmentName : undefined,
          address: String(d.address ?? ''),
          area: String(d.area ?? ''),
          city: String(d.city ?? ''),
          pinCode: String(d.pinCode ?? ''),
          preferredDate: String(d.preferredDate ?? ''),
          preferredTimeSlot: String(d.preferredTimeSlot ?? ''),
          durationUnits: Number(d.durationUnits ?? 1),
          customerName: String(d.customerName ?? ''),
          customerMobile: String(d.customerMobile ?? ''),
          customerEmail: String(d.customerEmail ?? ''),
          paymentMode:
            d.paymentMode === 'upi-token-preview'
              ? 'upi-token-preview'
              : 'pay-after-confirmation',
          status: (d.status as BookingRecord['status']) ?? 'Pending Confirmation',
          cancelledAt: optionalTsToIso(d.cancelledAt),
          cancellationReason:
            typeof d.cancellationReason === 'string' && d.cancellationReason.trim()
              ? d.cancellationReason
              : undefined,
          createdAt: tsToIso(d.createdAt),
          priceSummary: {
            startingPrice:
              typeof d.startingPrice === 'number' ? d.startingPrice : null,
            estimatedTotal:
              typeof d.estimatedTotal === 'number' ? d.estimatedTotal : null,
            requiresAssessment: Boolean(d.requiresAssessment),
            pricingMethodLabel: String(d.pricingMethodLabel ?? 'Session-Based'),
            additionalChargesNote: String(d.additionalChargesNote ?? ''),
          },
        };
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createBookingInFirestore(
  uid: string,
  booking: BookingRecord
): Promise<void> {
  const bookingId = booking.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const lockId = buildSlotLockKey(
    booking.professionalId,
    booking.preferredDate,
    booking.preferredTimeSlot
  );
  const batch = writeBatch(db);

  const bookingRef = doc(db, 'bookings', bookingId);
  const lockRef = doc(db, 'slotLocks', lockId);

  batch.set(bookingRef, {
    id: bookingId,
    userId: uid,
    referenceCode: booking.referenceCode,
    serviceSlug: clampString(booking.serviceSlug, 80),
    serviceName: clampString(booking.serviceName, 100),
    serviceOption: clampString(booking.serviceOption, 100),
    professionalId: clampString(booking.professionalId, 80),
    professionalName: clampString(booking.professionalName, 100),
    requirements: clampString(booking.requirements, 1500),
    address: clampString(booking.address, 240),
    area: clampString(booking.area, 100),
    city: clampString(booking.city, 60),
    pinCode: clampString(booking.pinCode, 6),
    preferredDate: clampString(booking.preferredDate, 10),
    preferredTimeSlot: clampString(booking.preferredTimeSlot, 40),
    durationUnits: Math.max(1, Math.min(24, Math.round(booking.durationUnits))),
    customerName: clampString(booking.customerName, 100),
    customerMobile: clampString(booking.customerMobile, 15),
    customerEmail: clampString(booking.customerEmail, 160),
    paymentMode: booking.paymentMode,
    estimatedTotal: booking.priceSummary.estimatedTotal,
    startingPrice: booking.priceSummary.startingPrice,
    requiresAssessment: booking.priceSummary.requiresAssessment,
    pricingMethodLabel: clampString(booking.priceSummary.pricingMethodLabel, 60),
    additionalChargesNote: clampString(booking.priceSummary.additionalChargesNote, 400),
    attachmentName: clampString(booking.attachmentName ?? '', 160),
    status: 'Pending Confirmation',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(lockRef, {
    proId: clampString(booking.professionalId, 80),
    date: clampString(booking.preferredDate, 10),
    slot: clampString(booking.preferredTimeSlot, 40),
    bookingId,
    userId: uid,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
  }
}

export async function cancelBookingInFirestore(
  booking: BookingRecord,
  reason = ''
): Promise<void> {
  const path = `bookings/${booking.id}`;
  try {
    await updateDoc(doc(db, 'bookings', booking.id), {
      status: 'Cancelled',
      cancelledAt: serverTimestamp(),
      cancellationReason: clampString(reason.trim() || 'Cancelled by customer', 300),
      updatedAt: serverTimestamp(),
    });
    const lockId = buildSlotLockKey(
      booking.professionalId,
      booking.preferredDate,
      booking.preferredTimeSlot
    );
    const batch = writeBatch(db);
    batch.delete(doc(db, 'slotLocks', lockId));
    await batch.commit().catch(() => {
      // Lock might not exist for older sample records
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeSlotLocks(
  onData: (locks: SlotLockRecord[]) => void
): () => void {
  const q = query(collection(db, 'slotLocks'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const locks: SlotLockRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          proId: String(data.proId ?? ''),
          date: String(data.date ?? ''),
          slot: String(data.slot ?? ''),
          bookingId: String(data.bookingId ?? ''),
          userId: typeof data.userId === 'string' ? data.userId : undefined,
        };
      });
      onData(locks);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'slotLocks');
    }
  );
}

/* ================================
 * Reviews & Contact Messages
 * ================================ */

export function subscribePublicReviews(
  onData: (reviews: DemoReview[]) => void
): () => void {
  const q = query(collection(db, 'reviews'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items: DemoReview[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          proId: String(d.proId ?? ''),
          bookingId: String(d.bookingId ?? ''),
          authorName: String(d.authorName ?? 'Customer'),
          area: String(d.area ?? 'Delhi NCR'),
          dateLabel: tsToIso(d.createdAt).slice(0, 10),
          rating: Number(d.rating ?? 5),
          punctuality: Number(d.punctuality ?? 5),
          quality: Number(d.quality ?? 5),
          value: Number(d.value ?? 5),
          comment: String(d.comment ?? ''),
          serviceUsed: String(d.serviceUsed ?? ''),
          isDemo: false,
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reviews');
    }
  );
}

export async function submitReviewToFirestore(
  uid: string,
  review: DemoReview & { proId: string; bookingId: string }
): Promise<void> {
  const reviewId = review.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `reviews/${reviewId}`;
  try {
    await setDoc(doc(db, 'reviews', reviewId), {
      proId: clampString(review.proId, 80),
      bookingId: clampString(review.bookingId, 128),
      userId: uid,
      authorName: clampString(review.authorName, 80),
      area: clampString(review.area, 80),
      serviceUsed: clampString(review.serviceUsed, 100),
      rating: Number(review.rating),
      punctuality: Math.round(review.punctuality ?? 5),
      quality: Math.round(review.quality ?? 5),
      value: Math.round(review.value ?? 5),
      comment: clampString(review.comment, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessageToFirestore(
  uid: string,
  msg: { id: string; name: string; email: string; subject: string; message: string }
): Promise<void> {
  const msgId = msg.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `contactMessages/${msgId}`;
  try {
    await setDoc(doc(db, 'contactMessages', msgId), {
      userId: uid,
      name: clampString(msg.name, 100),
      email: clampString(msg.email, 160),
      subject: clampString(msg.subject, 140),
      message: clampString(msg.message, 1500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/* ================================
 * Smart Search History Sync
 * ================================ */

export function subscribeSearchHistory(
  uid: string,
  onUpdate: (entries: SearchHistoryEntry[]) => void
): () => void {
  const path = `users/${uid}/searchHistory`;
  const q = query(
    collection(db, 'users', uid, 'searchHistory'),
    where('userId', '==', uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SearchHistoryEntry[] = snapshot.docs.map((snap) => {
        const data = snap.data() as Record<string, unknown>;
        const rawTs = data.createdAt;
        const createdAt =
          rawTs instanceof Timestamp
            ? rawTs.toDate().toISOString()
            : typeof rawTs === 'string'
            ? rawTs
            : new Date().toISOString();
        return {
          id: snap.id,
          userId: typeof data.userId === 'string' ? data.userId : uid,
          queryText: typeof data.queryText === 'string' ? data.queryText : 'Search',
          inputMode:
            data.inputMode === 'image' ||
            data.inputMode === 'multimodal' ||
            data.inputMode === 'text'
              ? data.inputMode
              : 'text',
          topServiceSlug:
            typeof data.topServiceSlug === 'string' ? data.topServiceSlug : undefined,
          topProfessionalId:
            typeof data.topProfessionalId === 'string' ? data.topProfessionalId : undefined,
          topRentalId:
            typeof data.topRentalId === 'string' ? data.topRentalId : undefined,
          matchCount: typeof data.matchCount === 'number' ? data.matchCount : 0,
          createdAt,
        };
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onUpdate(items.slice(0, 20));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveSearchHistoryToFirestore(
  uid: string,
  entry: Omit<SearchHistoryEntry, 'userId' | 'createdAt'>
): Promise<void> {
  const searchId = entry.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const path = `users/${uid}/searchHistory/${searchId}`;
  const payload: Record<string, unknown> = {
    userId: uid,
    queryText: clampString(entry.queryText || 'Photo match', 240) || 'Photo match',
    inputMode: entry.inputMode,
    matchCount: Math.max(0, Math.min(20, Math.round(entry.matchCount))),
    createdAt: serverTimestamp(),
  };
  if (entry.topServiceSlug) {
    payload.topServiceSlug = clampString(entry.topServiceSlug, 80);
  }
  if (entry.topProfessionalId) {
    payload.topProfessionalId = clampString(entry.topProfessionalId, 80);
  }
  if (entry.topRentalId) {
    payload.topRentalId = clampString(entry.topRentalId, 80);
  }
  try {
    await setDoc(doc(db, 'users', uid, 'searchHistory', searchId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSearchHistoryFromFirestore(
  uid: string,
  searchId: string
): Promise<void> {
  const safeId = searchId.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `users/${uid}/searchHistory/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'searchHistory', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
