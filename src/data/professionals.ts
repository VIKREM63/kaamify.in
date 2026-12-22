import { DayAvailability, DemoReview, Professional, ServiceCategory } from '../types/marketplace';
import { CHEF_PROFILES_BY_ID } from '../utils/chefLogic';
import { SERVICES } from './services';

const VERIFIED_PORTRAITS: string[] = [
  '/src/assets/images/pro_vikram_singh_1794802902842.jpg',
  '/src/assets/images/pro_priya_nair_1794802902973.jpg',
  '/src/assets/images/pro_arjun_mehta_1794802902434.jpg',
  '/src/assets/images/pro_meera_verma_1794802904151.jpg',
  '/src/assets/images/pro_ananya_sharma_1794802902645.jpg',
  ...Array.from({ length: 91 }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    return `/src/assets/images/workers/worker_${num}.jpg`;
  }),
];

const FIRST_NAMES: string[] = [
  'Aarav', 'Ananya', 'Rohan', 'Priya', 'Vikram', 'Meera', 'Kabir', 'Kavya',
  'Siddharth', 'Neha', 'Arjun', 'Divya', 'Karan', 'Pooja', 'Rahul', 'Ritika',
  'Nikhil', 'Simran', 'Aditya', 'Shreya', 'Manish', 'Tanvi', 'Gaurav', 'Ishita',
  'Harsh', 'Riya', 'Varun', 'Sneha', 'Deepak', 'Aarti', 'Pranav', 'Nisha',
  'Rajesh', 'Swati', 'Vivek', 'Komal', 'Suresh', 'Pallavi', 'Akash', 'Sonia',
  'Amit', 'Bhavna', 'Tushar', 'Radhika', 'Tarun', 'Megha', 'Sanjay', 'Juhi',
  'Vishal', 'Geeta', 'Yash', 'Mansi', 'Ashish', 'Surbhi', 'Pankaj', 'Rekha',
  'Dev', 'Shalini', 'Ritesh', 'Payal', 'Kunal', 'Nidhi', 'Mohit', 'Kiran',
  'Sumit', 'Chhavi', 'Dhruv', 'Seema', 'Abhishek', 'Jyoti', 'Hemant', 'Vandana',
  'Sagar', 'Ankita', 'Nitin', 'Rachna', 'Piyush', 'Monika', 'Harish', 'Shikha',
  'Alok', 'Priyanka', 'Naveen', 'Kirti', 'Sameer', 'Asha', 'Rakesh', 'Garima',
  'Bharat', 'Sonal', 'Dinesh', 'Tina', 'Mayank', 'Preeti', 'Prashant', 'Sakshi',
  'Lalit', 'Reena', 'Ankur', 'Rupali', 'Chetan', 'Madhu', 'Raghav', 'Supriya',
  'Shubham', 'Deepika', 'Keshav', 'Sunita', 'Samarth', 'Aayushi',
];

const LAST_NAMES: string[] = [
  'Sharma', 'Verma', 'Kapoor', 'Malhotra', 'Mehta', 'Singh', 'Nair', 'Gupta',
  'Khanna', 'Bhatia', 'Joshi', 'Chopra', 'Arora', 'Sethi', 'Bansal', 'Garg',
  'Iyer', 'Rao', 'Kulkarni', 'Patel', 'Deshmukh', 'Jain', 'Agarwal', 'Tiwari',
  'Mishra', 'Dubey', 'Pandey', 'Srivastava', 'Saxena', 'Bhardwaj', 'Tandon', 'Gill',
  'Sandhu', 'Dhillon', 'Sodhi', 'Chawla', 'Kaul', 'Suri', 'Grover', 'Lamba',
];

const CITY_ZONES: { zone: string; areas: string[] }[] = [
  { zone: 'South Delhi', areas: ['Greater Kailash', 'Defence Colony', 'Saket', 'Hauz Khas', 'Vasant Kunj'] },
  { zone: 'Gurugram', areas: ['DLF Phase 4', 'Cyber City', 'Sector 56', 'Sushant Lok', 'Golf Course Road'] },
  { zone: 'Noida', areas: ['Sector 18', 'Sector 62', 'Sector 76', 'Sector 137', 'Indirapuram Border'] },
  { zone: 'Central Delhi', areas: ['Connaught Place', 'Karol Bagh', 'Rajinder Nagar', 'Patel Nagar', 'Lajpat Nagar'] },
  { zone: 'West Delhi', areas: ['Punjabi Bagh', 'Janakpuri', 'Rajouri Garden', 'Dwarka Sector 12', 'Paschim Vihar'] },
  { zone: 'Ghaziabad', areas: ['Indirapuram', 'Vaishali', 'Raj Nagar Extension', 'Kaushambi', 'Vasundhara'] },
];

const HOMETOWNS = [
  'New Delhi', 'Jaipur', 'Lucknow', 'Chandigarh', 'Dehradun', 'Agra',
  'Amritsar', 'Indore', 'Bhopal', 'Varanasi', 'Kanpur', 'Meerut',
  'Noida', 'Gurugram', 'Faridabad', 'Shimla', 'Ludhiana', 'Patna',
];

const AVATAR_ACCENTS = [
  'bg-[#0E2440]',
  'bg-[#0E76BD]',
  'bg-[#0D8A7E]',
  'bg-[#E06D22]',
  'bg-[#4338CA]',
  'bg-[#6D28D9]',
];

const REVIEWER_NAMES = [
  'Anjali Mehta', 'Rohit Verma', 'Sanya Kapoor', 'Vikash Garg', 'Neha Sethi',
  'Karan Arora', 'Pooja Bhatia', 'Deepak Nair', 'Ritu Khanna', 'Siddharth Rao',
];

const QUALIFICATIONS_BY_GROUP: Record<string, string[]> = {
  'Events & Celebrations': ['Diploma in Event Management', 'B.A. Journalism & Mass Comm', 'Certified Production Lead', 'Culinary & Hospitality Diploma'],
  'Fashion & Personal Services': ['NIFT Design Certificate', 'Certified Image Consultant', 'CIDESCO Beauty Diploma', 'Executive Admin Certification'],
  'Education & Guidance': ['M.Sc. & B.Ed. Qualified', 'Certified Career Counsellor', 'IELTS & Admissions Advisor', 'Corporate L&D Trainer'],
  'Legal & Financial Services': ['LL.B. (Delhi Bar Council)', 'Chartered Accountant (ICAI)', 'NISM Certified Market Pro', 'IRDAI Licensed Advisor'],
  'Real Estate & Design': ['B.Arch (COA Registered)', 'Interior Design Diploma', 'RERA Registered Advisor', 'Spatial Planning Specialist'],
  'Fitness & Wellness': ['ACE Certified Personal Trainer', 'M.Sc. Clinical Nutrition', 'RYT-500 Yoga Alliance', 'Certified Mindfulness Coach'],
  'Digital & Creative Services': ['B.Des Graphic & UI Design', 'B.Tech Computer Science', 'Google Ads & SEO Certified', 'Film & Motion Edit Diploma'],
  'Home & Maintenance': ['ITI Certified Technician', 'Safety-Trained Field Specialist', 'HV/AC Service Certification', 'Eco-Cleaning Operations Cert'],
  'Pet & Other Services': ['Certified Canine Handler', 'Pet First-Aid & Grooming Cert', 'Logistics Operations Lead', 'CompTIA A+ IT Technician'],
};

const WORK_STYLES = [
  'Punctual, transparent scope discussion, and clean handover on every visit.',
  'Structured pre-booking checklist with clear updates over phone or WhatsApp.',
  'Calm, detail-oriented approach tailored around family and office schedules.',
  'Shares upfront estimates before starting any extra work or material purchase.',
];

const STRENGTHS = [
  'Fast turnaround across South Delhi, Gurugram, and Noida.',
  'Strong repeat-client base for courteous communication.',
  'Carries sanitized, ready-to-use professional toolkit.',
  'Known for calm problem solving under tight timelines.',
];

const INTERESTS = [
  'Community workshops, cycling, and filter coffee',
  'Reading, weekend travel, and photography',
  'Music, cricket, and neighborhood volunteering',
  'Cooking, trekking, and sustainable living',
];

const LANGUAGES_POOL = [
  ['English', 'Hindi'],
  ['English', 'Hindi', 'Punjabi'],
  ['Hindi', 'English'],
  ['English', 'Hindi', 'Marwari'],
];

function buildSchedule(variant: number): DayAvailability[] {
  const days = ['Today', 'Tomorrow', 'Weekend'];
  const slotTimes = [
    '08:00 AM – 10:00 AM',
    '10:30 AM – 12:30 PM',
    '02:00 PM – 04:00 PM',
    '05:00 PM – 07:00 PM',
  ];
  const blockedSlotIdx = variant % slotTimes.length;
  return days.map((day) => ({
    day,
    slots: slotTimes.map((time, sIdx) => ({
      time,
      available: sIdx !== blockedSlotIdx,
    })),
  }));
}

function buildProId(serviceSlug: string, name: string): string {
  const nameSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return `pro-${serviceSlug}-${nameSlug}`;
}

function buildProForService(svc: ServiceCategory, svcIndex: number, variant: 0 | 1): Professional {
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
  const experienceYears = variant === 0 ? 5 + (svcIndex % 8) : 3 + ((svcIndex * 2) % 7);
  const rating = Number((variant === 0 ? 4.8 + ((svcIndex % 2) * 0.1) : 4.7 + ((svcIndex % 3) * 0.1)).toFixed(1));
  const reviewCount = 28 + ((globalIdx * 11) % 140);
  const distanceKm = Number((svc.minDistanceKm + variant * 1.4 + ((svcIndex % 4) * 0.3)).toFixed(1));
  const age = 26 + ((globalIdx * 3) % 22);
  const quals = QUALIFICATIONS_BY_GROUP[svc.group] ?? ['Certified Specialist'];
  const hometown = HOMETOWNS[(globalIdx * 2 + variant) % HOMETOWNS.length];
  const qualification = `${quals[variant % quals.length]} (${2011 + (globalIdx % 12)})`;
  const certification = `${svc.shortName} Practice & Client Care Standard`;
  const workStyle = WORK_STYLES[(globalIdx + svcIndex) % WORK_STYLES.length];
  const notableStrength = `${STRENGTHS[globalIdx % STRENGTHS.length]} (${svc.shortName} specialist #${globalIdx + 1})`;
  const interests = INTERESTS[(globalIdx + variant) % INTERESTS.length];
  const reviewer = REVIEWER_NAMES[globalIdx % REVIEWER_NAMES.length];
  const reviewer2 = REVIEWER_NAMES[(globalIdx + 3) % REVIEWER_NAMES.length];

  const reviews: DemoReview[] = [
    {
      id: `rev-${globalIdx + 1}-a`,
      proId: id,
      authorName: reviewer,
      area: zoneEntry.areas[0],
      dateLabel: '2026-10-18',
      rating: 5,
      punctuality: 5,
      quality: 5,
      value: 5,
      comment: `Smooth ${svc.name.toLowerCase()} experience from start to finish. Clear rates and punctual arrival in ${zoneEntry.areas[0]}.`,
      serviceUsed: svc.options[0] ?? svc.shortName,
      isDemo: true,
    },
    {
      id: `rev-${globalIdx + 1}-b`,
      proId: id,
      authorName: reviewer2,
      area: zoneEntry.areas[1],
      dateLabel: '2026-09-29',
      rating: variant === 0 ? 5 : 4,
      punctuality: 5,
      quality: variant === 0 ? 5 : 4,
      value: 5,
      comment: `Very courteous and well prepared for ${svc.options[1] ?? svc.shortName}. Would happily book again on Kaamify.`,
      serviceUsed: svc.options[1] ?? svc.shortName,
      isDemo: true,
    },
  ];

  const availabilityLabel =
    svc.defaultAvailability === 'today'
      ? 'Available Today'
      : svc.defaultAvailability === 'weekends'
      ? 'Weekends & Evenings'
      : 'Flexible Scheduling';

  return {
    id,
    name,
    initials,
    avatarAccent: AVATAR_ACCENTS[globalIdx % AVATAR_ACCENTS.length],
    photo: VERIFIED_PORTRAITS[globalIdx % VERIFIED_PORTRAITS.length],
    photoAlt: `${name} — ${svc.name} specialist in ${zoneEntry.zone}`,
    serviceSlug: svc.slug,
    serviceName: svc.name,
    headline: `${svc.shortName} Specialist · ${experienceYears} yrs experience across ${zoneEntry.zone}`,
    about: `${name} delivers dependable ${svc.name.toLowerCase()} support across ${zoneEntry.areas.slice(0, 3).join(', ')} with clear scope discussions, upfront rates, and reliable follow-through.`,
    biodata: {
      hometown,
      qualification,
      certification,
      workStyle,
      notableStrength,
      interests,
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
      amount: tier.amount === null ? null : tier.amount + (tier.amount > 0 ? priceDelta : 0),
    })),
    skills: svc.options.slice(0, 4),
    languages: LANGUAGES_POOL[globalIdx % LANGUAGES_POOL.length],
    reviews,
    chefProfile: svc.slug === 'chef' ? CHEF_PROFILES_BY_ID[id] : undefined,
    verificationStatus: 'Verified',
    featured: variant === 0 && svc.popular,
    isDemo: true,
  };
}

export const PROFESSIONALS: Professional[] = SERVICES.flatMap((svc, idx) => [
  buildProForService(svc, idx, 0),
  buildProForService(svc, idx, 1),
]);

function firstProIdForSlug(slug: string): string | undefined {
  return PROFESSIONALS.find((p) => p.serviceSlug === slug)?.id;
}

const featuredPortfolioEntries: Array<{
  slug: string;
  items: { title: string; locality: string; scope: string; outcome: string }[];
}> = [
  {
    slug: 'event-organizer',
    items: [
      {
        title: '40th Anniversary Terrace Celebration',
        locality: 'Panchsheel Park, South Delhi',
        scope: '35-guest floral lighting setup, acoustic playlist & catering sync',
        outcome: 'Delivered cleanly on schedule and 12% under initial vendor estimate.',
      },
    ],
  },
  {
    slug: 'wedding-planner',
    items: [
      {
        title: '2-Day Farmhouse Wedding Production',
        locality: 'Chhatarpur, New Delhi',
        scope: 'Mehendi, sangeet stage, hospitality desk & 220-guest flow',
        outcome: 'Zero vendor delays across all four ceremonies.',
      },
    ],
  },
  {
    slug: 'electrician',
    items: [
      {
        title: 'Full 3BHK Distribution Board Upgrade',
        locality: 'Sector 56, Gurugram',
        scope: 'MCB load balancing, inverter wiring & LED fixture installation',
        outcome: 'Eliminated tripping circuits and handed over labeled breakers.',
      },
    ],
  },
  {
    slug: 'website-developer',
    items: [
      {
        title: 'Mobile-First Clinic Booking Website',
        locality: 'Sector 62, Noida',
        scope: '5-page responsive site with appointment form & local SEO schema',
        outcome: 'Launched in 10 days with fast page load under 1.5s.',
      },
    ],
  },
  {
    slug: 'tech-support-professional',
    items: [
      {
        title: 'Duplex 3-Node Mesh Wi-Fi & Printer Setup',
        locality: 'Saket, New Delhi',
        scope: 'Eliminated dead zones across 2 floors + shared wireless scanning',
        outcome: 'Full 300 Mbps coverage across home office and terrace.',
      },
    ],
  },
];

export const PORTFOLIO_BY_PRO: Record<
  string,
  { title: string; locality: string; scope: string; outcome: string }[]
> = {};

for (const entry of featuredPortfolioEntries) {
  const proId = firstProIdForSlug(entry.slug);
  if (proId) {
    PORTFOLIO_BY_PRO[proId] = entry.items;
  }
}
