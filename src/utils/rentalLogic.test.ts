import assert from 'node:assert/strict';
import test from 'node:test';
import { RentalBooking, RentalItem } from '../types/marketplace';
import { INITIAL_RENTAL_ITEMS } from '../data/rentals';
import {
  calculateRentalBreakdown,
  canTransitionRentalStatus,
  checkRentalAvailability,
  computeOwnerRentalEarnings,
  getDisplayMachineryPrice,
  getRealItemReviewStats,
  isSaleListing,
  resolvePrototypeInviteCode,
  sanitizePublicCommunityText,
} from './rentalLogic';

const SAMPLE_TEST_ITEM: RentalItem = {
  id: 'mach-jcb-101',
  ownerId: 'yard-sample-manesar',
  ownerName: 'Rao Infra Fleet (Manesar)',
  ownerVerified: false,
  ownerVerificationLabel: 'Unverified',
  societyName: 'IMT Manesar Equipment Yard, Gurugram',
  localityZone: 'IMT Manesar Sector 7 · Loading Bay A',
  category: 'earthmoving-jcb',
  title: 'JCB 3DX Backhoe Loader (2021 Model)',
  description: '76 HP turbo diesel backhoe loader with 1.1 cu.m loader bucket and 0.26 cu.m excavator bucket.',
  photos: ['/src/assets/images/machinery_jcb_excavator_1795081907665.jpg'],
  condition: 'Good',
  specsLabel: '76 HP · 4.7m Dig Depth · 8-Hr Shift',
  operatorAvailable: true,
  operatorDailyRate: 1800,
  shiftHoursLabel: '8-Hour Shift / Day',
  pricePerDay: 9500,
  depositAmount: 25000,
  availableFrom: '2026-11-01',
  availableTo: '2027-03-31',
  blockedDates: [],
  rules: 'Diesel extra by hour meter.',
  listingStatus: 'Active',
  isSampleCatalog: true,
  createdAt: '2026-11-01T09:00:00.000Z',
  updatedAt: '2026-11-01T09:00:00.000Z',
};

test('calculateRentalBreakdown computes machine-only vs with-operator rates and separates refundable deposit', () => {
  const item = {
    pricePerDay: 9500,
    depositAmount: 25000,
    operatorAvailable: true,
    operatorDailyRate: 1800,
  };
  const machineOnly = calculateRentalBreakdown(item, '2026-12-10', '2026-12-12', false);
  assert.equal(machineOnly.valid, true);
  assert.equal(machineOnly.daysCount, 3);
  assert.equal(machineOnly.machineSubtotal, 28500);
  assert.equal(machineOnly.operatorSubtotal, 0);
  assert.equal(machineOnly.rentalSubtotal, 28500);
  assert.equal(machineOnly.depositAmount, 25000);
  assert.equal(machineOnly.totalDueAfterApproval, 53500);

  const withOperator = calculateRentalBreakdown(item, '2026-12-10', '2026-12-12', true);
  assert.equal(withOperator.valid, true);
  assert.equal(withOperator.operatorSubtotal, 5400);
  assert.equal(withOperator.rentalSubtotal, 33900);
  assert.equal(withOperator.depositAmount, 25000);
  assert.equal(withOperator.totalDueAfterApproval, 58900);
});

test('calculateRentalBreakdown rejects inverted dates', () => {
  const res = calculateRentalBreakdown(
    { pricePerDay: 300, depositAmount: 500 },
    '2026-12-15',
    '2026-12-12'
  );
  assert.equal(res.valid, false);
});

test('checkRentalAvailability detects overlapping active rental bookings', () => {
  const item = SAMPLE_TEST_ITEM;
  const existing: RentalBooking[] = [
    {
      id: 'rb-1',
      referenceCode: 'RN-261201-1111',
      itemId: item.id,
      itemTitle: item.title,
      itemPhoto: item.photos[0],
      category: item.category,
      societyName: item.societyName,
      localityZone: item.localityZone,
      ownerId: item.ownerId,
      ownerName: item.ownerName,
      ownerVerified: false,
      renterId: 'u-2',
      renterName: 'Test Renter',
      renterVerified: true,
      startDate: '2026-12-05',
      endDate: '2026-12-07',
      daysCount: 3,
      pricePerDay: 450,
      rentalSubtotal: 1350,
      depositAmount: 1500,
      totalDueAfterApproval: 2850,
      depositStatus: 'Held (Prototype)',
      paymentStatus: 'Prototype Paid',
      status: 'Confirmed',
      purposeNote: 'Movie night screening',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
  ];

  const overlap = checkRentalAvailability(item, '2026-12-06', '2026-12-08', existing);
  assert.equal(overlap.available, false);

  const free = checkRentalAvailability(item, '2026-12-08', '2026-12-09', existing);
  assert.equal(free.available, true);
});

test('status transitions enforce renter, owner, and admin boundaries', () => {
  assert.equal(canTransitionRentalStatus('Pending', 'Confirmed', 'renter'), false);
  assert.equal(canTransitionRentalStatus('Pending', 'Payment Pending', 'owner'), true);
  assert.equal(canTransitionRentalStatus('Payment Pending', 'Confirmed', 'renter'), true);
  assert.equal(canTransitionRentalStatus('Confirmed', 'Active Rental', 'owner'), true);
  assert.equal(canTransitionRentalStatus('Active Rental', 'Returned', 'owner'), true);
  assert.equal(canTransitionRentalStatus('Returned', 'Completed', 'renter'), true);
});

test('computeOwnerRentalEarnings excludes pending/cancelled bookings and deposits', () => {
  const bookings: RentalBooking[] = [
    {
      id: 'rb-completed',
      referenceCode: 'RN-261201-2222',
      itemId: 'item-1',
      itemTitle: 'Hydra Crane 14T',
      itemPhoto: '',
      category: 'cranes-lifting',
      societyName: 'Okhla Industrial Phase II, New Delhi',
      localityZone: 'Okhla Industrial Phase II',
      ownerId: 'owner-1',
      ownerName: 'Owner',
      ownerVerified: true,
      renterId: 'renter-1',
      renterName: 'Renter',
      renterVerified: true,
      startDate: '2026-12-01',
      endDate: '2026-12-02',
      daysCount: 2,
      pricePerDay: 500,
      rentalSubtotal: 1000,
      depositAmount: 3000,
      totalDueAfterApproval: 4000,
      depositStatus: 'Refunded',
      paymentStatus: 'Prototype Paid',
      status: 'Completed',
      purposeNote: 'Steel truss erection shift',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-02T00:00:00Z',
    },
    {
      id: 'rb-pending',
      referenceCode: 'RN-261203-3333',
      itemId: 'item-1',
      itemTitle: 'Hydra Crane 14T',
      itemPhoto: '',
      category: 'cranes-lifting',
      societyName: 'Okhla Industrial Phase II, New Delhi',
      localityZone: 'Okhla Industrial Phase II',
      ownerId: 'owner-1',
      ownerName: 'Owner',
      ownerVerified: true,
      renterId: 'renter-2',
      renterName: 'Renter 2',
      renterVerified: false,
      startDate: '2026-12-10',
      endDate: '2026-12-11',
      daysCount: 2,
      pricePerDay: 500,
      rentalSubtotal: 1000,
      depositAmount: 3000,
      totalDueAfterApproval: 4000,
      depositStatus: 'Pending Collection',
      paymentStatus: 'Unpaid',
      status: 'Pending',
      purposeNote: 'Site unloading',
      createdAt: '2026-12-03T00:00:00Z',
      updatedAt: '2026-12-03T00:00:00Z',
    },
  ];

  const stats = computeOwnerRentalEarnings(bookings, 'owner-1');
  assert.equal(stats.completedCount, 1);
  assert.equal(stats.totalEarned, 1000);
});

test('getRealItemReviewStats returns 0 and null average when no real reviews exist', () => {
  const stats = getRealItemReviewStats('mach-jcb-101', []);
  assert.equal(stats.count, 0);
  assert.equal(stats.average, null);
});

test('sanitizePublicCommunityText masks accidental flat numbers and phones', () => {
  const cleaned = sanitizePublicCommunityText(
    'Meet at Flat No. B-402 or call 9810011223 near Tower A gate.'
  );
  assert.equal(cleaned.includes('B-402'), false);
  assert.equal(cleaned.includes('9810011223'), false);
});

test('resolvePrototypeInviteCode resolves valid NCR machinery hub codes only', () => {
  assert.equal(resolvePrototypeInviteCode('imt-yard'), 'IMT Manesar Equipment Yard, Gurugram');
  assert.equal(resolvePrototypeInviteCode('INVALID'), null);
});

test('Self Help catalog includes For Sale heavy machinery (cranes, drills, JCBs) with outright sale prices', () => {
  const saleItems = INITIAL_RENTAL_ITEMS.filter((item) => isSaleListing(item));
  assert.ok(saleItems.length >= 6);
  const categories = new Set(saleItems.map((item) => item.category));
  assert.equal(categories.has('earthmoving-jcb'), true);
  assert.equal(categories.has('cranes-lifting'), true);
  assert.equal(categories.has('drilling-boring'), true);

  for (const saleItem of saleItems) {
    assert.ok((saleItem.salePrice ?? 0) >= 100000);
    assert.equal(getDisplayMachineryPrice(saleItem), saleItem.salePrice);
    assert.equal(saleItem.depositAmount, 0);
  }
});
