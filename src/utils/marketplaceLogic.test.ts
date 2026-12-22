import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SERVICE_GROUPS, SERVICES } from '../data/services';
import { PROFESSIONALS } from '../data/professionals';
import {
  buildSlotLockKey,
  estimateZoneDistanceKm,
  lookupDelhiNcrPinCode,
} from './delhiNcrLocations';
import {
  calculateBookingPriceSummary,
  calculateInvoiceTotals,
  computeProReviewStats,
  filterAndSortProfessionals,
  filterServices,
  generateBookingReference,
  globalSearch,
  isSlotAlreadyReserved,
  isSlotAvailableForPro,
  validateBookingStep,
  validateIdReference,
} from './marketplaceLogic';
import { BookingFormData, BookingRecord, DemoReview } from '../types/marketplace';
import {
  buildChefRequirementsBrief,
  calculateChefEstimate,
  DEFAULT_CHEF_CONFIG,
  rankChefsByCompatibility,
} from './chefLogic';

test('globalSearch matches both services and professionals by keyword', () => {
  const res = globalSearch('electrician', SERVICES, PROFESSIONALS);
  assert.ok(res.services.some((s) => s.slug === 'electrician'));
  assert.ok(res.professionals.some((p) => p.serviceSlug === 'electrician'));
});

test('catalog contains all 54 requested services across 9 categories including Personal Assistant', () => {
  assert.equal(SERVICE_GROUPS.length, 9);
  assert.equal(SERVICES.length, 55);
  assert.equal(
    SERVICES.some((s) => s.name === 'Personal Assistant'),
    true
  );
  assert.equal(
    SERVICES.some((s) => s.name === 'Chef'),
    true
  );

  const expectedByGroup: Record<string, string[]> = {
    'Events & Celebrations': [
      'Event Organizer',
      'Wedding Planner',
      'Photographer',
      'Videographer',
      'DJ and Music Performer',
      'Caterer',
      'Makeup Artist',
      'Chef',
    ],
    'Fashion & Personal Services': [
      'Fashion Designer',
      'Tailor',
      'Personal Stylist',
      'Beauty Professional',
      'Personal Assistant',
      'Chauffeur / Driver',
    ],
    'Education & Guidance': [
      'Tutor',
      'Career Counsellor',
      'Educational Consultant',
      'Skill Development Trainer',
    ],
    'Legal & Financial Services': [
      'Lawyer',
      'Chartered Accountant',
      'Tax Consultant',
      'Stockbroker',
      'Insurance Agent',
      'Financial Services Professional',
    ],
    'Real Estate & Design': [
      'Real Estate Agent',
      'Architect',
      'Interior Designer',
      'Home Designer',
      'Property Consultant',
    ],
    'Fitness & Wellness': [
      'Fitness Trainer',
      'Dietitian',
      'Yoga Instructor',
      'Wellness Professional',
    ],
    'Digital & Creative Services': [
      'Graphic Designer',
      'Website Developer',
      'Social Media Manager',
      'Digital Marketing Specialist',
      'Video Editor',
      'Content Creator',
      'Business Consultant',
    ],
    'Home & Maintenance': [
      'Electrician',
      'Plumber',
      'AC Repair Professional',
      'Appliance Repair Professional',
      'Cleaning Professional',
      'Home Organiser',
      'Gardening Professional',
      'Pest Control Professional',
      'Carpenter',
      'Painter',
    ],
    'Pet & Other Services': [
      'Pet Care Professional',
      'Pet Groomer',
      'Personal Errand Assistant',
      'Packers and Movers',
      'Tech Support Professional',
    ],
  };

  for (const [group, names] of Object.entries(expectedByGroup)) {
    const actual = SERVICES.filter((s) => s.group === group).map((s) => s.name);
    assert.deepEqual(actual, names, `Mismatch in category ${group}`);
  }
});

test('filterServices filters by group and price range accurately', () => {
  const petUnder1000 = filterServices(SERVICES, {
    query: '',
    group: 'Pet & Other Services',
    priceRange: 'under-1000',
    minRating: 0,
    availability: 'all',
    maxDistanceKm: 'all',
    sortBy: 'popular',
  });
  assert.ok(petUnder1000.some((s) => s.slug === 'tech-support-professional'));
  assert.ok(petUnder1000.every((s) => (s.startingPrice ?? Infinity) < 1000));
});

test('filterAndSortProfessionals sorts by price-low and highest-rated', () => {
  const byPrice = filterAndSortProfessionals(PROFESSIONALS, {
    query: '',
    serviceSlug: 'all',
    cityZone: 'all',
    maxDistanceKm: 'all',
    minExperienceYears: 0,
    minRating: 0,
    availability: 'all',
    maxPrice: 'all',
    sortBy: 'price-low',
  });
  assert.ok((byPrice[0].startingPrice ?? 0) <= (byPrice[1].startingPrice ?? 0));

  const byRating = filterAndSortProfessionals(PROFESSIONALS, {
    query: '',
    serviceSlug: 'all',
    cityZone: 'all',
    maxDistanceKm: 'all',
    minExperienceYears: 0,
    minRating: 4.9,
    availability: 'all',
    maxPrice: 'all',
    sortBy: 'highest-rated',
  });
  assert.ok(byRating.length > 0 && byRating.every((p) => p.rating >= 4.9));
});

test('calculateBookingPriceSummary does not invent final prices when assessment is required', () => {
  const weddingSvc = SERVICES.find((s) => s.slug === 'wedding-planner');
  const weddingPro = PROFESSIONALS.find((p) => p.serviceSlug === 'wedding-planner');
  const summary = calculateBookingPriceSummary(weddingSvc, weddingPro, 'Full Wedding Planning', 2);
  assert.equal(summary.requiresAssessment, true);
  assert.equal(summary.estimatedTotal, null);

  const chauffeurSvc = SERVICES.find((s) => s.slug === 'chauffeur-driver');
  const chauffeurPro = PROFESSIONALS.find((p) => p.serviceSlug === 'chauffeur-driver');
  const outstationSummary = calculateBookingPriceSummary(
    chauffeurSvc,
    chauffeurPro,
    'Outstation Trips',
    4
  );
  assert.equal(outstationSummary.requiresAssessment, true);
  assert.equal(outstationSummary.estimatedTotal, null);

  const hourlySummary = calculateBookingPriceSummary(
    chauffeurSvc,
    chauffeurPro,
    'Personal Driver',
    3
  );
  assert.equal(hourlySummary.requiresAssessment, false);
  assert.equal(hourlySummary.estimatedTotal, (chauffeurPro?.startingPrice ?? 0) * 3);
});

test('validateBookingStep enforces required fields, PIN code, Indian mobile, available slots, and slot locks', () => {
  const chauffeurPro = PROFESSIONALS.find((p) => p.serviceSlug === 'chauffeur-driver')!;
  const availableSlot = chauffeurPro.schedule[0].slots.find((s) => s.available)!.time;
  const unavailableSlot = chauffeurPro.schedule[0].slots.find((s) => !s.available)!.time;

  const baseForm: BookingFormData = {
    serviceSlug: 'chauffeur-driver',
    serviceOption: 'Personal Driver',
    professionalId: chauffeurPro.id,
    requirements: 'Need driver for airport pickup and south Delhi errands.',
    address: 'B-42 Greater Kailash Part 1',
    area: 'Greater Kailash',
    city: 'New Delhi',
    pinCode: '110048',
    preferredDate: '2027-01-15',
    preferredTimeSlot: availableSlot,
    durationUnits: 2,
    customerName: 'Aarav Khanna',
    customerMobile: '9811223344',
    customerEmail: 'aarav@example.com',
    paymentMode: 'pay-after-confirmation',
  };

  assert.equal(validateBookingStep(3, baseForm, chauffeurPro).valid, true);
  assert.equal(
    validateBookingStep(3, { ...baseForm, pinCode: '1234' }, chauffeurPro).valid,
    false
  );

  // Unavailable slot must be rejected
  assert.equal(isSlotAvailableForPro(chauffeurPro, unavailableSlot), false);
  assert.equal(
    validateBookingStep(
      4,
      { ...baseForm, preferredTimeSlot: unavailableSlot },
      chauffeurPro
    ).valid,
    false
  );

  // Double-booking lock collision must reject previously booked slot
  const lockId = buildSlotLockKey(chauffeurPro.id, '2027-01-15', availableSlot);
  assert.equal(
    isSlotAlreadyReserved(
      chauffeurPro.id,
      '2027-01-15',
      availableSlot,
      [],
      [
        {
          id: lockId,
          proId: chauffeurPro.id,
          date: '2027-01-15',
          slot: availableSlot,
          bookingId: 'bk-existing-1',
        },
      ]
    ),
    true
  );
  assert.equal(
    validateBookingStep(
      4,
      baseForm,
      chauffeurPro,
      [],
      [
        {
          id: lockId,
          proId: chauffeurPro.id,
          date: '2027-01-15',
          slot: availableSlot,
          bookingId: 'bk-existing-1',
        },
      ]
    ).valid,
    false
  );

  assert.equal(validateBookingStep(6, baseForm, chauffeurPro).valid, true);
  assert.equal(
    validateBookingStep(6, { ...baseForm, customerMobile: '12345' }, chauffeurPro).valid,
    false
  );
});

test('Delhi NCR PIN code lookup detects city, zone, and realistic distance', () => {
  const gurugram = lookupDelhiNcrPinCode('122002');
  assert.ok(gurugram);
  assert.equal(gurugram?.city, 'Gurugram');
  assert.equal(gurugram?.zone, 'Gurugram');
  assert.ok(gurugram?.localities.some((l) => l.includes('DLF Phase 4')));

  const noida = lookupDelhiNcrPinCode('201301');
  assert.ok(noida);
  assert.equal(noida?.city, 'Noida');

  assert.equal(lookupDelhiNcrPinCode('11009'), null);
  const sameZoneKm = estimateZoneDistanceKm(gurugram, 'Gurugram');
  const crossZoneKm = estimateZoneDistanceKm(gurugram, 'Noida');
  assert.ok(sameZoneKm !== null && sameZoneKm < 5);
  assert.ok(crossZoneKm !== null && crossZoneKm > 15);
});

test('validateIdReference masks Aadhaar last-4, PAN, and DL safely', () => {
  const aadhaarOk = validateIdReference('Aadhaar Last-4', '4821');
  assert.equal(aadhaarOk.valid, true);
  assert.equal(aadhaarOk.masked, 'XXXX-XXXX-4821');

  const aadhaarBad = validateIdReference('Aadhaar Last-4', '123456789012');
  assert.equal(aadhaarBad.valid, false);

  const panOk = validateIdReference('PAN Card', 'abcde1234f');
  assert.equal(panOk.valid, true);
  assert.equal(panOk.masked, 'ABCXXXX34F');
});

test('calculateInvoiceTotals handles zero-fee pay-after-confirmation and UPI token preview', () => {
  const techPro = PROFESSIONALS.find((p) => p.serviceSlug === 'tech-support-professional')!;
  const baseRecord: BookingRecord = {
    id: 'bk-1',
    referenceCode: 'KM-261115-1001',
    serviceSlug: 'tech-support-professional',
    serviceName: 'Tech Support Professional',
    serviceOption: 'Wi-Fi & Router Setup',
    professionalId: techPro.id,
    professionalName: techPro.name,
    requirements: 'Setup mesh router.',
    address: 'Block C',
    area: 'Saket',
    city: 'New Delhi',
    pinCode: '110017',
    preferredDate: '2027-01-15',
    preferredTimeSlot: '10:30 AM – 12:30 PM',
    durationUnits: 1,
    customerName: 'Rohan',
    customerMobile: '9811223344',
    customerEmail: 'rohan@example.com',
    paymentMode: 'upi-token-preview',
    status: 'Pending Confirmation',
    createdAt: '2026-11-15T10:00:00.000Z',
    priceSummary: {
      startingPrice: 599,
      pricingMethodLabel: 'Session-Based',
      estimatedTotal: 599,
      requiresAssessment: false,
      additionalChargesNote: '',
    },
  };

  const tokenTotals = calculateInvoiceTotals(baseRecord);
  assert.equal(tokenTotals.upiTokenPreviewAmount, 199);
  assert.equal(tokenTotals.balanceOnCompletion, 400);

  const codTotals = calculateInvoiceTotals({
    ...baseRecord,
    paymentMode: 'pay-after-confirmation',
  });
  assert.equal(codTotals.upiTokenPreviewAmount, 0);
  assert.equal(codTotals.balanceOnCompletion, 599);
});

test('computeProReviewStats merges live reviews with baseline metrics cleanly', () => {
  const techPro = PROFESSIONALS.find((p) => p.serviceSlug === 'tech-support-professional')!;
  const newReview: DemoReview = {
    id: 'rev-1',
    proId: techPro.id,
    bookingId: 'bk-demo-102',
    authorName: 'Rohan',
    area: 'DLF Phase 4',
    dateLabel: '2026-11-15',
    rating: 5,
    punctuality: 5,
    quality: 5,
    value: 5,
    comment: 'Super fast Wi-Fi setup!',
    serviceUsed: 'Wi-Fi & Router Setup',
    isDemo: false,
  };
  const stats = computeProReviewStats(techPro, [newReview]);
  assert.equal(stats.totalReviewCount, techPro.reviewCount + 1);
  assert.equal(stats.combinedReviews[0].id, 'rev-1');
  assert.equal(stats.punctualityAvg, 5);
});

test('generateBookingReference produces KM-YYMMDD-XXXX format', () => {
  const ref = generateBookingReference(new Date('2026-11-15T10:00:00Z'));
  assert.match(ref, /^KM-261115-\d{4}$/);
});

test('all 55 services have 2 unique professionals each with valid local photos and distinct biodata (110 total)', () => {
  assert.equal(SERVICES.length, 55);
  assert.equal(PROFESSIONALS.length, 110);

  for (const svc of SERVICES) {
    const svcPros = PROFESSIONALS.filter((p) => p.serviceSlug === svc.slug);
    assert.equal(svcPros.length, 2, `Expected 2 pros for ${svc.slug}, found ${svcPros.length}`);

    assert.ok(svc.image.startsWith('/src/assets/images/'), `Invalid image on ${svc.slug}`);
    const svcDiskPath = path.resolve(process.cwd(), svc.image.replace(/^\//, ''));
    assert.equal(fs.existsSync(svcDiskPath), true, `Missing service image on disk: ${svc.image}`);
  }

  const ids = new Set(PROFESSIONALS.map((p) => p.id));
  const names = new Set(PROFESSIONALS.map((p) => p.name));
  const biodatas = new Set(
    PROFESSIONALS.map((p) => `${p.biodata?.hometown}|${p.biodata?.qualification}|${p.biodata?.notableStrength}`)
  );

  assert.equal(ids.size, 110, 'All 110 professional IDs must be unique');
  assert.equal(names.size, 110, 'All 110 professional names must be unique');
  assert.equal(biodatas.size, 110, 'All 110 professionals must have distinct biodata');

  for (const pro of PROFESSIONALS) {
    assert.ok(pro.photo && pro.photo.startsWith('/src/assets/images/'), `Missing photo on ${pro.id}`);
    const diskPath = path.resolve(process.cwd(), pro.photo.replace(/^\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing portrait image file on disk: ${pro.photo}`);

    assert.ok(pro.biodata, `Missing biodata on ${pro.id}`);
    assert.ok(pro.biodata.hometown.trim().length > 2);
    assert.ok(pro.biodata.qualification.trim().length > 4);
    assert.ok(pro.biodata.certification.trim().length > 4);
    assert.ok(pro.biodata.workStyle.trim().length > 8);
    assert.ok(pro.biodata.notableStrength.trim().length > 8);
    assert.ok(pro.biodata.interests.trim().length > 4);
  }
});

test('rankChefsByCompatibility ranks both Chef specialists accurately by dietary, cuisine, and capacity', () => {
  const chefPros = PROFESSIONALS.filter((p) => p.serviceSlug === 'chef');
  assert.equal(chefPros.length, 2);

  const jainRanked = rankChefsByCompatibility(chefPros, {
    ...DEFAULT_CHEF_CONFIG,
    cuisines: ['Rajasthani', 'South Indian'],
    dietaryMode: 'Jain (no onion/garlic/roots)',
    headcountTier: '4-8',
  });
  assert.equal(jainRanked.length, 2);
  assert.equal(jainRanked[0].pro.id, 'pro-chef-aayushi-jain');
  assert.ok(jainRanked[0].match.scorePercent > jainRanked[1].match.scorePercent);
  assert.equal(jainRanked[0].match.dietaryMatched, true);
  assert.equal(jainRanked[1].match.dietaryMatched, false);

  const largeEventRanked = rankChefsByCompatibility(chefPros, {
    ...DEFAULT_CHEF_CONFIG,
    cuisines: ['Mughlai', 'Live Chaat & Street Food'],
    dietaryMode: 'Non-Veg',
    headcountTier: '25-50+',
  });
  assert.equal(largeEventRanked.length, 2);
  assert.equal(largeEventRanked[0].pro.id, 'pro-chef-samarth-kulkarni');
  assert.equal(largeEventRanked[0].match.capacityOk, true);
  assert.equal(largeEventRanked[1].match.capacityOk, false);
});

test('calculateChefEstimate computes dynamic indicative pricing and switches 25-50+ to Custom Quote', () => {
  const solo = calculateChefEstimate(999, {
    ...DEFAULT_CHEF_CONFIG,
    headcountTier: '1-2',
    addOns: [],
  });
  assert.equal(solo.requiresCustomQuote, false);
  assert.equal(solo.estimatedTotal, 999);

  const small = calculateChefEstimate(999, {
    ...DEFAULT_CHEF_CONFIG,
    headcountTier: '4-8',
    addOns: ['grocery-sourcing', 'post-meal-cleanup'],
  });
  assert.equal(small.requiresCustomQuote, false);
  assert.equal(small.addOnsTotal, 399);
  assert.equal(small.estimatedTotal, 999 + 600 + 399);

  const mid = calculateChefEstimate(1149, {
    ...DEFAULT_CHEF_CONFIG,
    headcountTier: '10-20',
    addOns: ['crockery-chafing', 'post-meal-cleanup'],
  });
  assert.equal(mid.requiresCustomQuote, false);
  assert.equal(mid.estimatedTotal, 1149 + 2200 + 1499 + 399);

  const large = calculateChefEstimate(999, {
    ...DEFAULT_CHEF_CONFIG,
    headcountTier: '25-50+',
    addOns: ['grocery-sourcing', 'crockery-chafing'],
  });
  assert.equal(large.requiresCustomQuote, true);
  assert.equal(large.estimatedTotal, null);
});

test('buildChefRequirementsBrief embeds all selections and clamps safely under Firestore 1500 char limit', () => {
  const brief = buildChefRequirementsBrief(
    {
      cuisines: ['North Indian', 'Mughlai', 'Bakery & Desserts'],
      dietaryMode: 'Jain (no onion/garlic/roots)',
      separateCookware: true,
      dedicatedOilCounter: true,
      allergenNotes: 'No peanuts or tree nuts',
      headcountTier: '25-50+',
      addOns: ['grocery-sourcing', 'crockery-chafing', 'menu-tasting-note'],
      hostNotes: 'A'.repeat(2000),
    },
    'Aayushi Jain'
  );
  assert.ok(brief.includes('Custom Quote (25–50+ Guests)'));
  assert.ok(brief.includes('Preferred Chef: Aayushi Jain'));
  assert.ok(brief.includes('North Indian, Mughlai, Bakery & Desserts'));
  assert.ok(brief.includes('Jain (no onion/garlic/roots)'));
  assert.ok(brief.includes('Separate cookware/utensils'));
  assert.ok(brief.includes('Dedicated oil & prep counter'));
  assert.ok(brief.includes('No peanuts or tree nuts'));
  assert.ok(brief.includes('Grocery sourcing (At actuals)'));
  assert.ok(brief.length <= 1500);
});
