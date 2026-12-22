// server.ts
import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

// src/data/services.ts
var SERVICE_GROUP_META = [
  {
    code: "Category A",
    group: "Events & Celebrations",
    shortLabel: "Events",
    heading: "Category A: Events & Celebrations"
  },
  {
    code: "Category B",
    group: "Fashion & Personal Services",
    shortLabel: "Fashion & Personal",
    heading: "Category B: Fashion & Personal Services"
  },
  {
    code: "Category C",
    group: "Education & Guidance",
    shortLabel: "Education",
    heading: "Category C: Education & Guidance"
  },
  {
    code: "Category D",
    group: "Legal & Financial Services",
    shortLabel: "Legal & Finance",
    heading: "Category D: Legal & Financial Services"
  },
  {
    code: "Category E",
    group: "Real Estate & Design",
    shortLabel: "Real Estate & Design",
    heading: "Category E: Real Estate & Design"
  },
  {
    code: "Category F",
    group: "Fitness & Wellness",
    shortLabel: "Fitness & Wellness",
    heading: "Category F: Fitness & Wellness"
  },
  {
    code: "Category G",
    group: "Digital & Creative Services",
    shortLabel: "Digital & Creative",
    heading: "Category G: Digital & Creative Services"
  },
  {
    code: "Category H",
    group: "Home & Maintenance",
    shortLabel: "Home & Maintenance",
    heading: "Category H: Home & Maintenance"
  },
  {
    code: "Category I",
    group: "Pet & Other Services",
    shortLabel: "Pet & Other",
    heading: "Category I: Pet & Other Services"
  }
];
var SERVICE_GROUPS = SERVICE_GROUP_META.map((m) => m.group);
var IMG = {
  events: "/src/assets/images/svc_event_organizer_1794802899543.jpg",
  photo: "/src/assets/images/svc_photography_1794802901084.jpg",
  caterer: "/src/assets/images/svc_private_chef_1794802899511.jpg",
  beauty: "/src/assets/images/svc_styling_beauty_1794802901967.jpg",
  chauffeur: "/src/assets/images/svc_chauffeur_1794802898924.jpg",
  tech: "/src/assets/images/svc_tech_cyber_1794802899794.jpg",
  property: "/src/assets/images/svc_property_home_1794802901307.jpg",
  garden: "/src/assets/images/svc_gardening_1794802900955.jpg",
  pet: "/src/assets/images/svc_pet_care_1794802900180.jpg",
  home: "/src/assets/images/hero_indian_home_1794802897644.jpg"
};
var RAW_SERVICES = [
  // CATEGORY A: EVENTS AND CELEBRATIONS (7)
  {
    id: "svc-event-organizer",
    slug: "event-organizer",
    name: "Event Organizer",
    shortName: "Event Organizer",
    group: "Events & Celebrations",
    shortDescription: "End-to-end planning and on-site coordination for birthdays, corporate meets, and family celebrations.",
    fullDescription: "Coordinate venues, decor, sound, vendors, guest flow, and run-of-show timelines across Delhi NCR with transparent management fees.",
    image: IMG.events,
    startingPrice: 4999,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "onwards / event",
    tier2Label: "Private Party Coordination",
    tier2Amount: 8999,
    tier2Unit: "per event",
    tier3Label: "Corporate / Large Function",
    tier3Amount: null,
    tier3Unit: "custom quote",
    tierNotes: "Final vendor payouts and venue deposits are quoted separately after scope review.",
    options: ["Birthday Party", "Corporate Event", "Anniversary Setup", "Vendor Coordination", "Stage & Decor"],
    keywords: ["event", "organizer", "party", "planner", "corporate", "celebration", "decor", "function"],
    popular: true,
    averageRating: 4.8,
    defaultAvailability: "weekends",
    minDistanceKm: 2.1
  },
  {
    id: "svc-wedding-planner",
    slug: "wedding-planner",
    name: "Wedding Planner",
    shortName: "Wedding Planner",
    group: "Events & Celebrations",
    shortDescription: "Full-service wedding design, ritual coordination, guest hospitality, and multi-day venue logistics.",
    fullDescription: "Plan haldi, mehendi, sangeet, and wedding ceremonies across Delhi NCR farmhouses and banquet halls with dedicated on-ground coordinators.",
    image: IMG.events,
    startingPrice: 19999,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "onwards / planning",
    tier2Label: "Single-Function Management",
    tier2Amount: 29999,
    tier2Unit: "per function",
    tier3Label: "Full Multi-Day Wedding",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Full Wedding Planning", "Mehendi & Sangeet", "Decor & Florals", "Hospitality Desk", "Day-Of Coordination"],
    keywords: ["wedding", "shaadi", "planner", "sangeet", "mehendi", "haldi", "bridal", "venue"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "flexible",
    minDistanceKm: 3.4
  },
  {
    id: "svc-photographer",
    slug: "photographer",
    name: "Photographer",
    shortName: "Photographer",
    group: "Events & Celebrations",
    shortDescription: "Event, portrait, product, and candid photography with edited high-resolution gallery delivery.",
    fullDescription: "Book experienced Delhi NCR photographers equipped with full-frame gear and lighting for weddings, family portraits, corporate headshots, and brand shoots.",
    image: IMG.photo,
    startingPrice: 2499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "Half-Day Event Coverage",
    tier2Amount: 5499,
    tier2Unit: "up to 4 hrs",
    tier3Label: "Full-Day Event / Wedding",
    tier3Amount: 11999,
    tier3Unit: "full day",
    options: ["Event Photography", "Portrait Shoot", "Product Photography", "Pre-Wedding Shoot", "Corporate Headshots"],
    keywords: ["photographer", "photography", "photo", "camera", "portrait", "candid", "shoot", "wedding photos"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "weekends",
    minDistanceKm: 1.8
  },
  {
    id: "svc-videographer",
    slug: "videographer",
    name: "Videographer",
    shortName: "Videographer",
    group: "Events & Celebrations",
    shortDescription: "4K event films, cinematic highlight reels, brand promos, and multi-cam coverage.",
    fullDescription: "Capture celebrations, conferences, and commercial launches with gimbal-stabilized 4K cameras, clean audio recording, and color-graded reels.",
    image: IMG.photo,
    startingPrice: 3499,
    pricingMethod: "half-day",
    pricingUnitLabel: "onwards / shoot",
    tier2Label: "Full-Day Multi-Cam Shoot",
    tier2Amount: 9999,
    tier2Unit: "full day",
    tier3Label: "Drone + Cinematic Film Package",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Wedding Film", "Event Highlight Reel", "Corporate Video", "Drone Coverage", "Reels & Short Clips"],
    keywords: ["videographer", "video", "film", "cinematic", "4k", "drone", "reel", "shoot"],
    averageRating: 4.8,
    defaultAvailability: "weekends",
    minDistanceKm: 2.5
  },
  {
    id: "svc-dj-and-music-performer",
    slug: "dj-and-music-performer",
    name: "DJ and Music Performer",
    shortName: "DJ & Music",
    group: "Events & Celebrations",
    shortDescription: "Live DJs, acoustic singers, bands, and curated sound setups for parties and receptions.",
    fullDescription: "Energize house parties, sangeet nights, cocktail evenings, and corporate mixers with pro controllers, PA speakers, and live vocalists.",
    image: IMG.events,
    startingPrice: 3999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / event",
    tier2Label: "DJ + Basic Sound & Lights",
    tier2Amount: 7999,
    tier2Unit: "4-hour set",
    tier3Label: "Live Band / Full Stage Audio",
    tier3Amount: 14999,
    tier3Unit: "per event",
    options: ["Party DJ", "Sangeet DJ", "Acoustic Singer", "Live Band", "Sound & Lighting"],
    keywords: ["dj", "music", "singer", "band", "performer", "sound", "sangeet", "acoustic"],
    averageRating: 4.8,
    defaultAvailability: "weekends",
    minDistanceKm: 2.9
  },
  {
    id: "svc-caterer",
    slug: "caterer",
    name: "Caterer",
    shortName: "Caterer",
    group: "Events & Celebrations",
    shortDescription: "Custom multi-cuisine catering, live chaat counters, and buffet service for gatherings.",
    fullDescription: "Deliver memorable vegetarian, Jain, North Indian, South Indian, and continental spreads with chafing dishes, uniformed servers, and clean teardown.",
    image: IMG.caterer,
    startingPrice: 650,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "onwards / plate",
    tier2Label: "Small Gathering (15\u201330 guests)",
    tier2Amount: 14999,
    tier2Unit: "package start",
    tier3Label: "Wedding / Large Buffet",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Home Party Catering", "Corporate Lunch Buffet", "Live Food Counters", "Wedding Catering", "Snacks & Hi-Tea"],
    keywords: ["caterer", "catering", "food", "buffet", "party food", "menu", "veg", "snacks"],
    popular: true,
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 2.3
  },
  {
    id: "svc-makeup-artist",
    slug: "makeup-artist",
    name: "Makeup Artist",
    shortName: "Makeup Artist",
    group: "Events & Celebrations",
    shortDescription: "Bridal, party, HD, and airbrush makeup plus hairstyling and saree draping at your venue.",
    fullDescription: "Look camera-ready with hygiene-first pro makeup kits tailored to Indian skin tones, lighting conditions, and long-wear event schedules.",
    image: IMG.beauty,
    startingPrice: 1999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / look",
    tier2Label: "HD Party Makeup + Hair",
    tier2Amount: 3499,
    tier2Unit: "per person",
    tier3Label: "Bridal Makeup Package",
    tier3Amount: 12999,
    tier3Unit: "full bridal",
    options: ["Party Makeup", "Bridal Makeup", "Airbrush Makeup", "Hairstyling", "Saree & Dupatta Draping"],
    keywords: ["makeup", "mua", "bridal", "party makeup", "hairstyling", "airbrush", "draping", "glam"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "weekends",
    minDistanceKm: 1.9
  },
  // CATEGORY B: FASHION AND PERSONAL SERVICES (6)
  {
    id: "svc-fashion-designer",
    slug: "fashion-designer",
    name: "Fashion Designer",
    shortName: "Fashion Designer",
    group: "Fashion & Personal Services",
    shortDescription: "Bespoke ethnic wear, bridal couture, Indo-western outfits, and custom fabric consultations.",
    fullDescription: "Collaborate directly with independent Delhi NCR designers for custom silhouettes, hand embroidery coordination, fittings, and occasion wear.",
    image: IMG.beauty,
    startingPrice: 1999,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "consultation start",
    tier2Label: "Custom Festive Outfit Design",
    tier2Amount: 6500,
    tier2Unit: "design fee",
    tier3Label: "Bridal / Trousseau Collection",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Bridal Trousseau", "Custom Ethnic Wear", "Indo-Western Design", "Fabric Sourcing", "Outfit Redesign"],
    keywords: ["fashion", "designer", "boutique", "couture", "lehenga", "kurta", "bridal wear", "custom outfit"],
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 2.7
  },
  {
    id: "svc-tailor",
    slug: "tailor",
    name: "Tailor",
    shortName: "Tailor",
    group: "Fashion & Personal Services",
    shortDescription: "At-home measurements, custom stitching, suit tailoring, and precision alterations.",
    fullDescription: "Skip boutique queues with doorstep measurement pickups, blouse stitching, men\u2019s suiting alterations, and quick turnaround fittings.",
    image: IMG.beauty,
    startingPrice: 399,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / garment",
    tier2Label: "Blouse / Kurta Custom Stitch",
    tier2Amount: 899,
    tier2Unit: "per piece",
    tier3Label: "2-Piece Suit / Bandhgala",
    tier3Amount: 4499,
    tier3Unit: "per set",
    options: ["Alterations & Fitting", "Blouse Stitching", "Suit Tailoring", "Kurta & Ethnic Stitch", "Doorstep Measurement"],
    keywords: ["tailor", "stitching", "alteration", "fitting", "blouse", "suit", "hemming", "boutique"],
    averageRating: 4.7,
    defaultAvailability: "today",
    minDistanceKm: 1.4
  },
  {
    id: "svc-personal-stylist",
    slug: "personal-stylist",
    name: "Personal Stylist",
    shortName: "Personal Stylist",
    group: "Fashion & Personal Services",
    shortDescription: "Wardrobe audits, occasion lookbooks, capsule styling, and assisted personal shopping.",
    fullDescription: "Refine your personal or professional image with curated outfits for weddings, executive roles, shoots, and seasonal wardrobe refreshes.",
    image: IMG.beauty,
    startingPrice: 1499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "Wardrobe Audit & Lookbook",
    tier2Amount: 3499,
    tier2Unit: "3-hour session",
    tier3Label: "Personal Shopping Day",
    tier3Amount: 5999,
    tier3Unit: "half day",
    options: ["Wardrobe Audit", "Wedding Styling", "Personal Shopping", "Corporate Image", "Capsule Wardrobe"],
    keywords: ["stylist", "styling", "wardrobe", "fashion", "shopping", "outfit", "lookbook", "grooming"],
    averageRating: 4.8,
    defaultAvailability: "weekends",
    minDistanceKm: 2.2
  },
  {
    id: "svc-beauty-professional",
    slug: "beauty-professional",
    name: "Beauty Professional",
    shortName: "Beauty Pro",
    group: "Fashion & Personal Services",
    shortDescription: "Salon-at-home facials, grooming, waxing, manicures, pedicures, and hair spa treatments.",
    fullDescription: "Enjoy hygienic single-use kits and branded skincare at home with trained beauticians across South Delhi, Gurugram, Noida, and Central Delhi.",
    image: IMG.beauty,
    startingPrice: 699,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / visit",
    tier2Label: "Glow Facial + Cleanup",
    tier2Amount: 1499,
    tier2Unit: "per session",
    tier3Label: "Full Salon-at-Home Package",
    tier3Amount: 2999,
    tier3Unit: "combo package",
    options: ["Facial & Skincare", "Hair Spa & Cut", "Manicure & Pedicure", "Waxing & Threading", "Pre-Event Grooming"],
    keywords: ["beauty", "beautician", "salon", "facial", "manicure", "pedicure", "waxing", "grooming"],
    popular: true,
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 1.5
  },
  {
    id: "svc-personal-assistant",
    slug: "personal-assistant",
    name: "Personal Assistant",
    shortName: "Personal Assistant",
    group: "Fashion & Personal Services",
    shortDescription: "Reliable day-to-day scheduling, travel bookings, executive follow-ups, and personal admin help.",
    fullDescription: "Hire discreet part-time or day-basis personal assistants to handle calendars, travel itineraries, vendor calls, correspondence, and household coordination.",
    image: IMG.home,
    startingPrice: 799,
    pricingMethod: "half-day",
    pricingUnitLabel: "onwards / shift",
    tier2Label: "Full-Day Personal Support",
    tier2Amount: 1499,
    tier2Unit: "8-hour day",
    tier3Label: "Monthly Retainer Support",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Calendar & Scheduling", "Travel Itineraries", "Executive Follow-Ups", "Event Guest Admin", "Home Vendor Coordination"],
    keywords: ["personal assistant", "pa", "executive assistant", "scheduling", "admin", "assistant", "coordinator"],
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 2
  },
  {
    id: "svc-chauffeur-driver",
    slug: "chauffeur-driver",
    name: "Chauffeur / Driver",
    shortName: "Chauffeur / Driver",
    group: "Fashion & Personal Services",
    shortDescription: "Background-checked drivers for your own car across hourly city trips, airport runs, and outstation travel.",
    fullDescription: "Experienced Delhi NCR chauffeurs familiar with automatic, manual, and luxury sedans/SUVs for daily commutes, evening events, and highway trips.",
    image: IMG.chauffeur,
    startingPrice: 499,
    pricingMethod: "hourly",
    pricingUnitLabel: "onwards / 2 hrs",
    tier2Label: "Full-Day City Chauffeur",
    tier2Amount: 1199,
    tier2Unit: "8-hour shift",
    tier3Label: "Outstation Highway Drive",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Personal Driver", "Airport Transfer", "Evening Event Driver", "Outstation Trips", "Corporate Chauffeur"],
    keywords: ["driver", "chauffeur", "car driver", "airport", "outstation", "valet", "commute", "drive"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "today",
    minDistanceKm: 1.6
  },
  // CATEGORY C: EDUCATION AND GUIDANCE (4)
  {
    id: "svc-tutor",
    slug: "tutor",
    name: "Tutor",
    shortName: "Tutor",
    group: "Education & Guidance",
    shortDescription: "One-on-one home and online tutoring for CBSE, ICSE, IB, maths, science, and languages.",
    fullDescription: "Match with subject-specialist tutors for school boards, competitive exam prep, spoken English, and foundational learning across all Delhi NCR zones.",
    image: IMG.tech,
    startingPrice: 499,
    pricingMethod: "hourly",
    pricingUnitLabel: "onwards / hour",
    tier2Label: "Board Exam Intensive",
    tier2Amount: 799,
    tier2Unit: "per hour",
    tier3Label: "Monthly Tuition Plan",
    tier3Amount: 5499,
    tier3Unit: "12 sessions",
    options: ["Maths & Science", "English & Languages", "Board Exam Prep", "JEE / NEET Basics", "Online Tutoring"],
    keywords: ["tutor", "tuition", "teacher", "cbse", "icse", "maths", "science", "coaching", "study"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "today",
    minDistanceKm: 1.5
  },
  {
    id: "svc-career-counsellor",
    slug: "career-counsellor",
    name: "Career Counsellor",
    shortName: "Career Counsellor",
    group: "Education & Guidance",
    shortDescription: "Structured stream selection, psychometric guidance, resume strategy, and career pivot coaching.",
    fullDescription: "Gain clarity for Class 10/12 choices, college majors, job transitions, and interview preparation with certified Delhi NCR career counsellors.",
    image: IMG.home,
    startingPrice: 999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "Psychometric Assessment + Review",
    tier2Amount: 2499,
    tier2Unit: "full package",
    tier3Label: "Career Pivot Coaching (3 Sessions)",
    tier3Amount: 4999,
    tier3Unit: "package",
    options: ["Stream Selection", "Resume & LinkedIn Review", "Mock Interviews", "Mid-Career Pivot", "Psychometric Test"],
    keywords: ["career", "counsellor", "guidance", "job", "resume", "interview", "stream", "coaching"],
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 2.8
  },
  {
    id: "svc-educational-consultant",
    slug: "educational-consultant",
    name: "Educational Consultant",
    shortName: "Edu Consultant",
    group: "Education & Guidance",
    shortDescription: "University admissions guidance, SOP editing, study-abroad planning, and scholarship advisory.",
    fullDescription: "Navigate Indian and international admissions timelines, shortlisting, documentation, and interview readiness with seasoned educational consultants.",
    image: IMG.home,
    startingPrice: 1499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / consult",
    tier2Label: "College Shortlisting & SOP",
    tier2Amount: 4999,
    tier2Unit: "package",
    tier3Label: "End-to-End Admissions Advisory",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Study Abroad Planning", "SOP & Essay Review", "India UG/PG Admissions", "Scholarship Strategy", "Visa Prep Guidance"],
    keywords: ["education", "consultant", "admissions", "study abroad", "sop", "university", "college", "scholarship"],
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 3.1
  },
  {
    id: "svc-skill-development-trainer",
    slug: "skill-development-trainer",
    name: "Skill Development Trainer",
    shortName: "Skill Trainer",
    group: "Education & Guidance",
    shortDescription: "Practical coaching in public speaking, Excel, coding basics, communication, and leadership.",
    fullDescription: "Level up job-ready and personal skills through hands-on 1:1 workshops tailored for students, professionals, and small teams.",
    image: IMG.tech,
    startingPrice: 799,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "4-Session Skill Sprint",
    tier2Amount: 2999,
    tier2Unit: "4 sessions",
    tier3Label: "Team Corporate Workshop",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Public Speaking", "Communication Skills", "Excel & Productivity", "Coding Foundations", "Personality Development"],
    keywords: ["skill", "trainer", "public speaking", "excel", "communication", "workshop", "upskill", "leadership"],
    averageRating: 4.8,
    defaultAvailability: "weekends",
    minDistanceKm: 2.6
  },
  // CATEGORY D: LEGAL AND FINANCIAL SERVICES (6)
  {
    id: "svc-lawyer",
    slug: "lawyer",
    name: "Lawyer",
    shortName: "Lawyer",
    group: "Legal & Financial Services",
    shortDescription: "Legal consultations, contract drafting, property title review, and notice advisory.",
    fullDescription: "Connect with enrolled advocates across Delhi NCR for civil, property, family, startup, and consumer matters with upfront consultation fees.",
    image: IMG.property,
    startingPrice: 1499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / consult",
    tier2Label: "Contract / Agreement Drafting",
    tier2Amount: 3499,
    tier2Unit: "per document",
    tier3Label: "Litigation / Full Retainer",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Legal Consultation", "Contract Drafting", "Property Title Check", "Legal Notice", "Family & Civil Advisory"],
    keywords: ["lawyer", "advocate", "legal", "court", "contract", "agreement", "notice", "property law"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "flexible",
    minDistanceKm: 2.4
  },
  {
    id: "svc-chartered-accountant",
    slug: "chartered-accountant",
    name: "Chartered Accountant",
    shortName: "Chartered Accountant",
    group: "Legal & Financial Services",
    shortDescription: "Accounting, statutory audits, GST compliance, company registration, and CFO advisory.",
    fullDescription: "Work with qualified CAs for bookkeeping, balance sheets, private limited incorporation, ROC filings, and quarterly compliance checks.",
    image: IMG.property,
    startingPrice: 1999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / consult",
    tier2Label: "GST & Monthly Bookkeeping",
    tier2Amount: 4999,
    tier2Unit: "per month",
    tier3Label: "Statutory Audit / Incorporation",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["GST Registration & Filing", "Company Incorporation", "Bookkeeping & Audit", "ROC Compliance", "Business Accounting"],
    keywords: ["ca", "chartered accountant", "gst", "audit", "accounting", "company registration", "finance", "roc"],
    averageRating: 4.9,
    defaultAvailability: "flexible",
    minDistanceKm: 2.9
  },
  {
    id: "svc-tax-consultant",
    slug: "tax-consultant",
    name: "Tax Consultant",
    shortName: "Tax Consultant",
    group: "Legal & Financial Services",
    shortDescription: "ITR filing, capital gains planning, TDS compliance, and tax notice resolution.",
    fullDescription: "File accurate individual, freelance, and business returns while optimizing eligible deductions across income tax and GST regimes.",
    image: IMG.property,
    startingPrice: 999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / filing",
    tier2Label: "Capital Gains / Business ITR",
    tier2Amount: 2999,
    tier2Unit: "per return",
    tier3Label: "Tax Notice & Assessment Support",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Salaried ITR Filing", "Freelancer / Business Tax", "Capital Gains Tax", "TDS Returns", "Notice Resolution"],
    keywords: ["tax", "itr", "income tax", "tds", "gst", "tax consultant", "capital gains", "filing"],
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 2.1
  },
  {
    id: "svc-stockbroker",
    slug: "stockbroker",
    name: "Stockbroker",
    shortName: "Stockbroker",
    group: "Legal & Financial Services",
    shortDescription: "Demat onboarding, equity execution guidance, portfolio review, and brokerage setup.",
    fullDescription: "Get structured onboarding for equity, ETF, bond, and mutual fund accounts with clear brokerage fee disclosures and market execution support.",
    image: IMG.tech,
    startingPrice: 999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / consult",
    tier2Label: "Portfolio Allocation Review",
    tier2Amount: 2499,
    tier2Unit: "per review",
    tier3Label: "Dedicated Desk Onboarding",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Demat Account Setup", "Equity Advisory Basics", "Portfolio Review", "IPO & Bonds Desk", "SIP Setup Support"],
    keywords: ["stockbroker", "stocks", "equity", "demat", "trading", "shares", "ipo", "portfolio", "broker"],
    averageRating: 4.7,
    defaultAvailability: "flexible",
    minDistanceKm: 3.3
  },
  {
    id: "svc-insurance-agent",
    slug: "insurance-agent",
    name: "Insurance Agent",
    shortName: "Insurance Agent",
    group: "Legal & Financial Services",
    shortDescription: "Term life, family health, motor, home, and business insurance comparisons and claims help.",
    fullDescription: "Compare policy exclusions, cashless hospital networks, and renewal options objectively with end-to-end documentation and claims assistance.",
    image: IMG.property,
    startingPrice: 499,
    pricingMethod: "session-based",
    pricingUnitLabel: "advisory session",
    tier2Label: "Family Health Policy Audit",
    tier2Amount: 999,
    tier2Unit: "per audit",
    tier3Label: "Claims Filing Assistance",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Term Life Insurance", "Family Health Cover", "Motor Insurance", "Home & Asset Cover", "Claims Assistance"],
    keywords: ["insurance", "health insurance", "term plan", "mediclaim", "policy", "claims", "motor insurance"],
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 2
  },
  {
    id: "svc-financial-services-professional",
    slug: "financial-services-professional",
    name: "Financial Services Professional",
    shortName: "Financial Services",
    group: "Legal & Financial Services",
    shortDescription: "Goal-based budgeting, retirement roadmaps, loan readiness, and debt consolidation reviews.",
    fullDescription: "Build resilient household or small-business financial plans covering emergency reserves, home loan eligibility, cash-flow tracking, and retirement goals.",
    image: IMG.property,
    startingPrice: 1299,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "Comprehensive Financial Plan",
    tier2Amount: 3999,
    tier2Unit: "per plan",
    tier3Label: "SME Cash-Flow Advisory",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Goal-Based Planning", "Home Loan Advisory", "Retirement Roadmap", "Budget & Cash Flow", "Mutual Fund Basics"],
    keywords: ["financial", "finance", "planner", "wealth", "retirement", "loan", "budget", "investment"],
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 2.8
  },
  // CATEGORY E: REAL ESTATE AND DESIGN (5)
  {
    id: "svc-real-estate-agent",
    slug: "real-estate-agent",
    name: "Real Estate Agent",
    shortName: "Real Estate Agent",
    group: "Real Estate & Design",
    shortDescription: "Buy, sell, or lease residential flats, builder floors, and commercial spaces in Delhi NCR.",
    fullDescription: "Connect with locality-focused agents for shortlisted site visits, rental negotiations, registry support, and verified market comparables.",
    image: IMG.property,
    startingPrice: 999,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "site tour / consult",
    tier2Label: "Rental Shortlist & Visits",
    tier2Amount: 1999,
    tier2Unit: "curated tour",
    tier3Label: "Sale / Lease Brokerage",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Buy Residential Home", "Rent Apartment / Floor", "Commercial Leasing", "Site Visits", "Lease Negotiation"],
    keywords: ["real estate", "broker", "property", "flat", "rent", "buy house", "commercial", "agent"],
    averageRating: 4.7,
    defaultAvailability: "today",
    minDistanceKm: 2.2
  },
  {
    id: "svc-architect",
    slug: "architect",
    name: "Architect",
    shortName: "Architect",
    group: "Real Estate & Design",
    shortDescription: "Floor plans, 3D elevations, structural coordination, and municipal approval drawings.",
    fullDescription: "Design new residences, builder floors, renovations, and office layouts with experienced architects who balance light, ventilation, and Vastu preferences.",
    image: IMG.property,
    startingPrice: 3999,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "concept consult",
    tier2Label: "2D Floor Plan & Layout",
    tier2Amount: 14999,
    tier2Unit: "per project",
    tier3Label: "Full Architectural Turnkey",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["2D Floor Plans", "3D Elevation Design", "Renovation Drawings", "Vastu-Aligned Layout", "Site Supervision"],
    keywords: ["architect", "architecture", "floor plan", "elevation", "building design", "vastu", "map"],
    averageRating: 4.9,
    defaultAvailability: "flexible",
    minDistanceKm: 3
  },
  {
    id: "svc-interior-designer",
    slug: "interior-designer",
    name: "Interior Designer",
    shortName: "Interior Designer",
    group: "Real Estate & Design",
    shortDescription: "Modular kitchens, lighting, furniture styling, false ceilings, and complete home interiors.",
    fullDescription: "Transform apartments, villas, and studios with curated moodboards, 3D renders, material sourcing, and disciplined contractor supervision.",
    image: IMG.property,
    startingPrice: 2499,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "design consult",
    tier2Label: "Single Room 3D Design",
    tier2Amount: 8999,
    tier2Unit: "per room",
    tier3Label: "Full Home Interior Execution",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Full Home Interiors", "Modular Kitchen", "Living Room Styling", "3D Visualization", "Lighting & Decor"],
    keywords: ["interior", "designer", "decor", "modular kitchen", "furniture", "lighting", "renovation", "3d"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "flexible",
    minDistanceKm: 2.3
  },
  {
    id: "svc-home-designer",
    slug: "home-designer",
    name: "Home Designer",
    shortName: "Home Designer",
    group: "Real Estate & Design",
    shortDescription: "Budget-friendly room makeovers, space optimization, terrace corners, and color palettes.",
    fullDescription: "Refresh your home without full demolition using smart storage layouts, paint palettes, curtains, rugs, and functional furniture plans.",
    image: IMG.home,
    startingPrice: 1499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / consult",
    tier2Label: "Room Refresh Plan",
    tier2Amount: 4499,
    tier2Unit: "per room",
    tier3Label: "Complete Home Styling",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Room Makeover", "Color & Paint Palette", "Balcony / Terrace Corner", "Space Optimization", "Furniture Arrangement"],
    keywords: ["home designer", "makeover", "decor", "layout", "balcony", "palette", "space", "styling"],
    averageRating: 4.8,
    defaultAvailability: "weekends",
    minDistanceKm: 2
  },
  {
    id: "svc-property-consultant",
    slug: "property-consultant",
    name: "Property Consultant",
    shortName: "Property Consultant",
    group: "Real Estate & Design",
    shortDescription: "Pre-purchase due diligence, valuation checks, RERA verification, and investment advisory.",
    fullDescription: "Make informed residential and commercial property decisions with builder track-record checks, yield projections, and registry document checklists.",
    image: IMG.property,
    startingPrice: 1999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / review",
    tier2Label: "RERA & Title Due Diligence",
    tier2Amount: 4999,
    tier2Unit: "per property",
    tier3Label: "Portfolio Investment Advisory",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Valuation Assessment", "RERA Verification", "Pre-Purchase Inspection", "Rental Yield Study", "Registry Guidance"],
    keywords: ["property", "consultant", "rera", "valuation", "investment", "due diligence", "real estate advisory"],
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 3.1
  },
  // CATEGORY F: FITNESS AND WELLNESS (4)
  {
    id: "svc-fitness-trainer",
    slug: "fitness-trainer",
    name: "Fitness Trainer",
    shortName: "Fitness Trainer",
    group: "Fitness & Wellness",
    shortDescription: "Personalized strength, fat-loss, mobility, and functional training at home or nearby gym.",
    fullDescription: "Train safely with certified personal trainers who design progressive routines, posture corrections, and weekly check-ins around your schedule.",
    image: IMG.home,
    startingPrice: 699,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "12-Session Monthly Plan",
    tier2Amount: 6999,
    tier2Unit: "per month",
    tier3Label: "Transformation Coaching",
    tier3Amount: 11999,
    tier3Unit: "20 sessions",
    options: ["Strength Training", "Weight Loss Program", "Home Workout Coach", "Mobility & Rehab", "Senior Fitness"],
    keywords: ["fitness", "trainer", "gym", "workout", "strength", "weight loss", "personal trainer", "exercise"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "today",
    minDistanceKm: 1.5
  },
  {
    id: "svc-dietitian",
    slug: "dietitian",
    name: "Dietitian",
    shortName: "Dietitian",
    group: "Fitness & Wellness",
    shortDescription: "Practical Indian meal plans for weight goals, diabetes, PCOS, sports fuel, and gut health.",
    fullDescription: "Work with qualified clinical nutritionists and dietitians who build sustainable home-cooked meal charts with weekly follow-ups.",
    image: IMG.caterer,
    startingPrice: 799,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / consult",
    tier2Label: "Monthly Custom Diet Plan",
    tier2Amount: 2499,
    tier2Unit: "4 weeks",
    tier3Label: "3-Month Clinical Program",
    tier3Amount: 5999,
    tier3Unit: "12 weeks",
    options: ["Weight Management", "PCOS & Thyroid Nutrition", "Diabetes Meal Plan", "Sports Nutrition", "Family Diet Chart"],
    keywords: ["dietitian", "nutrition", "diet", "weight loss", "meal plan", "nutritionist", "health", "pcos"],
    averageRating: 4.9,
    defaultAvailability: "flexible",
    minDistanceKm: 2.2
  },
  {
    id: "svc-yoga-instructor",
    slug: "yoga-instructor",
    name: "Yoga Instructor",
    shortName: "Yoga Instructor",
    group: "Fitness & Wellness",
    shortDescription: "Home and online Hatha, Vinyasa, pranayama, prenatal, and restorative yoga sessions.",
    fullDescription: "Build flexibility, calm breathing, and core strength with certified yoga teachers offering sunrise 1:1 classes and family group sessions.",
    image: IMG.garden,
    startingPrice: 599,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "Monthly Yoga (12 Classes)",
    tier2Amount: 5499,
    tier2Unit: "per month",
    tier3Label: "Prenatal / Therapeutic Yoga",
    tier3Amount: 6999,
    tier3Unit: "12 classes",
    options: ["Hatha & Vinyasa", "Pranayama & Breathwork", "Prenatal Yoga", "Back Pain Relief", "Online Live Yoga"],
    keywords: ["yoga", "instructor", "pranayama", "meditation", "flexibility", "prenatal", "hatha", "vinyasa"],
    averageRating: 4.9,
    defaultAvailability: "today",
    minDistanceKm: 1.7
  },
  {
    id: "svc-wellness-professional",
    slug: "wellness-professional",
    name: "Wellness Professional",
    shortName: "Wellness Pro",
    group: "Fitness & Wellness",
    shortDescription: "Stress management, mindfulness coaching, sleep routines, and holistic lifestyle guidance.",
    fullDescription: "Restore daily balance with evidence-informed wellness coaches covering ergonomic habits, burnout recovery, meditation, and breathwork.",
    image: IMG.garden,
    startingPrice: 899,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "Stress & Sleep Reset (4 Sessions)",
    tier2Amount: 3199,
    tier2Unit: "package",
    tier3Label: "Corporate Wellness Workshop",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Mindfulness & Meditation", "Stress & Burnout Coaching", "Sleep Hygiene Plan", "Holistic Routine Audit", "Ergonomic Wellness"],
    keywords: ["wellness", "mindfulness", "stress", "meditation", "sleep", "holistic", "mental wellbeing", "coach"],
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 2.5
  },
  // CATEGORY G: DIGITAL AND CREATIVE SERVICES (7)
  {
    id: "svc-graphic-designer",
    slug: "graphic-designer",
    name: "Graphic Designer",
    shortName: "Graphic Designer",
    group: "Digital & Creative Services",
    shortDescription: "Logos, brand identity kits, pitch decks, social creatives, flyers, and packaging design.",
    fullDescription: "Collaborate with creative designers for sharp print and digital assets delivered with editable source files and transparent revision rounds.",
    image: IMG.tech,
    startingPrice: 999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / asset",
    tier2Label: "Logo + Brand Kit",
    tier2Amount: 4999,
    tier2Unit: "per kit",
    tier3Label: "Pitch Deck / Packaging Suite",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Logo & Branding", "Social Media Creatives", "Pitch Decks", "Brochures & Flyers", "Packaging Design"],
    keywords: ["graphic", "designer", "logo", "branding", "poster", "pitch deck", "canva", "illustrator"],
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 2.1
  },
  {
    id: "svc-website-developer",
    slug: "website-developer",
    name: "Website Developer",
    shortName: "Web Developer",
    group: "Digital & Creative Services",
    shortDescription: "Responsive business sites, landing pages, e-commerce stores, and speed optimization.",
    fullDescription: "Build fast, mobile-first websites with modern SEO foundations, contact forms, payment gateways, and clean handover documentation.",
    image: IMG.tech,
    startingPrice: 4999,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "onwards / site",
    tier2Label: "5-Page Business Website",
    tier2Amount: 14999,
    tier2Unit: "per project",
    tier3Label: "Custom Web App / E-Commerce",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Landing Page", "Business Website", "E-Commerce Store", "WordPress / Shopify", "Bug Fixes & Speed"],
    keywords: ["website", "developer", "web design", "ecommerce", "shopify", "wordpress", "react", "coding"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "flexible",
    minDistanceKm: 2.4
  },
  {
    id: "svc-social-media-manager",
    slug: "social-media-manager",
    name: "Social Media Manager",
    shortName: "Social Media",
    group: "Digital & Creative Services",
    shortDescription: "Content calendars, Instagram & LinkedIn management, caption writing, and monthly reporting.",
    fullDescription: "Grow brand consistency and community engagement with structured monthly posting plans, reel concepts, comment moderation, and analytics.",
    image: IMG.tech,
    startingPrice: 3999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / month",
    tier2Label: "Growth Plan (16 Posts + 4 Reels)",
    tier2Amount: 9999,
    tier2Unit: "per month",
    tier3Label: "Full Multi-Channel Management",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Instagram Management", "LinkedIn Growth", "Content Calendar", "Community Replies", "Analytics Reports"],
    keywords: ["social media", "instagram", "linkedin", "smm", "manager", "reels", "content calendar", "brand"],
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 2.6
  },
  {
    id: "svc-digital-marketing-specialist",
    slug: "digital-marketing-specialist",
    name: "Digital Marketing Specialist",
    shortName: "Digital Marketing",
    group: "Digital & Creative Services",
    shortDescription: "SEO audits, Google & Meta ad campaigns, local listings, and lead-generation funnels.",
    fullDescription: "Attract qualified Delhi NCR customers through disciplined search optimization, conversion tracking, ad-spend transparency, and landing page tests.",
    image: IMG.tech,
    startingPrice: 2999,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "audit / setup",
    tier2Label: "Monthly SEO + Google Profile",
    tier2Amount: 8999,
    tier2Unit: "per month",
    tier3Label: "Full Performance Ads Retainer",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Google & Meta Ads", "SEO & Local Ranking", "Lead Funnel Setup", "Analytics & GA4", "Email Campaigns"],
    keywords: ["digital marketing", "seo", "google ads", "meta ads", "marketing", "leads", "ppc", "growth"],
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 2.8
  },
  {
    id: "svc-video-editor",
    slug: "video-editor",
    name: "Video Editor",
    shortName: "Video Editor",
    group: "Digital & Creative Services",
    shortDescription: "YouTube edits, Instagram reels, event highlights, subtitles, and motion graphics.",
    fullDescription: "Turn raw footage into crisp, high-retention edits with clean audio leveling, pacing cuts, captions, color grading, and platform-ready exports.",
    image: IMG.photo,
    startingPrice: 799,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / reel",
    tier2Label: "YouTube Long-Form Edit",
    tier2Amount: 2499,
    tier2Unit: "up to 10 min",
    tier3Label: "Monthly Creator Edit Pack",
    tier3Amount: 8999,
    tier3Unit: "12 videos",
    options: ["Instagram Reels / Shorts", "YouTube Editing", "Event Highlight Film", "Captions & Subtitles", "Color Grading"],
    keywords: ["video editor", "editing", "reels", "youtube", "premiere", "subtitles", "color grade", "cuts"],
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 2
  },
  {
    id: "svc-content-creator",
    slug: "content-creator",
    name: "Content Creator",
    shortName: "Content Creator",
    group: "Digital & Creative Services",
    shortDescription: "UGC product videos, scripts, copywriting, blog posts, and short-form shoot concepts.",
    fullDescription: "Produce authentic story-driven photos, vertical videos, and persuasive copy for local businesses, caf\xE9s, D2C brands, and personal channels.",
    image: IMG.photo,
    startingPrice: 1499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / piece",
    tier2Label: "Brand UGC Video Bundle (3 Clips)",
    tier2Amount: 4999,
    tier2Unit: "per bundle",
    tier3Label: "Monthly Content Sprint",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["UGC Product Reels", "Scriptwriting & Hooks", "Blog & Website Copy", "Lifestyle Shoot", "Brand Storytelling"],
    keywords: ["content", "creator", "ugc", "copywriting", "reels", "script", "blog", "influencer"],
    averageRating: 4.7,
    defaultAvailability: "weekends",
    minDistanceKm: 2.2
  },
  {
    id: "svc-business-consultant",
    slug: "business-consultant",
    name: "Business Consultant",
    shortName: "Business Consultant",
    group: "Digital & Creative Services",
    shortDescription: "Go-to-market plans, operations audits, pricing strategy, and startup mentoring.",
    fullDescription: "Gain practical outside perspective for Delhi NCR founders and SMEs across sales processes, vendor cost optimization, pitch readiness, and expansion.",
    image: IMG.home,
    startingPrice: 2499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "Operations & Growth Audit",
    tier2Amount: 7999,
    tier2Unit: "per audit",
    tier3Label: "Quarterly Fractional Advisory",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Startup Strategy", "Sales & Pricing Audit", "Operations Efficiency", "Pitch Deck Review", "Market Expansion"],
    keywords: ["business", "consultant", "strategy", "startup", "operations", "growth", "advisory", "sme"],
    averageRating: 4.9,
    defaultAvailability: "flexible",
    minDistanceKm: 3
  },
  // CATEGORY H: HOME AND MAINTENANCE (10)
  {
    id: "svc-electrician",
    slug: "electrician",
    name: "Electrician",
    shortName: "Electrician",
    group: "Home & Maintenance",
    shortDescription: "Wiring fixes, MCB tripping, switches, fan/light installs, inverter setup, and safety checks.",
    fullDescription: "Resolve power faults quickly with safety-tested electricians carrying multimeters, insulation tools, and transparent per-task rate cards.",
    image: IMG.home,
    startingPrice: 249,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / visit",
    tier2Label: "Fan / Light / Switch Install",
    tier2Amount: 499,
    tier2Unit: "up to 3 units",
    tier3Label: "Full House Wiring Audit",
    tier3Amount: 1499,
    tier3Unit: "inspection",
    options: ["Switch & Socket Repair", "Fan & Light Install", "MCB & Short Circuit", "Inverter / UPS Setup", "Wiring Inspection"],
    keywords: ["electrician", "electrical", "wiring", "mcb", "switch", "fan", "light", "inverter", "power"],
    popular: true,
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 1.2
  },
  {
    id: "svc-plumber",
    slug: "plumber",
    name: "Plumber",
    shortName: "Plumber",
    group: "Home & Maintenance",
    shortDescription: "Leak repairs, tap and mixer fitting, blocked drains, overhead tanks, and bathroom fixtures.",
    fullDescription: "Stop drips, low pressure, and choked pipelines promptly with reliable Delhi NCR plumbers for homes, offices, and rented flats.",
    image: IMG.home,
    startingPrice: 249,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / visit",
    tier2Label: "Tap / Mixer Replacement",
    tier2Amount: 449,
    tier2Unit: "per fixture",
    tier3Label: "Drain Unblocking & Leak Fix",
    tier3Amount: 799,
    tier3Unit: "per job",
    options: ["Leak & Pipe Repair", "Tap & Shower Fitting", "Blocked Drain", "Flush & Cistern Fix", "Water Tank Connection"],
    keywords: ["plumber", "plumbing", "leak", "pipe", "tap", "drain", "bathroom", "water", "cistern"],
    popular: true,
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 1.3
  },
  {
    id: "svc-ac-repair-professional",
    slug: "ac-repair-professional",
    name: "AC Repair Professional",
    shortName: "AC Repair",
    group: "Home & Maintenance",
    shortDescription: "Foam-jet AC servicing, gas refilling, cooling diagnostics, PCB repair, and installation.",
    fullDescription: "Keep split and window ACs running efficiently through Delhi NCR summers with pressure-tested servicing, leak detection, and neat installation.",
    image: IMG.home,
    startingPrice: 499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / unit",
    tier2Label: "Deep Foam-Jet Service",
    tier2Amount: 799,
    tier2Unit: "per split AC",
    tier3Label: "Gas Refill / Installation",
    tier3Amount: 2499,
    tier3Unit: "per job",
    options: ["AC Service & Cleaning", "Gas Refilling", "Cooling Fault Repair", "AC Installation", "Uninstallation & Shift"],
    keywords: ["ac", "air conditioner", "ac repair", "ac service", "gas refill", "split ac", "window ac", "cooling"],
    popular: true,
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 1.4
  },
  {
    id: "svc-appliance-repair-professional",
    slug: "appliance-repair-professional",
    name: "Appliance Repair Professional",
    shortName: "Appliance Repair",
    group: "Home & Maintenance",
    shortDescription: "Diagnostics and repairs for washing machines, refrigerators, microwaves, geysers, and RO purifiers.",
    fullDescription: "Extend the life of everyday home appliances with transparent inspection fees, clear part estimates before replacement, and neat doorstep service.",
    image: IMG.home,
    startingPrice: 349,
    pricingMethod: "session-based",
    pricingUnitLabel: "inspection / visit",
    tier2Label: "RO / Geyser Servicing",
    tier2Amount: 699,
    tier2Unit: "per unit",
    tier3Label: "Fridge / Washer Repair",
    tier3Amount: null,
    tier3Unit: "parts quoted",
    options: ["Washing Machine", "Refrigerator", "Microwave / Oven", "Geyser Repair", "RO Water Purifier"],
    keywords: ["appliance", "repair", "fridge", "refrigerator", "washing machine", "microwave", "geyser", "ro"],
    averageRating: 4.7,
    defaultAvailability: "today",
    minDistanceKm: 1.5
  },
  {
    id: "svc-cleaning-professional",
    slug: "cleaning-professional",
    name: "Cleaning Professional",
    shortName: "Cleaning Pro",
    group: "Home & Maintenance",
    shortDescription: "Deep home cleaning, kitchen degreasing, bathroom sanitizing, sofa and carpet shampooing.",
    fullDescription: "Book trained crews with eco-safe disinfectants and vacuum extractors for move-in resets, festive deep cleans, and recurring upkeep.",
    image: IMG.home,
    startingPrice: 499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / area",
    tier2Label: "Kitchen or Bathroom Deep Clean",
    tier2Amount: 1299,
    tier2Unit: "per space",
    tier3Label: "Full 2BHK / 3BHK Deep Clean",
    tier3Amount: 3499,
    tier3Unit: "full home",
    options: ["Full Home Deep Clean", "Bathroom Sanitizing", "Kitchen Degreasing", "Sofa & Carpet Wash", "Move-In / Move-Out Clean"],
    keywords: ["cleaning", "cleaner", "deep clean", "sofa", "carpet", "bathroom", "kitchen", "housekeeping"],
    popular: true,
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 1.4
  },
  {
    id: "svc-home-organiser",
    slug: "home-organiser",
    name: "Home Organiser",
    shortName: "Home Organiser",
    group: "Home & Maintenance",
    shortDescription: "Decluttering systems, wardrobe zoning, pantry labeling, and efficient storage resets.",
    fullDescription: "Bring calm back to closets, kitchens, kids\u2019 rooms, and storerooms with practical organization workflows designed for daily Indian households.",
    image: IMG.home,
    startingPrice: 999,
    pricingMethod: "half-day",
    pricingUnitLabel: "onwards / session",
    tier2Label: "Wardrobe & Dresser Reset",
    tier2Amount: 1899,
    tier2Unit: "4 hours",
    tier3Label: "Full Kitchen & Pantry System",
    tier3Amount: 3499,
    tier3Unit: "full day",
    options: ["Wardrobe Organizing", "Kitchen & Pantry", "Decluttering Reset", "Home Office Setup", "Storage Labeling"],
    keywords: ["home organiser", "organizer", "declutter", "wardrobe", "pantry", "closet", "storage", "tidy"],
    averageRating: 4.9,
    defaultAvailability: "weekends",
    minDistanceKm: 1.9
  },
  {
    id: "svc-gardening-professional",
    slug: "gardening-professional",
    name: "Gardening Professional",
    shortName: "Gardening Pro",
    group: "Home & Maintenance",
    shortDescription: "Balcony gardens, terrace lawns, pruning, repotting, seasonal planting, and soil care.",
    fullDescription: "Maintain thriving indoor plants, kitchen herbs, and lush outdoor lawns with knowledgeable Delhi NCR gardeners who advise on local seasons.",
    image: IMG.garden,
    startingPrice: 399,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / visit",
    tier2Label: "Balcony Reset & Repotting",
    tier2Amount: 1199,
    tier2Unit: "up to 15 pots",
    tier3Label: "Terrace Garden Makeover",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Lawn & Pruning", "Repotting & Soil Mix", "Balcony Setup", "Pest & Leaf Care", "Monthly Mali Visits"],
    keywords: ["gardening", "gardener", "mali", "plants", "lawn", "balcony", "terrace", "repotting"],
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 1.6
  },
  {
    id: "svc-pest-control-professional",
    slug: "pest-control-professional",
    name: "Pest Control Professional",
    shortName: "Pest Control",
    group: "Home & Maintenance",
    shortDescription: "Low-odor cockroach, ant, termite, bed-bug, and mosquito treatments safe for families.",
    fullDescription: "Eliminate infestations cleanly with gel baits, targeted sprays, and preventive sealing carried out by trained technicians with safety guidance.",
    image: IMG.home,
    startingPrice: 799,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / treatment",
    tier2Label: "2BHK General Pest Control",
    tier2Amount: 1299,
    tier2Unit: "per flat",
    tier3Label: "Termite Drill-Fill Treatment",
    tier3Amount: null,
    tier3Unit: "inspection quote",
    options: ["Cockroach & Ant Gel", "Termite Control", "Bed Bug Treatment", "Mosquito Fogging", "Kitchen Safe Treatment"],
    keywords: ["pest control", "cockroach", "termite", "bed bug", "mosquito", "ants", "fumigation", "spray"],
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 1.8
  },
  {
    id: "svc-carpenter",
    slug: "carpenter",
    name: "Carpenter",
    shortName: "Carpenter",
    group: "Home & Maintenance",
    shortDescription: "Door/lock fixes, furniture assembly, hinge alignment, shelves, and custom woodwork.",
    fullDescription: "Handle loose hinges, stuck doors, modular bed/wardrobe assembly, wall shelves, and bespoke wooden repairs with clean dust cleanup.",
    image: IMG.home,
    startingPrice: 299,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / visit",
    tier2Label: "Furniture Assembly / Shelves",
    tier2Amount: 699,
    tier2Unit: "per job",
    tier3Label: "Custom Cabinet / Woodwork",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Door & Lock Repair", "Furniture Assembly", "Cupboard & Hinge Fix", "Shelf & Wall Mount", "Custom Woodwork"],
    keywords: ["carpenter", "woodwork", "furniture", "door", "lock", "hinge", "assembly", "cabinet", "shelf"],
    averageRating: 4.7,
    defaultAvailability: "today",
    minDistanceKm: 1.5
  },
  {
    id: "svc-painter",
    slug: "painter",
    name: "Painter",
    shortName: "Painter",
    group: "Home & Maintenance",
    shortDescription: "Interior/exterior repainting, accent walls, dampness putty repair, and wood polish.",
    fullDescription: "Get crisp edges, masked furniture protection, primer coats, and clean handover from experienced Delhi NCR painting teams with clear per-sq-ft quotes.",
    image: IMG.property,
    startingPrice: 1499,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "accent wall / visit",
    tier2Label: "Single Room Repaint",
    tier2Amount: 4999,
    tier2Unit: "standard room",
    tier3Label: "Full Home Paint / Texture",
    tier3Amount: null,
    tier3Unit: "per sq.ft quote",
    options: ["Full Home Painting", "Single Room / Accent Wall", "Dampness & Putty Fix", "Texture & Wallpaper", "Door & Wood Polish"],
    keywords: ["painter", "painting", "wall paint", "putty", "polish", "waterproofing", "texture", "whitewash"],
    averageRating: 4.8,
    defaultAvailability: "flexible",
    minDistanceKm: 2
  },
  // CATEGORY I: PET AND OTHER SERVICES (5)
  {
    id: "svc-pet-care-professional",
    slug: "pet-care-professional",
    name: "Pet Care Professional",
    shortName: "Pet Care",
    group: "Pet & Other Services",
    shortDescription: "Loving dog walking, in-home pet sitting, feeding visits, and overnight companionship.",
    fullDescription: "Keep dogs and cats comfortable in their familiar routine with verified Delhi NCR walkers and sitters who share live photo check-ins.",
    image: IMG.pet,
    startingPrice: 349,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / walk",
    tier2Label: "Half-Day Pet Sitting",
    tier2Amount: 899,
    tier2Unit: "up to 5 hrs",
    tier3Label: "Overnight Home Care",
    tier3Amount: 1699,
    tier3Unit: "per night",
    options: ["Dog Walking", "In-Home Pet Sitting", "Feeding & Litter Visits", "Puppy Care", "Overnight Care"],
    keywords: ["pet care", "dog walker", "pet sitting", "dog", "cat", "sitter", "boarding", "pet"],
    averageRating: 4.9,
    defaultAvailability: "today",
    minDistanceKm: 1.6
  },
  {
    id: "svc-pet-groomer",
    slug: "pet-groomer",
    name: "Pet Groomer",
    shortName: "Pet Groomer",
    group: "Pet & Other Services",
    shortDescription: "Doorstep bath, blow-dry, breed-specific haircut, nail trimming, and tick/flea treatment.",
    fullDescription: "Reduce travel stress with gentle, calm grooming sessions at home using pet-safe shampoos, sanitized clippers, and post-groom cleanup.",
    image: IMG.pet,
    startingPrice: 799,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / session",
    tier2Label: "Full Bath + Haircut Groom",
    tier2Amount: 1499,
    tier2Unit: "per pet",
    tier3Label: "Tick Treatment & Spa Pack",
    tier3Amount: 1899,
    tier3Unit: "full spa",
    options: ["Bath & Blow Dry", "Haircut & Styling", "Nail & Ear Cleaning", "De-Shedding Brush", "Anti-Tick Groom"],
    keywords: ["pet groomer", "grooming", "dog bath", "haircut", "nail trim", "cat grooming", "tick", "spa"],
    averageRating: 4.9,
    defaultAvailability: "weekends",
    minDistanceKm: 2.1
  },
  {
    id: "svc-personal-errand-assistant",
    slug: "personal-errand-assistant",
    name: "Personal Errand Assistant",
    shortName: "Errand Assistant",
    group: "Pet & Other Services",
    shortDescription: "Local pickups, parcel drop-offs, grocery runs, queue standing, and quick document errands.",
    fullDescription: "Save hours in Delhi NCR traffic by delegating routine pickups, pharmacy runs, dry-cleaning swaps, gift deliveries, and bank/office drop-offs.",
    image: IMG.chauffeur,
    startingPrice: 299,
    pricingMethod: "hourly",
    pricingUnitLabel: "onwards / errand",
    tier2Label: "Half-Day Errand Runner",
    tier2Amount: 799,
    tier2Unit: "4 hours",
    tier3Label: "Full-Day Multi-Stop Route",
    tier3Amount: 1399,
    tier3Unit: "8 hours",
    options: ["Parcel Pickup & Drop", "Grocery & Market Run", "Document Delivery", "Queue & Counter Help", "Senior Citizen Errands"],
    keywords: ["errand", "runner", "pickup", "delivery", "grocery", "courier", "parcel", "assistant"],
    averageRating: 4.8,
    defaultAvailability: "today",
    minDistanceKm: 1.3
  },
  {
    id: "svc-packers-and-movers",
    slug: "packers-and-movers",
    name: "Packers and Movers",
    shortName: "Packers & Movers",
    group: "Pet & Other Services",
    shortDescription: "Careful packing, loading, local shifting, office relocation, and furniture dismantling.",
    fullDescription: "Relocate stress-free across Delhi, Gurugram, Noida, and Ghaziabad with bubble-wrap protection, labeled cartons, and punctual transport teams.",
    image: IMG.home,
    startingPrice: 2499,
    pricingMethod: "assessment-required",
    pricingUnitLabel: "onwards / local shift",
    tier2Label: "1BHK / 2BHK Local Relocation",
    tier2Amount: 6999,
    tier2Unit: "starting rate",
    tier3Label: "3BHK / Office / Intercity",
    tier3Amount: null,
    tier3Unit: "custom quote",
    options: ["Home Shifting", "Office Relocation", "Packing Only", "Loading & Unloading", "Furniture Dismantle"],
    keywords: ["packers", "movers", "shifting", "relocation", "moving", "packing", "truck", "tempo"],
    averageRating: 4.8,
    defaultAvailability: "weekends",
    minDistanceKm: 2.5
  },
  {
    id: "svc-tech-support-professional",
    slug: "tech-support-professional",
    name: "Tech Support Professional",
    shortName: "Tech Support",
    group: "Pet & Other Services",
    shortDescription: "Wi-Fi mesh setup, laptop troubleshooting, printer linking, smart TV config, and data backup.",
    fullDescription: "Solve everyday home and office tech glitches quickly with patient technicians handling Windows/Mac setups, virus removal, routers, and cloud backups.",
    image: IMG.tech,
    startingPrice: 499,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / visit",
    tier2Label: "Wi-Fi Mesh & Printer Setup",
    tier2Amount: 899,
    tier2Unit: "per setup",
    tier3Label: "OS Reset + Data Backup",
    tier3Amount: 1299,
    tier3Unit: "per device",
    options: ["Wi-Fi & Router Setup", "Laptop & PC Repair", "Printer & Scanner Link", "Smart Home & TV Setup", "Backup & Virus Removal"],
    keywords: ["tech support", "laptop", "computer", "wifi", "router", "printer", "it support", "mac", "windows"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "today",
    minDistanceKm: 1.4
  },
  {
    id: "svc-chef",
    slug: "chef",
    name: "Chef",
    shortName: "Chef",
    group: "Events & Celebrations",
    shortDescription: "Private home chefs for dinner parties, daily meal prep, festive menus, and custom multi-course cooking.",
    fullDescription: "Book trained Delhi NCR private chefs for intimate house dinners, weekend gatherings, regional Indian spreads, continental courses, Jain or satvik menus, and weekly home meal prep with clean kitchen handover.",
    image: IMG.caterer,
    startingPrice: 999,
    pricingMethod: "session-based",
    pricingUnitLabel: "onwards / meal session",
    tier2Label: "Private Dinner Party (up to 10 guests)",
    tier2Amount: 2999,
    tier2Unit: "per event",
    tier3Label: "Multi-Course / Festive Menu",
    tier3Amount: null,
    tier3Unit: "custom quote",
    tierNotes: "Groceries and specialty ingredients are reimbursed at actuals or arranged by the host.",
    options: ["Private Home Chef", "Dinner Party Chef", "Weekly Meal Prep", "Regional & Festive Menu", "Continental & Baking"],
    keywords: ["chef", "cook", "private chef", "home chef", "dinner party", "meal prep", "khana", "maharaj", "rasoiya", "personal cook"],
    popular: true,
    averageRating: 4.9,
    defaultAvailability: "today",
    minDistanceKm: 1.7
  }
];
var SERVICES = RAW_SERVICES.map((spec) => ({
  id: spec.id,
  slug: spec.slug,
  name: spec.name,
  shortName: spec.shortName,
  group: spec.group,
  shortDescription: spec.shortDescription,
  fullDescription: spec.fullDescription,
  image: spec.image,
  imageAlt: `${spec.name} service across Delhi NCR on Kaamify`,
  startingPrice: spec.startingPrice,
  pricingMethod: spec.pricingMethod,
  pricingUnitLabel: spec.pricingUnitLabel,
  pricingTiers: [
    {
      label: spec.options[0] ?? spec.shortName,
      amount: spec.startingPrice,
      unit: spec.pricingUnitLabel,
      notes: spec.tierNotes
    },
    {
      label: spec.tier2Label,
      amount: spec.tier2Amount,
      unit: spec.tier2Unit
    },
    {
      label: spec.tier3Label,
      amount: spec.tier3Amount,
      unit: spec.tier3Unit
    }
  ],
  options: spec.options,
  keywords: spec.keywords,
  popular: Boolean(spec.popular),
  averageRating: spec.averageRating,
  defaultAvailability: spec.defaultAvailability,
  minDistanceKm: spec.minDistanceKm
}));

// src/utils/chefLogic.ts
var CHEF_PROFILES_BY_ID = {
  "pro-chef-samarth-kulkarni": {
    cuisines: [
      "North Indian",
      "Mughlai",
      "Punjabi",
      "Maharashtrian",
      "Coastal / Konkan",
      "Continental",
      "Asian",
      "Live Chaat & Street Food"
    ],
    dietaryComfort: ["Pure Veg", "Eggitarian", "Non-Veg", "Halal-friendly"],
    maxGuestCapacity: 50,
    specialtyNote: "Multi-course house parties, regional Indian feasts & live chaat setups with event crew.",
    supportsSeparateCookware: true,
    supportsDedicatedOilCounter: true
  },
  "pro-chef-aayushi-jain": {
    cuisines: [
      "North Indian",
      "Rajasthani",
      "South Indian",
      "Bengali",
      "Mediterranean",
      "Italian",
      "Bakery & Desserts",
      "Continental"
    ],
    dietaryComfort: [
      "Pure Veg",
      "Jain (no onion/garlic/roots)",
      "Satvik / Fasting",
      "Eggitarian"
    ],
    maxGuestCapacity: 20,
    specialtyNote: "Pure Veg, Jain & Satvik specialist plus weekly meal prep and artisan baking.",
    supportsSeparateCookware: true,
    supportsDedicatedOilCounter: true
  }
};

// src/data/professionals.ts
var VERIFIED_PORTRAITS = [
  "/src/assets/images/pro_vikram_singh_1794802902842.jpg",
  "/src/assets/images/pro_priya_nair_1794802902973.jpg",
  "/src/assets/images/pro_arjun_mehta_1794802902434.jpg",
  "/src/assets/images/pro_meera_verma_1794802904151.jpg",
  "/src/assets/images/pro_ananya_sharma_1794802902645.jpg",
  ...Array.from({ length: 91 }, (_, i) => {
    const num = String(i + 1).padStart(2, "0");
    return `/src/assets/images/workers/worker_${num}.jpg`;
  })
];
var FIRST_NAMES = [
  "Aarav",
  "Ananya",
  "Rohan",
  "Priya",
  "Vikram",
  "Meera",
  "Kabir",
  "Kavya",
  "Siddharth",
  "Neha",
  "Arjun",
  "Divya",
  "Karan",
  "Pooja",
  "Rahul",
  "Ritika",
  "Nikhil",
  "Simran",
  "Aditya",
  "Shreya",
  "Manish",
  "Tanvi",
  "Gaurav",
  "Ishita",
  "Harsh",
  "Riya",
  "Varun",
  "Sneha",
  "Deepak",
  "Aarti",
  "Pranav",
  "Nisha",
  "Rajesh",
  "Swati",
  "Vivek",
  "Komal",
  "Suresh",
  "Pallavi",
  "Akash",
  "Sonia",
  "Amit",
  "Bhavna",
  "Tushar",
  "Radhika",
  "Tarun",
  "Megha",
  "Sanjay",
  "Juhi",
  "Vishal",
  "Geeta",
  "Yash",
  "Mansi",
  "Ashish",
  "Surbhi",
  "Pankaj",
  "Rekha",
  "Dev",
  "Shalini",
  "Ritesh",
  "Payal",
  "Kunal",
  "Nidhi",
  "Mohit",
  "Kiran",
  "Sumit",
  "Chhavi",
  "Dhruv",
  "Seema",
  "Abhishek",
  "Jyoti",
  "Hemant",
  "Vandana",
  "Sagar",
  "Ankita",
  "Nitin",
  "Rachna",
  "Piyush",
  "Monika",
  "Harish",
  "Shikha",
  "Alok",
  "Priyanka",
  "Naveen",
  "Kirti",
  "Sameer",
  "Asha",
  "Rakesh",
  "Garima",
  "Bharat",
  "Sonal",
  "Dinesh",
  "Tina",
  "Mayank",
  "Preeti",
  "Prashant",
  "Sakshi",
  "Lalit",
  "Reena",
  "Ankur",
  "Rupali",
  "Chetan",
  "Madhu",
  "Raghav",
  "Supriya",
  "Shubham",
  "Deepika",
  "Keshav",
  "Sunita",
  "Samarth",
  "Aayushi"
];
var LAST_NAMES = [
  "Sharma",
  "Verma",
  "Kapoor",
  "Malhotra",
  "Mehta",
  "Singh",
  "Nair",
  "Gupta",
  "Khanna",
  "Bhatia",
  "Joshi",
  "Chopra",
  "Arora",
  "Sethi",
  "Bansal",
  "Garg",
  "Iyer",
  "Rao",
  "Kulkarni",
  "Patel",
  "Deshmukh",
  "Jain",
  "Agarwal",
  "Tiwari",
  "Mishra",
  "Dubey",
  "Pandey",
  "Srivastava",
  "Saxena",
  "Bhardwaj",
  "Tandon",
  "Gill",
  "Sandhu",
  "Dhillon",
  "Sodhi",
  "Chawla",
  "Kaul",
  "Suri",
  "Grover",
  "Lamba"
];
var CITY_ZONES = [
  { zone: "South Delhi", areas: ["Greater Kailash", "Defence Colony", "Saket", "Hauz Khas", "Vasant Kunj"] },
  { zone: "Gurugram", areas: ["DLF Phase 4", "Cyber City", "Sector 56", "Sushant Lok", "Golf Course Road"] },
  { zone: "Noida", areas: ["Sector 18", "Sector 62", "Sector 76", "Sector 137", "Indirapuram Border"] },
  { zone: "Central Delhi", areas: ["Connaught Place", "Karol Bagh", "Rajinder Nagar", "Patel Nagar", "Lajpat Nagar"] },
  { zone: "West Delhi", areas: ["Punjabi Bagh", "Janakpuri", "Rajouri Garden", "Dwarka Sector 12", "Paschim Vihar"] },
  { zone: "Ghaziabad", areas: ["Indirapuram", "Vaishali", "Raj Nagar Extension", "Kaushambi", "Vasundhara"] }
];
var HOMETOWNS = [
  "New Delhi",
  "Jaipur",
  "Lucknow",
  "Chandigarh",
  "Dehradun",
  "Agra",
  "Amritsar",
  "Indore",
  "Bhopal",
  "Varanasi",
  "Kanpur",
  "Meerut",
  "Noida",
  "Gurugram",
  "Faridabad",
  "Shimla",
  "Ludhiana",
  "Patna"
];
var AVATAR_ACCENTS = [
  "bg-[#0E2440]",
  "bg-[#0E76BD]",
  "bg-[#0D8A7E]",
  "bg-[#E06D22]",
  "bg-[#4338CA]",
  "bg-[#6D28D9]"
];
var REVIEWER_NAMES = [
  "Anjali Mehta",
  "Rohit Verma",
  "Sanya Kapoor",
  "Vikash Garg",
  "Neha Sethi",
  "Karan Arora",
  "Pooja Bhatia",
  "Deepak Nair",
  "Ritu Khanna",
  "Siddharth Rao"
];
var QUALIFICATIONS_BY_GROUP = {
  "Events & Celebrations": ["Diploma in Event Management", "B.A. Journalism & Mass Comm", "Certified Production Lead", "Culinary & Hospitality Diploma"],
  "Fashion & Personal Services": ["NIFT Design Certificate", "Certified Image Consultant", "CIDESCO Beauty Diploma", "Executive Admin Certification"],
  "Education & Guidance": ["M.Sc. & B.Ed. Qualified", "Certified Career Counsellor", "IELTS & Admissions Advisor", "Corporate L&D Trainer"],
  "Legal & Financial Services": ["LL.B. (Delhi Bar Council)", "Chartered Accountant (ICAI)", "NISM Certified Market Pro", "IRDAI Licensed Advisor"],
  "Real Estate & Design": ["B.Arch (COA Registered)", "Interior Design Diploma", "RERA Registered Advisor", "Spatial Planning Specialist"],
  "Fitness & Wellness": ["ACE Certified Personal Trainer", "M.Sc. Clinical Nutrition", "RYT-500 Yoga Alliance", "Certified Mindfulness Coach"],
  "Digital & Creative Services": ["B.Des Graphic & UI Design", "B.Tech Computer Science", "Google Ads & SEO Certified", "Film & Motion Edit Diploma"],
  "Home & Maintenance": ["ITI Certified Technician", "Safety-Trained Field Specialist", "HV/AC Service Certification", "Eco-Cleaning Operations Cert"],
  "Pet & Other Services": ["Certified Canine Handler", "Pet First-Aid & Grooming Cert", "Logistics Operations Lead", "CompTIA A+ IT Technician"]
};
var WORK_STYLES = [
  "Punctual, transparent scope discussion, and clean handover on every visit.",
  "Structured pre-booking checklist with clear updates over phone or WhatsApp.",
  "Calm, detail-oriented approach tailored around family and office schedules.",
  "Shares upfront estimates before starting any extra work or material purchase."
];
var STRENGTHS = [
  "Fast turnaround across South Delhi, Gurugram, and Noida.",
  "Strong repeat-client base for courteous communication.",
  "Carries sanitized, ready-to-use professional toolkit.",
  "Known for calm problem solving under tight timelines."
];
var INTERESTS = [
  "Community workshops, cycling, and filter coffee",
  "Reading, weekend travel, and photography",
  "Music, cricket, and neighborhood volunteering",
  "Cooking, trekking, and sustainable living"
];
var LANGUAGES_POOL = [
  ["English", "Hindi"],
  ["English", "Hindi", "Punjabi"],
  ["Hindi", "English"],
  ["English", "Hindi", "Marwari"]
];
function buildSchedule(variant) {
  const days = ["Today", "Tomorrow", "Weekend"];
  const slotTimes = [
    "08:00 AM \u2013 10:00 AM",
    "10:30 AM \u2013 12:30 PM",
    "02:00 PM \u2013 04:00 PM",
    "05:00 PM \u2013 07:00 PM"
  ];
  const blockedSlotIdx = variant % slotTimes.length;
  return days.map((day) => ({
    day,
    slots: slotTimes.map((time, sIdx) => ({
      time,
      available: sIdx !== blockedSlotIdx
    }))
  }));
}
function buildProId(serviceSlug, name) {
  const nameSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `pro-${serviceSlug}-${nameSlug}`;
}
function buildProForService(svc, svcIndex, variant) {
  const globalIdx = svcIndex * 2 + variant;
  const firstName = FIRST_NAMES[globalIdx % FIRST_NAMES.length];
  const lastName = LAST_NAMES[(globalIdx * 3 + svcIndex) % LAST_NAMES.length];
  const name = `${firstName} ${lastName}`;
  const initials = `${firstName[0]}${lastName[0]}`.toUpperCase();
  const id = buildProId(svc.slug, name);
  const zoneEntry = CITY_ZONES[(svcIndex + variant * 2) % CITY_ZONES.length];
  const basePrice = svc.startingPrice ?? 1499;
  const priceDelta = variant === 0 ? 0 : Math.max(100, Math.round(basePrice * 0.15 / 50) * 50);
  const startingPrice = svc.startingPrice === null ? null : basePrice + priceDelta;
  const experienceYears = variant === 0 ? 5 + svcIndex % 8 : 3 + svcIndex * 2 % 7;
  const rating = Number((variant === 0 ? 4.8 + svcIndex % 2 * 0.1 : 4.7 + svcIndex % 3 * 0.1).toFixed(1));
  const reviewCount = 28 + globalIdx * 11 % 140;
  const distanceKm = Number((svc.minDistanceKm + variant * 1.4 + svcIndex % 4 * 0.3).toFixed(1));
  const age = 26 + globalIdx * 3 % 22;
  const quals = QUALIFICATIONS_BY_GROUP[svc.group] ?? ["Certified Specialist"];
  const hometown = HOMETOWNS[(globalIdx * 2 + variant) % HOMETOWNS.length];
  const qualification = `${quals[variant % quals.length]} (${2011 + globalIdx % 12})`;
  const certification = `${svc.shortName} Practice & Client Care Standard`;
  const workStyle = WORK_STYLES[(globalIdx + svcIndex) % WORK_STYLES.length];
  const notableStrength = `${STRENGTHS[globalIdx % STRENGTHS.length]} (${svc.shortName} specialist #${globalIdx + 1})`;
  const interests = INTERESTS[(globalIdx + variant) % INTERESTS.length];
  const reviewer = REVIEWER_NAMES[globalIdx % REVIEWER_NAMES.length];
  const reviewer2 = REVIEWER_NAMES[(globalIdx + 3) % REVIEWER_NAMES.length];
  const reviews = [
    {
      id: `rev-${globalIdx + 1}-a`,
      proId: id,
      authorName: reviewer,
      area: zoneEntry.areas[0],
      dateLabel: "2026-10-18",
      rating: 5,
      punctuality: 5,
      quality: 5,
      value: 5,
      comment: `Smooth ${svc.name.toLowerCase()} experience from start to finish. Clear rates and punctual arrival in ${zoneEntry.areas[0]}.`,
      serviceUsed: svc.options[0] ?? svc.shortName,
      isDemo: true
    },
    {
      id: `rev-${globalIdx + 1}-b`,
      proId: id,
      authorName: reviewer2,
      area: zoneEntry.areas[1],
      dateLabel: "2026-09-29",
      rating: variant === 0 ? 5 : 4,
      punctuality: 5,
      quality: variant === 0 ? 5 : 4,
      value: 5,
      comment: `Very courteous and well prepared for ${svc.options[1] ?? svc.shortName}. Would happily book again on Kaamify.`,
      serviceUsed: svc.options[1] ?? svc.shortName,
      isDemo: true
    }
  ];
  const availabilityLabel = svc.defaultAvailability === "today" ? "Available Today" : svc.defaultAvailability === "weekends" ? "Weekends & Evenings" : "Flexible Scheduling";
  return {
    id,
    name,
    initials,
    avatarAccent: AVATAR_ACCENTS[globalIdx % AVATAR_ACCENTS.length],
    photo: VERIFIED_PORTRAITS[globalIdx % VERIFIED_PORTRAITS.length],
    photoAlt: `${name} \u2014 ${svc.name} specialist in ${zoneEntry.zone}`,
    serviceSlug: svc.slug,
    serviceName: svc.name,
    headline: `${svc.shortName} Specialist \xB7 ${experienceYears} yrs experience across ${zoneEntry.zone}`,
    about: `${name} delivers dependable ${svc.name.toLowerCase()} support across ${zoneEntry.areas.slice(0, 3).join(", ")} with clear scope discussions, upfront rates, and reliable follow-through.`,
    biodata: {
      hometown,
      qualification,
      certification,
      workStyle,
      notableStrength,
      interests
    },
    servicesOffered: svc.options,
    rating,
    reviewCount,
    age,
    experienceYears,
    distanceKm,
    cityZone: zoneEntry.zone,
    serviceAreas: zoneEntry.areas.slice(0, 3),
    availabilityLabel,
    availabilityCategory: svc.defaultAvailability,
    schedule: buildSchedule(globalIdx),
    startingPrice,
    pricingMethod: svc.pricingMethod,
    pricingBreakdown: svc.pricingTiers.map((tier) => ({
      ...tier,
      amount: tier.amount === null ? null : tier.amount + (tier.amount > 0 ? priceDelta : 0)
    })),
    skills: svc.options.slice(0, 4),
    languages: LANGUAGES_POOL[globalIdx % LANGUAGES_POOL.length],
    reviews,
    chefProfile: svc.slug === "chef" ? CHEF_PROFILES_BY_ID[id] : void 0,
    verificationStatus: "Verified",
    featured: variant === 0 && svc.popular,
    isDemo: true
  };
}
var PROFESSIONALS = SERVICES.flatMap((svc, idx) => [
  buildProForService(svc, idx, 0),
  buildProForService(svc, idx, 1)
]);
function firstProIdForSlug(slug) {
  return PROFESSIONALS.find((p) => p.serviceSlug === slug)?.id;
}
var featuredPortfolioEntries = [
  {
    slug: "event-organizer",
    items: [
      {
        title: "40th Anniversary Terrace Celebration",
        locality: "Panchsheel Park, South Delhi",
        scope: "35-guest floral lighting setup, acoustic playlist & catering sync",
        outcome: "Delivered cleanly on schedule and 12% under initial vendor estimate."
      }
    ]
  },
  {
    slug: "wedding-planner",
    items: [
      {
        title: "2-Day Farmhouse Wedding Production",
        locality: "Chhatarpur, New Delhi",
        scope: "Mehendi, sangeet stage, hospitality desk & 220-guest flow",
        outcome: "Zero vendor delays across all four ceremonies."
      }
    ]
  },
  {
    slug: "electrician",
    items: [
      {
        title: "Full 3BHK Distribution Board Upgrade",
        locality: "Sector 56, Gurugram",
        scope: "MCB load balancing, inverter wiring & LED fixture installation",
        outcome: "Eliminated tripping circuits and handed over labeled breakers."
      }
    ]
  },
  {
    slug: "website-developer",
    items: [
      {
        title: "Mobile-First Clinic Booking Website",
        locality: "Sector 62, Noida",
        scope: "5-page responsive site with appointment form & local SEO schema",
        outcome: "Launched in 10 days with fast page load under 1.5s."
      }
    ]
  },
  {
    slug: "tech-support-professional",
    items: [
      {
        title: "Duplex 3-Node Mesh Wi-Fi & Printer Setup",
        locality: "Saket, New Delhi",
        scope: "Eliminated dead zones across 2 floors + shared wireless scanning",
        outcome: "Full 300 Mbps coverage across home office and terrace."
      }
    ]
  }
];
var PORTFOLIO_BY_PRO = {};
for (const entry of featuredPortfolioEntries) {
  const proId = firstProIdForSlug(entry.slug);
  if (proId) {
    PORTFOLIO_BY_PRO[proId] = entry.items;
  }
}

// src/utils/delhiNcrLocations.ts
var DELHI_NCR_PIN_DIRECTORY = {
  "110001": {
    pinCode: "110001",
    city: "New Delhi",
    zone: "Central Delhi",
    localities: ["Connaught Place", "Janpath", "Mandi House"],
    lat: 28.6315,
    lng: 77.2167
  },
  "110003": {
    pinCode: "110003",
    city: "New Delhi",
    zone: "Central Delhi",
    localities: ["Jor Bagh", "Lodhi Colony", "Golf Links"],
    lat: 28.5877,
    lng: 77.2194
  },
  "110008": {
    pinCode: "110008",
    city: "New Delhi",
    zone: "Central Delhi",
    localities: ["Patel Nagar", "Rajendra Nagar"],
    lat: 28.6471,
    lng: 77.1726
  },
  "110016": {
    pinCode: "110016",
    city: "New Delhi",
    zone: "South Delhi",
    localities: ["Hauz Khas", "Green Park", "SDA"],
    lat: 28.5494,
    lng: 77.2001
  },
  "110017": {
    pinCode: "110017",
    city: "New Delhi",
    zone: "South Delhi",
    localities: ["Saket", "Malviya Nagar", "Panchsheel Park"],
    lat: 28.5245,
    lng: 77.2066
  },
  "110019": {
    pinCode: "110019",
    city: "New Delhi",
    zone: "South Delhi",
    localities: ["Kalkaji", "CR Park", "Nehru Place"],
    lat: 28.5407,
    lng: 77.2557
  },
  "110021": {
    pinCode: "110021",
    city: "New Delhi",
    zone: "Central Delhi",
    localities: ["Chanakyapuri", "Moti Bagh", "Satya Niketan"],
    lat: 28.5912,
    lng: 77.1856
  },
  "110024": {
    pinCode: "110024",
    city: "New Delhi",
    zone: "South Delhi",
    localities: ["Defence Colony", "Lajpat Nagar", "Amar Colony"],
    lat: 28.5733,
    lng: 77.2329
  },
  "110048": {
    pinCode: "110048",
    city: "New Delhi",
    zone: "South Delhi",
    localities: ["Greater Kailash I", "Greater Kailash II", "Kailash Colony"],
    lat: 28.5482,
    lng: 77.2377
  },
  "110049": {
    pinCode: "110049",
    city: "New Delhi",
    zone: "South Delhi",
    localities: ["South Extension", "Andrews Ganj", "Gulmohar Park"],
    lat: 28.5672,
    lng: 77.2218
  },
  "110057": {
    pinCode: "110057",
    city: "New Delhi",
    zone: "South Delhi",
    localities: ["Vasant Vihar", "Munirka"],
    lat: 28.5603,
    lng: 77.1617
  },
  "110065": {
    pinCode: "110065",
    city: "New Delhi",
    zone: "South Delhi",
    localities: ["East of Kailash", "New Friends Colony", "Maharani Bagh"],
    lat: 28.5612,
    lng: 77.2572
  },
  "110070": {
    pinCode: "110070",
    city: "New Delhi",
    zone: "South Delhi",
    localities: ["Vasant Kunj", "Masoodpur"],
    lat: 28.5293,
    lng: 77.1526
  },
  "110075": {
    pinCode: "110075",
    city: "New Delhi",
    zone: "Dwarka",
    localities: ["Dwarka Sector 10", "Dwarka Sector 12", "Dwarka Sector 6"],
    lat: 28.5823,
    lng: 77.05
  },
  "110077": {
    pinCode: "110077",
    city: "New Delhi",
    zone: "Dwarka",
    localities: ["Dwarka Sector 14", "Dwarka Sector 19", "Dwarka Sector 21"],
    lat: 28.5735,
    lng: 77.0282
  },
  "110091": {
    pinCode: "110091",
    city: "New Delhi",
    zone: "East Delhi",
    localities: ["Mayur Vihar Phase 1", "Patparganj"],
    lat: 28.6095,
    lng: 77.2952
  },
  "122001": {
    pinCode: "122001",
    city: "Gurugram",
    zone: "Gurugram",
    localities: ["Sector 14", "Sector 15", "Civil Lines Gurugram"],
    lat: 28.4694,
    lng: 77.0398
  },
  "122002": {
    pinCode: "122002",
    city: "Gurugram",
    zone: "Gurugram",
    localities: ["DLF Phase 4", "DLF Phase 1", "Cyber City", "Golf Course Road"],
    lat: 28.4697,
    lng: 77.0888
  },
  "122003": {
    pinCode: "122003",
    city: "Gurugram",
    zone: "Gurugram",
    localities: ["DLF Phase 3", "Udyog Vihar"],
    lat: 28.4946,
    lng: 77.0942
  },
  "122009": {
    pinCode: "122009",
    city: "Gurugram",
    zone: "Gurugram",
    localities: ["Sushant Lok Phase 1", "DLF Phase 2", "MG Road"],
    lat: 28.4773,
    lng: 77.0793
  },
  "122018": {
    pinCode: "122018",
    city: "Gurugram",
    zone: "Gurugram",
    localities: ["Sohna Road", "Sector 49", "Sector 50"],
    lat: 28.4119,
    lng: 77.0522
  },
  "201301": {
    pinCode: "201301",
    city: "Noida",
    zone: "Noida",
    localities: ["Noida Sector 15", "Noida Sector 18", "Noida Sector 44", "Noida Sector 50"],
    lat: 28.5708,
    lng: 77.3261
  },
  "201303": {
    pinCode: "201303",
    city: "Noida",
    zone: "Noida",
    localities: ["Noida Sector 44", "Noida Sector 45", "Botanical Garden"],
    lat: 28.5562,
    lng: 77.3455
  },
  "201304": {
    pinCode: "201304",
    city: "Noida",
    zone: "Noida",
    localities: ["Noida Sector 93", "Noida Express Highway"],
    lat: 28.5162,
    lng: 77.3812
  },
  "201307": {
    pinCode: "201307",
    city: "Noida",
    zone: "Noida",
    localities: ["Noida Sector 62", "Indirapuram Border"],
    lat: 28.6279,
    lng: 77.3649
  },
  "201306": {
    pinCode: "201306",
    city: "Greater Noida",
    zone: "Greater Noida",
    localities: ["Knowledge Park", "Pari Chowk", "Alpha Sectors"],
    lat: 28.4744,
    lng: 77.504
  },
  "201014": {
    pinCode: "201014",
    city: "Ghaziabad",
    zone: "Ghaziabad",
    localities: ["Indirapuram", "Vaishali"],
    lat: 28.6415,
    lng: 77.3714
  },
  "121001": {
    pinCode: "121001",
    city: "Faridabad",
    zone: "Faridabad",
    localities: ["NIT Faridabad", "Sector 15 Faridabad"],
    lat: 28.4089,
    lng: 77.3178
  }
};
function lookupDelhiNcrPinCode(pin) {
  const clean = pin.trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) return null;
  if (DELHI_NCR_PIN_DIRECTORY[clean]) {
    return DELHI_NCR_PIN_DIRECTORY[clean];
  }
  if (clean.startsWith("110")) {
    return {
      pinCode: clean,
      city: "New Delhi",
      zone: "South Delhi",
      localities: ["Delhi Municipal Zone"],
      lat: 28.59,
      lng: 77.21
    };
  }
  if (clean.startsWith("122")) {
    return {
      pinCode: clean,
      city: "Gurugram",
      zone: "Gurugram",
      localities: ["Gurugram NCR Zone"],
      lat: 28.46,
      lng: 77.06
    };
  }
  if (clean.startsWith("2013")) {
    return {
      pinCode: clean,
      city: "Noida",
      zone: "Noida",
      localities: ["Noida NCR Zone"],
      lat: 28.57,
      lng: 77.34
    };
  }
  if (clean.startsWith("2010")) {
    return {
      pinCode: clean,
      city: "Ghaziabad",
      zone: "Ghaziabad",
      localities: ["Ghaziabad NCR Zone"],
      lat: 28.64,
      lng: 77.37
    };
  }
  if (clean.startsWith("121")) {
    return {
      pinCode: clean,
      city: "Faridabad",
      zone: "Faridabad",
      localities: ["Faridabad NCR Zone"],
      lat: 28.41,
      lng: 77.32
    };
  }
  return null;
}

// src/data/rentals.ts
var jcbExcavatorImg = "/src/assets/images/machinery_jcb_excavator_1795081907665.jpg";
var hydraCraneImg = "/src/assets/images/machinery_hydra_crane_1795081907365.jpg";
var farmTractorImg = "/src/assets/images/machinery_farm_tractor_1795081908992.jpg";
var concreteMixerImg = "/src/assets/images/machinery_concrete_mixer_1795081907702.jpg";
var dgGeneratorImg = "/src/assets/images/machinery_dg_generator_1795081908382.jpg";
var powerToolsImg = "/src/assets/images/machinery_power_tools_1795081907717.jpg";
var forkliftScaffoldImg = "/src/assets/images/machinery_forklift_scaffold_1795081907694.jpg";
var augerDrillImg = "/src/assets/images/machinery_auger_drill_1795081907870.jpg";
var INITIAL_RENTAL_ITEMS = [
  // 1. Earthmoving & JCB (3)
  {
    id: "mach-jcb-101",
    ownerId: "yard-sample-balaji",
    ownerName: "Balaji Earthmovers (Site Yard)",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "IMT Manesar Equipment Yard, Gurugram",
    localityZone: "Manesar Sector 8 Yard Gate \xB7 NH-48 Access",
    category: "earthmoving-jcb",
    title: "JCB 3DX Super Backhoe Loader (76 HP Diesel)",
    specsLabel: "76 HP \xB7 1.1 cu.m front bucket \xB7 4.7m dig depth",
    operatorAvailable: true,
    operatorDailyRate: 1400,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "2021 JCB 3DX Super backhoe with tight hydraulic pins, working rear stabilizer pads, and recently serviced Kirloskar engine. Used across IMT Manesar and Dwarka Expressway foundation jobs.",
    photos: [jcbExcavatorImg],
    condition: "Good",
    pricePerDay: 6800,
    depositAmount: 18e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Machine-only requires valid heavy earthmover operator license on site; otherwise select With-Operator mode. Fuel borne by renter; log hour meter reading at dispatch and return.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T09:00:00.000Z",
    updatedAt: "2026-11-01T09:00:00.000Z"
  },
  {
    id: "mach-jcb-102",
    ownerId: "yard-sample-ominfra",
    ownerName: "Om Infra Fleet Services",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Noida Sector 63 Fleet Yard, Noida",
    localityZone: "Sector 63 Block C Yard \xB7 Near NH-24 Link",
    category: "earthmoving-jcb",
    title: "Tata Hitachi Zaxis 35U Mini Excavator (3.5 Ton)",
    specsLabel: "3.5 Ton \xB7 Rubber tracks \xB7 Zero tail swing",
    operatorAvailable: true,
    operatorDailyRate: 1500,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Compact zero-tail-swing 3.5-ton mini excavator with rubber crawler tracks ideal for residential plot basement digging, sewer trenching, and tight colony lanes without cracking interlocking tiles.",
    photos: [jcbExcavatorImg],
    condition: "Like New",
    pricePerDay: 5500,
    depositAmount: 15e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Flatbed trailer recovery outside 15 km is billed at actuals. Do not sub-hire off approved site.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T09:10:00.000Z",
    updatedAt: "2026-11-01T09:10:00.000Z"
  },
  {
    id: "mach-jcb-103",
    ownerId: "yard-sample-verma",
    ownerName: "Verma Civil Contractors",
    ownerVerified: false,
    ownerVerificationLabel: "Unverified",
    societyName: "Okhla Industrial Phase II Depot, New Delhi",
    localityZone: "Okhla Phase II Main Logistics Road",
    category: "earthmoving-jcb",
    title: "Bobcat S450 Skid Steer Loader + Sweeper Attachment",
    specsLabel: "49 HP \xB7 608 kg rated load \xB7 Compact 1.5m width",
    operatorAvailable: true,
    operatorDailyRate: 1200,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Pre-owned Bobcat S450 skid steer used for basement debris clearing, basement ramp backfilling, and industrial shed floor grading. Minor bucket paint wear, strong hydraulics.",
    photos: [jcbExcavatorImg],
    condition: "Gently Used",
    pricePerDay: 4400,
    depositAmount: 12e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Return bucket washed free of wet concrete. Pre-handover walkaround video mandatory at yard gate.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T09:20:00.000Z",
    updatedAt: "2026-11-01T09:20:00.000Z"
  },
  // 2. Cranes & Lifting (3)
  {
    id: "mach-crane-201",
    ownerId: "yard-sample-yadavcranes",
    ownerName: "Yadav Heavy Cranes Pvt.",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "IMT Manesar Equipment Yard, Gurugram",
    localityZone: "Manesar Chowk Crane Parking Bay",
    category: "cranes-lifting",
    title: "Escorts Hydra TRX-14 Pick & Carry Mobile Crane (14 Ton)",
    specsLabel: "14 Ton capacity \xB7 12.2m slotted boom \xB7 TPI certified",
    operatorAvailable: true,
    operatorDailyRate: 1600,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "14-ton Escorts Hydra crane with valid third-party load test certificate, 4-part hook block, and reverse camera. Regularly deployed for PEB truss erection, DG placement, and factory machine shifting.",
    photos: [hydraCraneImg],
    condition: "Good",
    pricePerDay: 8500,
    depositAmount: 22e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Operator + rigger helper mode recommended for urban sites. Never exceed rated boom chart load.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T09:30:00.000Z",
    updatedAt: "2026-11-01T09:30:00.000Z"
  },
  {
    id: "mach-crane-202",
    ownerId: "yard-sample-bawana",
    ownerName: "Shakti Crane & Rigging Fleet",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Bawana Industrial Area Shed, North Delhi",
    localityZone: "Bawana Sector 3 Industrial Weighbridge",
    category: "cranes-lifting",
    title: "ACE F-200 Farana Crane (20 Ton Next-Gen Crane)",
    specsLabel: "20 Ton capacity \xB7 17.5m boom \xB7 Anti-toppling LMI",
    operatorAvailable: true,
    operatorDailyRate: 1800,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Heavy 20-ton Farana crane with Load Moment Indicator (LMI), heavy front counterweight, and fresh wire rope. Ideal for heavy chiller lifts, steel girder erection, and container unloading.",
    photos: [hydraCraneImg],
    condition: "Like New",
    pricePerDay: 11800,
    depositAmount: 3e4,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Site ground compaction must support 20T axle load. Road tax / night No-Entry permit borne by hirer if inside MCD zone.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T09:40:00.000Z",
    updatedAt: "2026-11-01T09:40:00.000Z"
  },
  {
    id: "mach-crane-203",
    ownerId: "yard-sample-ominfra",
    ownerName: "Om Infra Fleet Services",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Noida Sector 63 Fleet Yard, Noida",
    localityZone: "Sector 63 Block C Yard \xB7 Near NH-24 Link",
    category: "cranes-lifting",
    title: "12m Electric Scissor Lift (320 kg Platform Load)",
    specsLabel: "12m working height \xB7 320 kg deck \xB7 Non-marking tyres",
    operatorAvailable: true,
    operatorDailyRate: 900,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Battery-operated 12-meter scissor lift with extendable platform deck and tilt alarm. Clean indoor/mall/warehouse maintenance unit for MEP ducting, fire sprinklers, and high-bay LED work.",
    photos: [hydraCraneImg],
    condition: "Good",
    pricePerDay: 3600,
    depositAmount: 1e4,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Use strictly on level RCC slab or concrete floors. Charge battery overnight via included 16A industrial charger.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T09:50:00.000Z",
    updatedAt: "2026-11-01T09:50:00.000Z"
  },
  // 3. Tractors & Farm Implements (3)
  {
    id: "mach-tractor-301",
    ownerId: "farm-sample-chaudhary",
    ownerName: "Chaudhary Farm & Agro Equipment",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Najafgarh Agricultural Farm Hub, SW Delhi",
    localityZone: "Najafgarh Anaj Mandi Bypass Road",
    category: "tractors-farm",
    title: "Sonalika DI-745 III 50HP Tractor + Hydraulic Tipper Trolley",
    specsLabel: "50 HP 3-Cyl \xB7 Hydraulic jack trolley (4.5 Ton payload)",
    operatorAvailable: true,
    operatorDailyRate: 900,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Reliable 50HP Sonalika tractor paired with heavy-gauge 2-axle hydraulic dumping trolley. Great for shifting construction malba, soil filling, sand haulage, or farm produce transport.",
    photos: [farmTractorImg],
    condition: "Good",
    pricePerDay: 2800,
    depositAmount: 7500,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Renter supplies diesel (delivered full tank, return full tank). No overloading beyond trolley sideboards.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T10:00:00.000Z",
    updatedAt: "2026-11-01T10:00:00.000Z"
  },
  {
    id: "mach-tractor-302",
    ownerId: "farm-sample-rana",
    ownerName: "Rana Agro Machinery Yard",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Najafgarh Agricultural Farm Hub, SW Delhi",
    localityZone: "Dhansa Border Farm Implement Shed",
    category: "tractors-farm",
    title: "Mahindra 575 DI XP Plus + 7-Feet Rotavator Assembly",
    specsLabel: "47 HP \xB7 48-blade heavy rotavator \xB7 Power steering",
    operatorAvailable: true,
    operatorDailyRate: 950,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Mahindra 575 tractor fitted with Maschio-spec 7-foot L-blade rotavator for farmhouse lawn preparation, organic farming soil bed tilling, and weed chopping.",
    photos: [farmTractorImg],
    condition: "Like New",
    pricePerDay: 3200,
    depositAmount: 8500,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Clear field of heavy stones/iron rods before running rotavator PTO blades.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T10:10:00.000Z",
    updatedAt: "2026-11-01T10:10:00.000Z"
  },
  {
    id: "mach-tractor-303",
    ownerId: "farm-sample-chaudhary",
    ownerName: "Chaudhary Farm & Agro Equipment",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "IMT Manesar Equipment Yard, Gurugram",
    localityZone: "Manesar NH-48 Agro & Grading Bay",
    category: "tractors-farm",
    title: "60HP 4WD Tractor + Computerized Laser Land Leveler Bucket",
    specsLabel: "60 HP 4x4 \xB7 7ft hydraulic bucket \xB7 Trimax laser mast",
    operatorAvailable: true,
    operatorDailyRate: 1300,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Laser-guided land leveling tractor rig complete with rotating tripod laser transmitter and mast receiver. Used for farmhouse cricket grounds, warehouse sub-base grading, and farmland leveling.",
    photos: [farmTractorImg],
    condition: "Good",
    pricePerDay: 4500,
    depositAmount: 12e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Provided with laser tripod case; store transmitter locked inside cabin when idle.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T10:20:00.000Z",
    updatedAt: "2026-11-01T10:20:00.000Z"
  },
  // 4. Concrete & Road Machinery (3)
  {
    id: "mach-concrete-401",
    ownerId: "yard-sample-verma",
    ownerName: "Verma Civil Contractors",
    ownerVerified: false,
    ownerVerificationLabel: "Unverified",
    societyName: "Okhla Industrial Phase II Depot, New Delhi",
    localityZone: "Okhla Phase II Main Logistics Road",
    category: "concrete-road",
    title: "10/7 Full-Bag Diesel Concrete Mixer + Hydraulic Hopper",
    specsLabel: "1-Bag (280L) batch \xB7 Kirloskar 8HP air-cooled diesel",
    operatorAvailable: true,
    operatorDailyRate: 850,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Heavy-plate 10/7 concrete mixer with hydraulic loader hopper and towing drawbar. Drum blades have clean welds with no leakage, ideal for lintel, column, and slab casting.",
    photos: [concreteMixerImg],
    condition: "Good",
    pricePerDay: 1650,
    depositAmount: 4500,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Drum & hopper MUST be washed thoroughly immediately after pour. Hardened concrete scraping incurs documented cleaning deduction.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T10:30:00.000Z",
    updatedAt: "2026-11-01T10:30:00.000Z"
  },
  {
    id: "mach-concrete-402",
    ownerId: "yard-sample-balaji",
    ownerName: "Balaji Earthmovers (Site Yard)",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "IMT Manesar Equipment Yard, Gurugram",
    localityZone: "Manesar Sector 8 Yard Gate \xB7 NH-48 Access",
    category: "concrete-road",
    title: "Wacker Neuson Reversible Soil Plate Compactor (2.5 Ton Force)",
    specsLabel: "25 kN centrifugal force \xB7 Greaves Diesel engine",
    operatorAvailable: false,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Heavy diesel reversible plate compactor for GSB road sub-base, interlocking paver bedding, and trench backfilling. Clean base plate, recoil & electric start working.",
    photos: [concreteMixerImg],
    condition: "Like New",
    pricePerDay: 1350,
    depositAmount: 4e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Check engine oil level daily before starting. Do not drag over rebar.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T10:40:00.000Z",
    updatedAt: "2026-11-01T10:40:00.000Z"
  },
  {
    id: "mach-concrete-403",
    ownerId: "yard-sample-ominfra",
    ownerName: "Om Infra Fleet Services",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Noida Sector 63 Fleet Yard, Noida",
    localityZone: "Sector 63 Block C Yard \xB7 Near NH-24 Link",
    category: "concrete-road",
    title: "Walk-Behind Concrete Road & Expansion Groove Cutter (13 HP)",
    specsLabel: "13 HP Honda GX390 Petrol \xB7 Up to 165mm cut depth \xB7 Water tank",
    operatorAvailable: true,
    operatorDailyRate: 800,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Push-type concrete slab and asphalt floor saw with integrated 35L water cooling tank. Fitted with 14-inch segmented blade (blade wear billed per actual mm if extra needed).",
    photos: [concreteMixerImg],
    condition: "Good",
    pricePerDay: 1450,
    depositAmount: 3500,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Always keep water feed open while cutting concrete to prevent diamond blade overheating.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T10:50:00.000Z",
    updatedAt: "2026-11-01T10:50:00.000Z"
  },
  // 5. Generators & Compressors (3)
  {
    id: "mach-gen-501",
    ownerId: "yard-sample-bawana",
    ownerName: "Shakti Crane & Rigging Fleet",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Bawana Industrial Area Shed, North Delhi",
    localityZone: "Bawana Sector 3 Industrial Weighbridge",
    category: "generators-compressors",
    title: "Kirloskar 62.5 kVA Silent Diesel Generator (CPCB-IV Compliant)",
    specsLabel: "62.5 kVA \xB7 3-Phase 415V \xB7 Acoustic enclosure \xB7 AMF ready",
    operatorAvailable: true,
    operatorDailyRate: 950,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Sound-attenuated 62.5 kVA 3-phase silent DG set with 120L base tank, hour meter, and digital load controller. Trusted backup for hoist lifts, factory testing, and outdoor site fabrication.",
    photos: [dgGeneratorImg],
    condition: "Good",
    pricePerDay: 4800,
    depositAmount: 12e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Armoured output cable (25m) included. Do not exceed 80% continuous phase load; diesel filled by renter.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T11:00:00.000Z",
    updatedAt: "2026-11-01T11:00:00.000Z"
  },
  {
    id: "mach-gen-502",
    ownerId: "yard-sample-ominfra",
    ownerName: "Om Infra Fleet Services",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Noida Sector 63 Fleet Yard, Noida",
    localityZone: "Sector 63 Block C Yard \xB7 Near NH-24 Link",
    category: "generators-compressors",
    title: "Mahindra Powerol 25 kVA Trailer-Mounted Silent DG Set",
    specsLabel: "25 kVA \xB7 3-Phase / Single-Phase \xB7 Towable axle trailer",
    operatorAvailable: true,
    operatorDailyRate: 800,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Compact 25 kVA silent generator mounted on twin-wheel tow trailer for fast deployment at plots without temporary electricity meters. Clean voltage stability for welding sets and mixers.",
    photos: [dgGeneratorImg],
    condition: "Like New",
    pricePerDay: 2600,
    depositAmount: 6500,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Park on level ground with wheel chocks applied. Return with zero panel faults.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T11:10:00.000Z",
    updatedAt: "2026-11-01T11:10:00.000Z"
  },
  {
    id: "mach-gen-503",
    ownerId: "yard-sample-balaji",
    ownerName: "Balaji Earthmovers (Site Yard)",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "IMT Manesar Equipment Yard, Gurugram",
    localityZone: "Manesar Sector 8 Yard Gate \xB7 NH-48 Access",
    category: "generators-compressors",
    title: "Atlas Copco 185 CFM Towable Diesel Air Compressor + 2 Hoses",
    specsLabel: "185 CFM @ 7 Bar \xB7 Twin pneumatic outlets \xB7 Towing hitch",
    operatorAvailable: true,
    operatorDailyRate: 900,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Heavy-duty rotary screw diesel compressor for running pneumatic rock breakers, shotcreting guns, and industrial sandblasting across road & basement projects.",
    photos: [dgGeneratorImg],
    condition: "Gently Used",
    pricePerDay: 3900,
    depositAmount: 9500,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Close air valve before decoupling claw hoses. Includes 2 \xD7 15m heavy pressure hoses.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T11:20:00.000Z",
    updatedAt: "2026-11-01T11:20:00.000Z"
  },
  // 6. Power Tools & Welding (3)
  {
    id: "mach-tools-601",
    ownerId: "yard-sample-verma",
    ownerName: "Verma Civil Contractors",
    ownerVerified: false,
    ownerVerificationLabel: "Unverified",
    societyName: "Okhla Industrial Phase II Depot, New Delhi",
    localityZone: "Okhla Phase II Main Logistics Road",
    category: "power-tools-welding",
    title: "Bosch GSH 16-30 Heavy Demolition Jackhammer Breaker (16 kg)",
    specsLabel: "1750W \xB7 41 Joules impact \xB7 Pointed + flat chisels + trolley",
    operatorAvailable: true,
    operatorDailyRate: 750,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Site-used 16kg Bosch concrete breaker complete with heavy steel trolley box, 2 hex chisels, and anti-vibration handle. Breaks RCC slabs, stairs, and foundation beams quickly.",
    photos: [powerToolsImg],
    condition: "Good",
    pricePerDay: 850,
    depositAmount: 2500,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Allow 5-min cooldown every 30 mins of continuous breaking. Requires clean 230V / 16A supply.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T11:30:00.000Z",
    updatedAt: "2026-11-01T11:30:00.000Z"
  },
  {
    id: "mach-tools-602",
    ownerId: "yard-sample-bawana",
    ownerName: "Shakti Crane & Rigging Fleet",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Bawana Industrial Area Shed, North Delhi",
    localityZone: "Bawana Sector 3 Industrial Weighbridge",
    category: "power-tools-welding",
    title: "400A Industrial IGBT Inverter ARC Welding Machine + 20m Leads",
    specsLabel: "400 Amp 3-Phase IGBT \xB7 Up to 5mm rods \xB7 Holder & earth clamp",
    operatorAvailable: true,
    operatorDailyRate: 850,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Heavy structural fabrication IGBT inverter welder with digital current display, 10m copper holder cable, 10m earth return lead, and auto-darkening helmet.",
    photos: [powerToolsImg],
    condition: "Like New",
    pricePerDay: 700,
    depositAmount: 2e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Keep welding unit sheltered from rain and grinder sparks. Welding rods consumables excluded.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T11:40:00.000Z",
    updatedAt: "2026-11-01T11:40:00.000Z"
  },
  {
    id: "mach-tools-603",
    ownerId: "yard-sample-ominfra",
    ownerName: "Om Infra Fleet Services",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Noida Sector 63 Fleet Yard, Noida",
    localityZone: "Sector 63 Block C Yard \xB7 Near NH-24 Link",
    category: "power-tools-welding",
    title: 'Diamond RCC Wet Core Cutting Machine (Stand + 4" / 6" Bits)',
    specsLabel: "2600W \xB7 Anchored rig stand \xB7 100mm & 150mm wet core barrels",
    operatorAvailable: true,
    operatorDailyRate: 900,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Rigid column-stand diamond core cutter for clean vibration-free AC sleeve holes, plumbing risers, and chimney exhaust bores through reinforced concrete beams/walls.",
    photos: [powerToolsImg],
    condition: "Good",
    pricePerDay: 1100,
    depositAmount: 3e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Anchor stand securely using M12 fastener before drilling. Use continuous low water feed.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T11:50:00.000Z",
    updatedAt: "2026-11-01T11:50:00.000Z"
  },
  // 7. Material Handling & Scaffolding (3)
  {
    id: "mach-handle-701",
    ownerId: "yard-sample-bawana",
    ownerName: "Shakti Crane & Rigging Fleet",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Bawana Industrial Area Shed, North Delhi",
    localityZone: "Bawana Sector 3 Industrial Weighbridge",
    category: "material-handling",
    title: "Godrej 3-Ton Diesel Counterbalance Forklift (4.5m Duplex Mast)",
    specsLabel: "3000 kg capacity \xB7 4.5m lift height \xB7 Side-shifter forks",
    operatorAvailable: true,
    operatorDailyRate: 1200,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Industrial 3-ton diesel forklift with hydraulic side-shifter, solid puncture-proof tyres, and LED beacon. Ideal for factory godown pallet stacking and truck unloading.",
    photos: [forkliftScaffoldImg],
    condition: "Good",
    pricePerDay: 4200,
    depositAmount: 1e4,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Forklift operator must carry valid industrial driving experience or book With-Operator mode.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T12:00:00.000Z",
    updatedAt: "2026-11-01T12:00:00.000Z"
  },
  {
    id: "mach-handle-702",
    ownerId: "yard-sample-verma",
    ownerName: "Verma Civil Contractors",
    ownerVerified: false,
    ownerVerificationLabel: "Unverified",
    societyName: "Okhla Industrial Phase II Depot, New Delhi",
    localityZone: "Okhla Phase II Main Logistics Road",
    category: "material-handling",
    title: "MS H-Frame Exterior Scaffolding Lot (20 Sets + Cross Braces & Walkways)",
    specsLabel: "20 Heavy MS H-Frames (2m \xD7 1.2m) \xB7 10 steel catwalk planks",
    operatorAvailable: false,
    shiftHoursLabel: "Per Day Lot",
    description: "Complete 20-set mild-steel H-frame scaffolding bundle with diagonal cross braces, lock pins, base jacks, and 10 perforated walk planks\u2014ready for facade plastering, ACP, or exterior painting.",
    photos: [forkliftScaffoldImg],
    condition: "Gently Used",
    pricePerDay: 950,
    depositAmount: 4e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Count all 20 frames, 40 braces, and lock pins at dispatch and return. Missing pins charged at \u20B940/piece via documented handover tally.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T12:10:00.000Z",
    updatedAt: "2026-11-01T12:10:00.000Z"
  },
  {
    id: "mach-handle-703",
    ownerId: "yard-sample-ominfra",
    ownerName: "Om Infra Fleet Services",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Noida Sector 63 Fleet Yard, Noida",
    localityZone: "Sector 63 Block C Yard \xB7 Near NH-24 Link",
    category: "material-handling",
    title: "2-Ton Motorized Monkey Hoist Winch Crane + 2 Mortar Buckets",
    specsLabel: "500 kg\u20131000 kg sling \xB7 360\xB0 boom \xB7 45m wire rope \xB7 5 HP 3-Phase",
    operatorAvailable: true,
    operatorDailyRate: 750,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Roof-mounted 360-degree rotating monkey hoist crane with 5 HP electric brake motor, 45-meter galvanized steel rope, and two heavy wheelbarrow buckets for lifting bricks, sand, and mortar up 5 floors.",
    photos: [forkliftScaffoldImg],
    condition: "Good",
    pricePerDay: 1200,
    depositAmount: 3500,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Counterweight slab with minimum 400 kg sandbags strictly required before any test lift.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T12:20:00.000Z",
    updatedAt: "2026-11-01T12:20:00.000Z"
  },
  // 8. Drilling, Boring & Pumps (3)
  {
    id: "mach-drill-801",
    ownerId: "farm-sample-rana",
    ownerName: "Rana Agro Machinery Yard",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Najafgarh Agricultural Farm Hub, SW Delhi",
    localityZone: "Dhansa Border Farm Implement Shed",
    category: "drilling-boring",
    title: 'Tractor-Mounted Hydraulic Earth Auger Rig (12" & 18" Spiral Bits)',
    specsLabel: '45HP tractor + PTO auger \xB7 5ft depth \xB7 12" & 18" bits',
    operatorAvailable: true,
    operatorDailyRate: 1100,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Complete tractor + PTO hydraulic earth auger post-hole digger with both 12-inch and 18-inch tungsten-tipped spiral bits. Drills 80\u2013120 boundary pillar, solar pole, or orchard pits per day.",
    photos: [augerDrillImg],
    condition: "Like New",
    pricePerDay: 3800,
    depositAmount: 9e3,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Mark underground water/electric lines prior to drilling. Hard rock breaking requires rock bit surcharge.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T12:30:00.000Z",
    updatedAt: "2026-11-01T12:30:00.000Z"
  },
  {
    id: "mach-drill-802",
    ownerId: "yard-sample-balaji",
    ownerName: "Balaji Earthmovers (Site Yard)",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "IMT Manesar Equipment Yard, Gurugram",
    localityZone: "Manesar Sector 8 Yard Gate \xB7 NH-48 Access",
    category: "drilling-boring",
    title: "3-Inch Kirloskar Diesel Dewatering Slurry Mud Pump + 30m Hose",
    specsLabel: '7.5 HP Diesel \xB7 750 LPM discharge \xB7 3" suction & delivery pipes',
    operatorAvailable: false,
    shiftHoursLabel: "Per Day",
    description: "Self-priming 3-inch heavy diesel mud and slurry dewatering pump mounted on twin wheels, supplied with 6m reinforced suction pipe, foot valve, and 30m canvas lay-flat discharge hose.",
    photos: [augerDrillImg],
    condition: "Good",
    pricePerDay: 900,
    depositAmount: 2500,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Flush clean water through pump impeller at end of shift to prevent silt jamming.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T12:40:00.000Z",
    updatedAt: "2026-11-01T12:40:00.000Z"
  },
  {
    id: "mach-drill-803",
    ownerId: "yard-sample-bawana",
    ownerName: "Shakti Crane & Rigging Fleet",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Bawana Industrial Area Shed, North Delhi",
    localityZone: "Bawana Sector 3 Industrial Weighbridge",
    category: "drilling-boring",
    title: "Hydraulic Rebar & Anchor Rock Drill Machine (Heavy Rotary Hammer)",
    specsLabel: "SDS-Max Rotary Hammer \xB7 28mm\u201350mm concrete/stone bits",
    operatorAvailable: true,
    operatorDailyRate: 700,
    shiftHoursLabel: "8-Hr Shift / Day",
    description: "Commercial SDS-Max rotary hammer drill with torque clutch and 32mm/40mm deep masonry bits\u2014built for rebar chemical anchoring, gate pillar bolting, and stone wall conduits.",
    photos: [augerDrillImg],
    condition: "Good",
    pricePerDay: 650,
    depositAmount: 1800,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Return drill case with chuck greased and bits intact. Do not force jammed bits.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-01T12:50:00.000Z",
    updatedAt: "2026-11-01T12:50:00.000Z"
  },
  // 9. Pre-Owned Heavy Machinery For Sale (Cranes, Drills, JCBs, Tractor)
  {
    id: "mach-sale-jcb-101",
    ownerId: "yard-sample-manesar",
    ownerName: "Rao Infra Fleet (Manesar)",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "IMT Manesar Equipment Yard, Gurugram",
    localityZone: "Sector 7 Equipment Yard \xB7 NH-48 Weighbridge",
    category: "earthmoving-jcb",
    listingType: "sale",
    title: "Used JCB 3DX Super Backhoe Loader (2019 Model \xB7 For Sale)",
    specsLabel: "76 HP Kirloskar \xB7 4,120 Engine Hrs \xB7 RC & Form 35 Clear",
    operatorAvailable: false,
    shiftHoursLabel: "Outright Purchase",
    yearOfManufacture: 2019,
    hoursLoggedLabel: "4,120 hrs \xB7 1st Owner HR-26",
    description: "Single-owner 2019 JCB 3DX Super backhoe loader ready for ownership transfer. Serviced at authorized JCB workshop with fresh hydraulic filter kit, 75% rear traction tyres, tight kingpins, 1.1 cu.m front shovel, and zero chassis weld repairs.",
    photos: [jcbExcavatorImg],
    condition: "Good",
    pricePerDay: 0,
    salePrice: 165e4,
    depositAmount: 0,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Physical yard inspection & mechanic test-run encouraged before token. Original RC, NOC/Form 35 & sale invoice verified at handover.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-02T09:00:00.000Z",
    updatedAt: "2026-11-02T09:00:00.000Z"
  },
  {
    id: "mach-sale-jcb-102",
    ownerId: "yard-sample-balaji",
    ownerName: "Balaji Earthmovers (Site Yard)",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "IMT Manesar Equipment Yard, Gurugram",
    localityZone: "Manesar Sector 8 Yard Gate \xB7 NH-48 Access",
    category: "earthmoving-jcb",
    listingType: "sale",
    title: "Used Tata Hitachi EX-70 Hydraulic Excavator (2020 Model \xB7 For Sale)",
    specsLabel: "54 HP Isuzu \xB7 0.32 cu.m Bucket \xB7 Breaker Piping Installed",
    operatorAvailable: false,
    shiftHoursLabel: "Outright Purchase",
    yearOfManufacture: 2020,
    hoursLoggedLabel: "3,450 hrs \xB7 Steel Tracks 80%",
    description: "Well-maintained 7.2-ton Tata Hitachi EX-70 crawler excavator available for outright purchase. Features clean swing motor, factory rock-breaker auxiliary lines, AC cabin, and strong undercarriage rollers with full service log.",
    photos: [jcbExcavatorImg],
    condition: "Good",
    pricePerDay: 0,
    salePrice: 198e4,
    depositAmount: 0,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Inspection slot at Manesar yard with hydraulic pressure gauge check. Buyer arranges low-bed trailer loading from yard ramp.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-02T09:10:00.000Z",
    updatedAt: "2026-11-02T09:10:00.000Z"
  },
  {
    id: "mach-sale-crane-201",
    ownerId: "yard-sample-okhla",
    ownerName: "Verma Lifting & Cranes Depot",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Okhla Industrial Phase II Depot, New Delhi",
    localityZone: "Okhla Phase II Main Logistics Bay",
    category: "cranes-lifting",
    listingType: "sale",
    title: "Used Escorts Hydra 14T Pick & Carry Crane (2018 Model \xB7 For Sale)",
    specsLabel: "14 Ton Capacity \xB7 40 ft Telescopic Boom \xB7 Valid TPI",
    operatorAvailable: false,
    shiftHoursLabel: "Outright Purchase",
    yearOfManufacture: 2018,
    hoursLoggedLabel: "3,890 hrs \xB7 New 14mm Wire Rope",
    description: "Commercial Escorts Hydra 14T crane up for direct sale from Okhla depot. Recently replaced hoist wire rope, re-sealed boom cylinders, working safe-load indicator, and current Third-Party Inspection (TPI) load certificate.",
    photos: [hydraCraneImg],
    condition: "Good",
    pricePerDay: 0,
    salePrice: 114e4,
    depositAmount: 0,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Live hook-load test arranged during scheduled yard inspection. DL RTO transfer paperwork & fitness certificate included.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-02T09:20:00.000Z",
    updatedAt: "2026-11-02T09:20:00.000Z"
  },
  {
    id: "mach-sale-crane-202",
    ownerId: "yard-sample-bawana",
    ownerName: "Shakti Crane & Rigging Fleet",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Bawana Industrial Area Shed, North Delhi",
    localityZone: "Bawana Sector 3 Industrial Weighbridge",
    category: "cranes-lifting",
    listingType: "sale",
    title: "Used ACE F-150 15T Farana Heavy Crane (2020 Model \xB7 For Sale)",
    specsLabel: "15 Ton Heavy Pick-Carry \xB7 4-Part Boom \xB7 Air Brakes",
    operatorAvailable: false,
    shiftHoursLabel: "Outright Purchase",
    yearOfManufacture: 2020,
    hoursLoggedLabel: "2,760 hrs \xB7 Single Fleet Owner",
    description: "Heavy-duty ACE F-150 15-ton Farana mobile crane with 4-part telescopic boom, dual steering cylinders, air brakes, and 14.00-25 industrial tyres in 80% tread condition. Ideal for precast, warehouse steel, and metro yards.",
    photos: [hydraCraneImg],
    condition: "Like New",
    pricePerDay: 0,
    salePrice: 1475e3,
    depositAmount: 0,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Inspect hydraulic pressure, boom extension, and RC documents at Bawana yard before finalizing sale agreement.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-02T09:30:00.000Z",
    updatedAt: "2026-11-02T09:30:00.000Z"
  },
  {
    id: "mach-sale-drill-801",
    ownerId: "farm-sample-rana",
    ownerName: "Rana Agro Machinery Yard",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Najafgarh Agricultural Farm Hub, SW Delhi",
    localityZone: "Dhansa Border Farm Implement Shed",
    category: "drilling-boring",
    listingType: "sale",
    title: "Used Tractor Hydraulic Earth & Piling Drill Rig (2021 \xB7 For Sale)",
    specsLabel: '45HP Tractor + Rotary Mast \xB7 12"/18"/24" Augers \xB7 18 ft Depth',
    operatorAvailable: false,
    shiftHoursLabel: "Outright Purchase",
    yearOfManufacture: 2021,
    hoursLoggedLabel: "1,420 hrs \xB7 3 Spiral Flights Included",
    description: 'Complete tractor-mounted hydraulic rotary piling and solar-pole boring rig for sale, including heavy vertical hydraulic mast, high-torque planetary gearbox, and 3 tungsten-tipped spiral auger bits (12", 18", and 24").',
    photos: [augerDrillImg],
    condition: "Like New",
    pricePerDay: 0,
    salePrice: 685e3,
    depositAmount: 0,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Includes live test bore demonstration at Najafgarh yard. Tractor RC and hydraulic attachment invoice provided at sale.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-02T09:40:00.000Z",
    updatedAt: "2026-11-02T09:40:00.000Z"
  },
  {
    id: "mach-sale-drill-802",
    ownerId: "yard-sample-noida",
    ownerName: "NCR Infra Tools & Scaffold",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Noida Sector 63 Fleet Yard, Noida",
    localityZone: "Noida Sector 63 Electronic City Corridor",
    category: "drilling-boring",
    listingType: "sale",
    title: "Commercial Diamond Core & Rock Drill Rig Combo (2022 \xB7 For Sale)",
    specsLabel: "3,200W Stand Core Drill + Rotary Rock Rig \xB7 50mm\u2013200mm",
    operatorAvailable: false,
    shiftHoursLabel: "Outright Purchase",
    yearOfManufacture: 2022,
    hoursLoggedLabel: "380 hrs \xB7 4 Core Barrels Included",
    description: "Contractor-grade diamond core drilling rig with tilted anchor stand, pressurized water-feed tank, overload clutch, and 4 diamond core barrels (52mm, 102mm, 152mm, 200mm) plus SDS-Max rock anchor hammer kit.",
    photos: [augerDrillImg],
    condition: "Like New",
    pricePerDay: 0,
    salePrice: 118e3,
    depositAmount: 0,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Power-on test cut on concrete block available at Noida Sector 63 depot. GST purchase invoice transferred with unit.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-02T09:50:00.000Z",
    updatedAt: "2026-11-02T09:50:00.000Z"
  },
  {
    id: "mach-sale-tractor-301",
    ownerId: "farm-sample-rana",
    ownerName: "Rana Agro Machinery Yard",
    ownerVerified: true,
    ownerVerificationLabel: "Verified Resident",
    societyName: "Najafgarh Agricultural Farm Hub, SW Delhi",
    localityZone: "Dhansa Border Farm Implement Shed",
    category: "tractors-farm",
    listingType: "sale",
    title: "Used Sonalika DI-745 III (50 HP) Tractor + Tipping Trolley (For Sale)",
    specsLabel: "50 HP 3-Cyl \xB7 Oil-Immersed Brakes \xB7 Hydraulic Dumper Trolley",
    operatorAvailable: false,
    shiftHoursLabel: "Outright Purchase",
    yearOfManufacture: 2020,
    hoursLoggedLabel: "2,150 hrs \xB7 Rear Tyres 85%",
    description: "2020 Sonalika DI-745 III 50HP tractor paired with a heavy-gauge twin-axle hydraulic tipping trolley for construction malba, sand, and farm haulage. Single-owner DL registration with clear fitness & insurance.",
    photos: [farmTractorImg],
    condition: "Good",
    pricePerDay: 0,
    salePrice: 465e3,
    depositAmount: 0,
    availableFrom: "2026-11-01",
    availableTo: "2027-06-30",
    blockedDates: [],
    rules: "Inspection & tipping jack test at Najafgarh farm hub. Both tractor and trolley sold together with RTO Form 29/30.",
    listingStatus: "Active",
    isSampleCatalog: true,
    createdAt: "2026-11-02T10:00:00.000Z",
    updatedAt: "2026-11-02T10:00:00.000Z"
  }
];

// src/server/smartMatch.ts
var EMBEDDING_MODEL = "gemini-embedding-2";
var vectorCache = /* @__PURE__ */ new Map();
var baseCatalogWarmed = false;
var warmupPromise = null;
function normalizeVector(raw) {
  let sumSq = 0;
  for (let i = 0; i < raw.length; i++) {
    sumSq += raw[i] * raw[i];
  }
  const norm = Math.sqrt(sumSq);
  if (!norm || !Number.isFinite(norm)) return raw;
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    out[i] = raw[i] / norm;
  }
  return out;
}
function cosineSimilarityNormalized(a, b) {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
  }
  return dot;
}
function toDisplayPercent(score) {
  const clamped = Math.max(0, Math.min(1, score));
  const scaled = Math.round(Math.min(99, Math.max(15, (clamped - 0.15) * 125)));
  return scaled;
}
function serviceToText(s) {
  return [
    `Service: ${s.name} (${s.shortName})`,
    `Category: ${s.group}`,
    s.shortDescription,
    s.fullDescription,
    `Options: ${s.options.join(", ")}`,
    `Rate: INR ${s.startingPrice ?? "Custom quote"} ${s.pricingUnitLabel}`
  ].join(". ");
}
function proToText(p) {
  return [
    `Specialist: ${p.name}`,
    `Service: ${p.serviceName} (${p.serviceSlug})`,
    `Area: ${p.cityZone}, ${p.serviceAreas.join(", ")}`,
    `Skills: ${p.skills.join(", ")}`,
    p.about,
    `Experience: ${p.experienceYears} years, Rating: ${p.rating}`
  ].join(". ");
}
function rentalToText(r) {
  return [
    r.listingType === "sale" ? "Heavy Machine For Sale" : "Equipment Rental",
    `Title: ${r.title}`,
    `Category: ${r.category}`,
    `Condition: ${r.condition}`,
    r.specsLabel ? `Specs: ${r.specsLabel}` : "",
    `Location: ${r.societyName}`,
    r.listingType === "sale" ? `Sale Price: INR ${r.salePrice ?? r.pricePerDay}` : `Rent: INR ${r.pricePerDay} per day`
  ].filter(Boolean).join(". ");
}
function cacheKey(kind, id) {
  return `${kind}:${id}`;
}
async function embedBatchTexts(ai, entries, batchSize = 24) {
  const missing = entries.filter((e) => !vectorCache.has(cacheKey(e.kind, e.id)));
  if (missing.length === 0) return;
  for (let i = 0; i < missing.length; i += batchSize) {
    const slice = missing.slice(i, i + batchSize);
    const result = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: slice.map((e) => e.text)
    });
    const embeddings = result.embeddings ?? [];
    for (let j = 0; j < slice.length; j++) {
      const vec = embeddings[j]?.values;
      if (Array.isArray(vec) && vec.length > 0) {
        vectorCache.set(cacheKey(slice[j].kind, slice[j].id), normalizeVector(vec));
      }
    }
  }
}
async function ensureCatalogEmbeddings(ai, rentalCatalog) {
  if (!baseCatalogWarmed) {
    if (!warmupPromise) {
      const baseEntries = [
        ...SERVICES.map((s) => ({
          id: s.slug,
          kind: "service",
          text: serviceToText(s)
        })),
        ...PROFESSIONALS.map((p) => ({
          id: p.id,
          kind: "professional",
          text: proToText(p)
        }))
      ];
      warmupPromise = embedBatchTexts(ai, baseEntries).then(() => {
        baseCatalogWarmed = true;
      }).finally(() => {
        warmupPromise = null;
      });
    }
    await warmupPromise;
  }
  const rentalEntries = rentalCatalog.map((r) => ({
    id: r.id,
    kind: "rental",
    text: rentalToText(r)
  }));
  await embedBatchTexts(ai, rentalEntries);
}
async function computeQueryEmbedding(ai, queryText, imageBase64, imageMimeType) {
  const cleanText = typeof queryText === "string" ? queryText.trim().slice(0, 700) : "";
  const hasImage = Boolean(
    imageBase64 && typeof imageBase64 === "string" && imageBase64.length > 32 && imageMimeType && /^image\/(jpeg|jpg|png|webp)$/i.test(imageMimeType)
  );
  if (!cleanText && !hasImage) {
    throw new Error("Provide a search query or attach a photo to match.");
  }
  const contents = [];
  if (cleanText) {
    contents.push(cleanText);
  }
  if (hasImage && imageBase64 && imageMimeType) {
    const cleanMime = imageMimeType.toLowerCase() === "image/jpg" ? "image/jpeg" : imageMimeType.toLowerCase();
    contents.push({
      inlineData: {
        data: imageBase64,
        mimeType: cleanMime
      }
    });
  }
  const inputMode = cleanText && hasImage ? "multimodal" : hasImage ? "image" : "text";
  const result = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents
  });
  const embeddings = (result.embeddings ?? []).map((e) => e.values).filter((v) => Array.isArray(v) && v.length > 0).map((v) => normalizeVector(v));
  if (embeddings.length === 0) {
    throw new Error("Embedding model returned no vectors.");
  }
  if (embeddings.length === 1) {
    return { vector: embeddings[0], inputMode };
  }
  const dim = embeddings[0].length;
  const combined = new Array(dim).fill(0);
  for (const vec of embeddings) {
    for (let i = 0; i < Math.min(dim, vec.length); i++) {
      combined[i] += vec[i];
    }
  }
  return { vector: normalizeVector(combined), inputMode };
}
async function runSmartMatch(ai, options) {
  const {
    queryText,
    imageBase64,
    imageMimeType,
    rentalCatalog,
    serviceLimit = 5,
    professionalLimit = 6,
    rentalLimit = 4,
    cityZoneFilter
  } = options;
  const [, queryEmbed] = await Promise.all([
    ensureCatalogEmbeddings(ai, rentalCatalog),
    computeQueryEmbedding(ai, queryText, imageBase64, imageMimeType)
  ]);
  const queryVec = queryEmbed.vector;
  const rankKind = (ids, kind, limit) => {
    const scored = [];
    for (const id of ids) {
      const vec = vectorCache.get(cacheKey(kind, id));
      if (!vec) continue;
      const score = cosineSimilarityNormalized(queryVec, vec);
      scored.push({
        id,
        kind,
        score,
        matchPercent: toDisplayPercent(score)
      });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  };
  const services = rankKind(
    SERVICES.map((s) => s.slug),
    "service",
    serviceLimit
  );
  const proPool = cityZoneFilter && cityZoneFilter !== "all" ? PROFESSIONALS.filter((p) => p.cityZone === cityZoneFilter) : PROFESSIONALS;
  const professionals = rankKind(
    proPool.map((p) => p.id),
    "professional",
    professionalLimit
  );
  const rentals = rankKind(
    rentalCatalog.map((r) => r.id),
    "rental",
    rentalLimit
  );
  return {
    services,
    professionals,
    rentals,
    inputMode: queryEmbed.inputMode,
    model: EMBEDDING_MODEL
  };
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT) || 3e3;
var INTERACTIONS_MODEL = "gemini-helium";
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 3e4,
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
async function withBackoff(fn, maxRetries = 1) {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable = /429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE/i.test(msg);
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((res) => setTimeout(res, 450 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}
var CATALOG_TEXT = SERVICES.map(
  (s) => `${s.slug} | ${s.name} | \u20B9${s.startingPrice ?? "Quote"} ${s.pricingUnitLabel} | opts:[${s.options.join(", ")}]`
).join("\n");
var PROS_TEXT = PROFESSIONALS.map(
  (p) => `${p.id}|${p.name}|${p.serviceSlug}|${p.cityZone}|\u20B9${p.startingPrice}|\u2605${p.rating}`
).join("\n");
var BASE_RENTALS_SUMMARY = INITIAL_RENTAL_ITEMS.map((r) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  listingType: r.listingType ?? "rent",
  condition: r.condition,
  specsLabel: r.specsLabel,
  pricePerDay: r.pricePerDay,
  salePrice: r.salePrice,
  yearOfManufacture: r.yearOfManufacture,
  hoursLoggedLabel: r.hoursLoggedLabel,
  operatorDailyRate: r.operatorAvailable ? r.operatorDailyRate : void 0,
  depositAmount: r.depositAmount,
  societyName: r.societyName
}));
function mapGeminiError(error, res, fallbackLabel) {
  const msg = error instanceof Error ? error.message : fallbackLabel;
  console.error(`${fallbackLabel}:`, msg);
  if (/API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
    res.status(400).json({
      error: "Gemini API key could not be validated. Please check Settings > Secrets."
    });
    return;
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
    res.status(429).json({
      error: "Kaamify AI is busy right now. Please try again in a few seconds."
    });
    return;
  }
  if (/timeout|aborted|ETIMEDOUT/i.test(msg)) {
    res.status(504).json({
      error: "Kaamify AI took too long to respond. Please try again."
    });
    return;
  }
  res.status(500).json({
    error: `Unable to reach Kaamify AI right now (${msg.slice(0, 140)}).`
  });
}
function sanitizeImagePayload(imageBase64, imageMimeType) {
  if (typeof imageBase64 !== "string" || typeof imageMimeType !== "string") return null;
  const trimmedData = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, "").trim();
  const normalizedMime = imageMimeType.trim().toLowerCase() === "image/jpg" ? "image/jpeg" : imageMimeType.trim().toLowerCase();
  if (!/^image\/(jpeg|png|webp)$/.test(normalizedMime)) return null;
  if (trimmedData.length < 64 || trimmedData.length > 6e6) return null;
  return { data: trimmedData, mimeType: normalizedMime };
}
async function startServer() {
  const app = express();
  app.use(express.json({ limit: "8mb" }));
  app.get("/api/health", (_req, res) => {
    const key = process.env.GEMINI_API_KEY;
    res.json({
      ok: true,
      aiConfigured: Boolean(key && key !== "MY_GEMINI_API_KEY"),
      model: INTERACTIONS_MODEL,
      embeddingModel: EMBEDDING_MODEL
    });
  });
  app.post("/api/search/smart-match", async (req, res) => {
    try {
      const { query, imageBase64, imageMimeType, activeRentalItems, cityZone } = req.body ?? {};
      const cleanQuery = typeof query === "string" ? query.trim() : "";
      const validImage = sanitizeImagePayload(imageBase64, imageMimeType);
      if (!cleanQuery && !validImage) {
        res.status(400).json({
          error: "Enter a search phrase or upload a photo to run Smart Match."
        });
        return;
      }
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: "Gemini AI key is not configured on the server yet. Please check Settings > Secrets for GEMINI_API_KEY."
        });
        return;
      }
      const rentalCatalog = Array.isArray(activeRentalItems) && activeRentalItems.length > 0 ? activeRentalItems.slice(0, 40) : BASE_RENTALS_SUMMARY;
      const result = await withBackoff(
        () => runSmartMatch(ai, {
          queryText: cleanQuery || void 0,
          imageBase64: validImage?.data,
          imageMimeType: validImage?.mimeType,
          rentalCatalog,
          serviceLimit: 5,
          professionalLimit: 6,
          rentalLimit: 4,
          cityZoneFilter: typeof cityZone === "string" ? cityZone : void 0
        })
      );
      res.json(result);
    } catch (error) {
      mapGeminiError(error, res, "Smart Match Error");
    }
  });
  app.post("/api/ai/concierge", async (req, res) => {
    try {
      const { query, pinCode, history, activeRentalItems, imageBase64, imageMimeType } = req.body ?? {};
      const cleanQuery = typeof query === "string" ? query.trim() : "";
      const validImage = sanitizeImagePayload(imageBase64, imageMimeType);
      if (cleanQuery.length < 2 && !validImage) {
        res.status(400).json({
          error: "Please describe what you need or take/upload a problem photo."
        });
        return;
      }
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: "Gemini AI key is not configured on the server yet. Please check Settings > Secrets for GEMINI_API_KEY."
        });
        return;
      }
      const pinInfo = pinCode ? lookupDelhiNcrPinCode(pinCode) : null;
      const rentalCatalog = Array.isArray(activeRentalItems) && activeRentalItems.length > 0 ? activeRentalItems.slice(0, 40) : BASE_RENTALS_SUMMARY;
      let smartMatchSummary = "";
      let matchScores = {};
      try {
        const embeddingMatches = await runSmartMatch(ai, {
          queryText: cleanQuery || void 0,
          imageBase64: validImage?.data,
          imageMimeType: validImage?.mimeType,
          rentalCatalog,
          serviceLimit: 5,
          professionalLimit: 6,
          rentalLimit: 3
        });
        for (const item of [
          ...embeddingMatches.services,
          ...embeddingMatches.professionals,
          ...embeddingMatches.rentals
        ]) {
          matchScores[item.id] = item.matchPercent;
        }
        smartMatchSummary = [
          "TOP_EMBEDDING_MATCHES (gemini-embedding-2 cosine similarity):",
          `Services: ${embeddingMatches.services.map((s) => `${s.id}(${s.matchPercent}%)`).join(", ")}`,
          `Professionals: ${embeddingMatches.professionals.map((p) => `${p.id}(${p.matchPercent}%)`).join(", ")}`,
          `Rentals: ${embeddingMatches.rentals.map((r) => `${r.id}(${r.matchPercent}%)`).join(", ")}`
        ].join("\n");
      } catch (embedErr) {
        console.warn("Smart match pre-retrieval skipped:", embedErr instanceof Error ? embedErr.message : embedErr);
      }
      const rentalsText = rentalCatalog.map(
        (r) => r.listingType === "sale" ? `${r.id}|[FOR SALE]|${r.title}|${r.category}|${r.condition}${r.specsLabel ? `|${r.specsLabel}` : ""}|SalePrice \u20B9${r.salePrice ?? r.pricePerDay}${r.yearOfManufacture ? `|Model ${r.yearOfManufacture}` : ""}|${r.societyName}` : `${r.id}|[FOR RENT]|${r.title}|${r.category}|${r.condition}${r.specsLabel ? `|${r.specsLabel}` : ""}|\u20B9${r.pricePerDay}/shift${r.operatorDailyRate ? `|op+\u20B9${r.operatorDailyRate}/day` : ""}|dep\u20B9${r.depositAmount}|${r.societyName}`
      ).join("\n");
      const systemInstruction = [
        "You are Kaamify AI, an intelligent, warm, multi-turn concierge for Kaamify in Delhi NCR, India.",
        'You understand both English and natural Hinglish (e.g., "site ke liye JCB 3DX chahiye", "used JCB or crane kharidni hai", "shaadi ke liye wedding planner chahiye", "ghar ke liye electrician"). Respond clearly and naturally in the same language style the user wrote in (English or light Hinglish).',
        "When the user sends a PHOTO of a problem (leaking pipe, broken AC, damaged switchboard, cracked wall, carpentry issue, appliance fault, vehicle/machine breakdown, pest issue, garden, pet care, event space, etc.), carefully inspect the image, clearly state what issue you see in detectedIssue (under 18 words), and match the single BEST Kaamify service and top 2-3 professionals strictly from SERVICES and PROFESSIONALS.",
        "Kaamify has TWO offerings:",
        `1) Skilled Services across 9 categories (A\u2013I): Events & Celebrations, Fashion & Personal Services (including Personal Assistant), Education & Guidance, Legal & Financial Services, Real Estate & Design, Fitness & Wellness, Digital & Creative Services, Home & Maintenance, and Pet & Other Services (${SERVICES.length} services in SERVICES, ${PROFESSIONALS.length} professionals in PROFESSIONALS).`,
        '2) "Self Help" (Heavy Machinery Rentals & Used Heavy Machines For Sale) \u2014 both shift rentals and pre-owned heavy machines FOR SALE from Delhi NCR depots (in SELF_HELP_RENTALS).',
        "Routing rules:",
        '- Choose intentType carefully: "rental" when renting/buying machinery; "service" when needing a skilled professional; "both" when combining a service + machine helps; "advice" for general questions.',
        "- recommendedServiceSlug MUST come strictly from SERVICES, recommendedServiceOption from its opts, and recommendedProfessionalIds (2 best matches) strictly from PROFESSIONALS matching that slug.",
        "- Whenever recommending Self Help machinery/tools, recommendedRentalIds (up to 2) MUST come strictly from SELF_HELP_RENTALS.",
        "- Keep assistantSummary concise and helpful (35-85 words) with real INR numbers from the catalog.",
        "- Provide 2-3 practical checklistTips and 2-3 short followUpSuggestions (under 7 words each).",
        smartMatchSummary ? `
${smartMatchSummary}` : "",
        `
SERVICES:
${CATALOG_TEXT}`,
        `
PROFESSIONALS:
${PROS_TEXT}`,
        `
SELF_HELP_RENTALS:
${rentalsText}`
      ].filter(Boolean).join("\n");
      const recentHistory = Array.isArray(history) ? history.slice(-4).filter(
        (h) => h && (h.role === "user" || h.role === "assistant") && typeof h.text === "string" && h.text.trim().length > 0
      ).map((h) => `${h.role === "assistant" ? "Assistant" : "User"}: ${h.text.trim().slice(0, 320)}`).join("\n") : "";
      const textPromptParts = [];
      if (recentHistory) {
        textPromptParts.push(`Recent conversation:
${recentHistory}`);
      }
      if (cleanQuery) {
        textPromptParts.push(`Current request: ${cleanQuery.slice(0, 700)}`);
      } else if (validImage) {
        textPromptParts.push(
          "Current request: Please inspect this problem photo, diagnose what needs fixing or handling, and recommend the single best Kaamify service and top professionals."
        );
      }
      if (pinInfo) {
        textPromptParts.push(
          `Resolved NCR PIN: ${pinInfo.pinCode} (${pinInfo.localities.join(", ")}, ${pinInfo.city})`
        );
      }
      const interactionInput = validImage ? [
        {
          type: "image",
          mime_type: validImage.mimeType,
          data: validImage.data
        },
        {
          type: "text",
          text: textPromptParts.join("\n\n")
        }
      ] : textPromptParts.join("\n\n");
      const interaction = await withBackoff(
        () => ai.interactions.create({
          model: INTERACTIONS_MODEL,
          input: interactionInput,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: "minimal"
          },
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                intentType: {
                  type: "string",
                  enum: ["service", "rental", "both", "advice"]
                },
                detectedIssue: { type: "string" },
                assistantSummary: { type: "string" },
                recommendedServiceSlug: { type: "string" },
                recommendedServiceOption: { type: "string" },
                recommendedProfessionalIds: {
                  type: "array",
                  items: { type: "string" }
                },
                recommendedRentalIds: {
                  type: "array",
                  items: { type: "string" }
                },
                estimatedBudgetRange: { type: "string" },
                suggestedRequirements: { type: "string" },
                checklistTips: {
                  type: "array",
                  items: { type: "string" }
                },
                followUpSuggestions: {
                  type: "array",
                  items: { type: "string" }
                },
                extractedPinCode: { type: "string" },
                extractedArea: { type: "string" },
                extractedCity: { type: "string" }
              },
              required: [
                "intentType",
                "assistantSummary",
                "estimatedBudgetRange",
                "suggestedRequirements",
                "checklistTips",
                "followUpSuggestions"
              ]
            }
          }
        })
      );
      const rawText = (interaction.output_text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      const intentType = parsed.intentType === "rental" || parsed.intentType === "service" || parsed.intentType === "both" || parsed.intentType === "advice" ? parsed.intentType : "service";
      const validRentalIds = Array.isArray(parsed.recommendedRentalIds) ? parsed.recommendedRentalIds.map(String).filter((rid) => rentalCatalog.some((r) => r.id === rid)).slice(0, 2) : [];
      const wantsService = intentType === "service" || intentType === "both" || intentType !== "advice" && validRentalIds.length === 0;
      let matchedSvc = wantsService ? SERVICES.find((s) => s.slug === parsed.recommendedServiceSlug) : void 0;
      if (wantsService && !matchedSvc) {
        matchedSvc = SERVICES[0];
      }
      const matchedOpt = matchedSvc ? matchedSvc.options.includes(String(parsed.recommendedServiceOption ?? "")) ? String(parsed.recommendedServiceOption) : matchedSvc.options[0] : void 0;
      let matchedProIds = [];
      if (matchedSvc) {
        const servicePros = PROFESSIONALS.filter(
          (p) => p.serviceSlug === matchedSvc.slug
        );
        const requestedProIds = Array.isArray(parsed.recommendedProfessionalIds) ? parsed.recommendedProfessionalIds.map(String) : [];
        matchedProIds = requestedProIds.filter((pid) => servicePros.some((p) => p.id === pid)).slice(0, 2);
        if (matchedProIds.length === 0 && servicePros.length > 0) {
          matchedProIds = servicePros.slice(0, 2).map((p) => p.id);
        }
      }
      const pinFromPrompt = typeof parsed.extractedPinCode === "string" && /^[1-9][0-9]{5}$/.test(parsed.extractedPinCode.trim()) ? parsed.extractedPinCode.trim() : pinInfo?.pinCode;
      const defaultBudget = validRentalIds.length > 0 && !matchedSvc ? (() => {
        const firstR = rentalCatalog.find((r) => r.id === validRentalIds[0]);
        if (!firstR) return "See machinery cards";
        if (firstR.listingType === "sale") {
          return `For Sale: \u20B9${(firstR.salePrice ?? firstR.pricePerDay).toLocaleString("en-IN")}`;
        }
        return `\u20B9${firstR.pricePerDay}/day + \u20B9${firstR.depositAmount} refundable deposit`;
      })() : matchedSvc?.startingPrice ? `Starting \u20B9${matchedSvc.startingPrice.toLocaleString("en-IN")} (${matchedSvc.pricingUnitLabel})` : "Transparent NCR estimate";
      res.json({
        intentType,
        detectedIssue: typeof parsed.detectedIssue === "string" && parsed.detectedIssue.trim() ? parsed.detectedIssue.trim().slice(0, 140) : void 0,
        assistantSummary: String(
          parsed.assistantSummary || (matchedSvc ? `I recommend ${matchedSvc.name} (${matchedOpt}) for your request.` : "Here are the closest matches from Kaamify Delhi NCR.")
        ),
        recommendedServiceSlug: matchedSvc?.slug,
        recommendedServiceOption: matchedOpt,
        recommendedProfessionalId: matchedProIds[0],
        recommendedProfessionalIds: matchedProIds,
        recommendedRentalIds: validRentalIds,
        matchScores,
        inputMode: validImage && cleanQuery ? "multimodal" : validImage ? "image" : "text",
        estimatedBudgetRange: String(parsed.estimatedBudgetRange || defaultBudget),
        suggestedRequirements: String(
          parsed.suggestedRequirements || cleanQuery.slice(0, 400) || "Inspect and repair the issue shown in photo."
        ),
        checklistTips: Array.isArray(parsed.checklistTips) ? parsed.checklistTips.slice(0, 3).map(String) : [
          "Confirm society gate entry or security desk handover timing.",
          "Share PIN code or landmark for punctual arrival."
        ],
        followUpSuggestions: Array.isArray(parsed.followUpSuggestions) ? parsed.followUpSuggestions.slice(0, 3).map(String) : [
          "Show lower-budget options",
          "Check Self Help rentals instead",
          "Compare top 2 professionals"
        ],
        extractedPinCode: pinFromPrompt,
        extractedArea: typeof parsed.extractedArea === "string" && parsed.extractedArea.trim() ? parsed.extractedArea.trim() : pinInfo?.localities[0],
        extractedCity: typeof parsed.extractedCity === "string" && parsed.extractedCity.trim() ? parsed.extractedCity.trim() : pinInfo?.city
      });
    } catch (error) {
      mapGeminiError(error, res, "AI Concierge Error");
    }
  });
  app.post("/api/ai/refine-requirements", async (req, res) => {
    try {
      const { serviceName, serviceOption, draftNotes } = req.body ?? {};
      if (!draftNotes || typeof draftNotes !== "string" || draftNotes.trim().length < 4) {
        res.status(400).json({ error: "Enter a few words about your task first." });
        return;
      }
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: "Gemini AI key is not configured in Settings > Secrets."
        });
        return;
      }
      const interaction = await withBackoff(
        () => ai.interactions.create({
          model: INTERACTIONS_MODEL,
          input: `Service: ${serviceName ?? "Home Service"} (${serviceOption ?? "Standard"})
Draft notes: ${draftNotes.trim().slice(0, 500)}`,
          system_instruction: "Rewrite the customer booking draft into a clear, polite, itemized 2-3 sentence requirement brief for a Delhi NCR service specialist. Include key logistics questions (headcount/scope, parking/society entry, equipment needed) in plain text under 70 words. Do not use markdown formatting.",
          generation_config: {
            thinking_level: "minimal"
          },
          store: false
        })
      );
      res.json({
        refinedRequirements: (interaction.output_text ?? draftNotes).trim()
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Failed to refine notes.";
      console.error("AI Refine Error:", msg);
      res.status(500).json({ error: "Could not refine requirements right now." });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kaamify server listening on http://0.0.0.0:${PORT}`);
  });
}
void startServer();
