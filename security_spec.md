# Fixora Security Specification (Phase 0)

## 1. Data Invariants
1. **Booking Ownership & Initial State**: Every document in `/bookings/{bookingId}` must have `userId == request.auth.uid`, an email-verified Firebase user, server timestamp `createdAt == request.time`, and `status == 'Pending Confirmation'`.
2. **Booking Terminal State Locking**: Once a booking reaches `'Completed'` or `'Cancelled'`, non-admin clients cannot update it. Customers can only transition `'Pending Confirmation' -> 'Cancelled'` via `affectedKeys().hasOnly(['status', 'updatedAt'])`.
3. **Atomic Slot Locking**: Creating a `/slotLocks/{slotLockId}` document requires `existsAfter(/databases/$(database)/documents/bookings/$(incoming().bookingId))` so orphaned locks cannot be created without a valid booking.
4. **Verified Review Integrity**: Creating a `/reviews/{reviewId}` document requires `exists(/databases/$(database)/documents/bookings/$(incoming().bookingId))` where that booking's `userId == request.auth.uid`.
5. **No Self-Verification for Specialists**: Any `/proApplications/{applicationId}` created by an applicant MUST have `verificationStatus == 'Pending Document Review'`. Setting `Verified` directly from client is denied.
6. **Strict PII Isolation**: `/users/{userId}`, `/bookings/{bookingId}`, `/proApplications/{applicationId}`, and `/contactMessages/{messageId}` forbid blanket `isSignedIn()` reads or unfiltered `list` queries. Only owners (`userId == request.auth.uid`) or verified admin can read/list them.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Identity Spoofing on Booking Create**: `{ userId: "victim-uid", ... }` signed in as `attacker-uid`.
2. **Self-Confirming Booking Status**: `{ userId: "attacker-uid", status: "Confirmed", ... }` on create.
3. **Ghost Field / Shadow Update**: Updating `/bookings/{id}` with `{ status: "Cancelled", updatedAt: serverTime, discountOverride: 100 }`.
4. **Terminal State Resurrection**: Attempting to update a `'Completed'` booking back to `'Pending Confirmation'`.
5. **Fake Specialist Self-Verification**: Creating `/proApplications/{id}` with `{ verificationStatus: "Verified", ... }`.
6. **Unverified Email Spoof**: Write attempt when `request.auth.token.email_verified == false`.
7. **Admin Email Spoof**: Write attempt using admin email with `email_verified: false`.
8. **Cross-User PII Read**: Authenticated user A calling `get(/users/userB)` or `list(/bookings)` without owner filter.
9. **Resource Exhaustion / Oversized ID**: Creating `/bookings/<160-char-invalid-id!@#>` violating `isValidId()`.
10. **Orphan Slot Lock Denial**: Creating `/slotLocks/{id}` without an atomic batch `bookings/{bookingId}` document.
11. **Forged Review Booking Link**: Creating `/reviews/{id}` referencing a `bookingId` owned by another user or non-existent booking.
12. **Timestamp Tampering**: Creating a booking with client-backdated `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.

## 3. Community Rentals Invariants (Added)
7. **Rental Privacy & Zero Public PII**: `/rentalItems/{itemId}` excludes private flat/unit numbers and mobile numbers. Private `privateUnitHint` and `mobileNumberMasked` reside strictly in `/residentProfiles/{userId}`, readable only by `owner` or `isAdmin()`.
8. **No Fake Verification Badges**: `/residentProfiles/{userId}` denies `verificationStatus == 'Verified Resident'` from client unless `mobileVerified == true` AND `approvalMethod == 'invite-code'` with a valid society code (`DLF4-CY26`, `DEFCOL-24`, `SAKET-RWA`, `VASANT-B1`, `INDIRA-GR`); otherwise requires Admin approval.
9. **Rental Booking State Machine & No Unpaid Confirmations**: Creating `/rentalBookings/{bookingId}` requires `renterId == request.auth.uid`, `status == 'Pending'`, and `paymentStatus == 'Unpaid'`. Transitioning to `'Confirmed'` requires an approved/payment-pending status first.
10. **Completed-Only Rental Reviews**: Creating `/rentalReviews/{reviewId}` requires `exists(/databases/$(database)/documents/rentalBookings/$(incoming().bookingId))` with `renterId == request.auth.uid` AND `status == 'Completed'`.
11. **Dispute-Gated Deposit Resolution**: `/rentalDisputes/{disputeId}` resolution states (`Resolved - Full Deposit Refunded`, `Resolved - Partial Deduction`, `Closed`) may only be written by `isAdmin()`.

## 4. Account Sync, Saved Addresses & AI Chat History Invariants (Added)
12. **Owner-Isolated Saved Addresses**: `/users/{userId}/savedAddresses/{addressId}` is strictly owner-only for `get`, `list` (`resource.data.userId == userId`), `create`, `update`, and `delete`. PIN codes must match `^[1-9][0-9]{5}$`.
13. **Owner-Isolated AI Chat History**: `/users/{userId}/aiChats/{messageId}` is strictly owner-only for `get`, `list` (`resource.data.userId == userId && request.query.limit <= 30`), `create`, and `delete` (immutable on `update`). No raw image blobs are permitted.
14. **Bounded Favorite Services**: `savedServiceSlugs` on `/users/{userId}` is bounded to `<= 55` items with string type check on the first element.
15. **Upcoming Booking Cancellation with Audit Fields**: Customers may cancel their own `'Pending Confirmation'` or `'Confirmed'` bookings via `affectedKeys().hasOnly(['status', 'cancelledAt', 'cancellationReason', 'updatedAt'])`, enforcing `incoming().cancelledAt == request.time`, `incoming().updatedAt == request.time`, and terminal state locking once `'Cancelled'` or `'Completed'`.
