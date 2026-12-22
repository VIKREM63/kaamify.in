export interface PinCodeLocalityInfo {
  pinCode: string;
  city: string;
  zone: string;
  localities: string[];
  lat: number;
  lng: number;
}

export const DELHI_NCR_PIN_DIRECTORY: Record<string, PinCodeLocalityInfo> = {
  '110001': {
    pinCode: '110001',
    city: 'New Delhi',
    zone: 'Central Delhi',
    localities: ['Connaught Place', 'Janpath', 'Mandi House'],
    lat: 28.6315,
    lng: 77.2167,
  },
  '110003': {
    pinCode: '110003',
    city: 'New Delhi',
    zone: 'Central Delhi',
    localities: ['Jor Bagh', 'Lodhi Colony', 'Golf Links'],
    lat: 28.5877,
    lng: 77.2194,
  },
  '110008': {
    pinCode: '110008',
    city: 'New Delhi',
    zone: 'Central Delhi',
    localities: ['Patel Nagar', 'Rajendra Nagar'],
    lat: 28.6471,
    lng: 77.1726,
  },
  '110016': {
    pinCode: '110016',
    city: 'New Delhi',
    zone: 'South Delhi',
    localities: ['Hauz Khas', 'Green Park', 'SDA'],
    lat: 28.5494,
    lng: 77.2001,
  },
  '110017': {
    pinCode: '110017',
    city: 'New Delhi',
    zone: 'South Delhi',
    localities: ['Saket', 'Malviya Nagar', 'Panchsheel Park'],
    lat: 28.5245,
    lng: 77.2066,
  },
  '110019': {
    pinCode: '110019',
    city: 'New Delhi',
    zone: 'South Delhi',
    localities: ['Kalkaji', 'CR Park', 'Nehru Place'],
    lat: 28.5407,
    lng: 77.2557,
  },
  '110021': {
    pinCode: '110021',
    city: 'New Delhi',
    zone: 'Central Delhi',
    localities: ['Chanakyapuri', 'Moti Bagh', 'Satya Niketan'],
    lat: 28.5912,
    lng: 77.1856,
  },
  '110024': {
    pinCode: '110024',
    city: 'New Delhi',
    zone: 'South Delhi',
    localities: ['Defence Colony', 'Lajpat Nagar', 'Amar Colony'],
    lat: 28.5733,
    lng: 77.2329,
  },
  '110048': {
    pinCode: '110048',
    city: 'New Delhi',
    zone: 'South Delhi',
    localities: ['Greater Kailash I', 'Greater Kailash II', 'Kailash Colony'],
    lat: 28.5482,
    lng: 77.2377,
  },
  '110049': {
    pinCode: '110049',
    city: 'New Delhi',
    zone: 'South Delhi',
    localities: ['South Extension', 'Andrews Ganj', 'Gulmohar Park'],
    lat: 28.5672,
    lng: 77.2218,
  },
  '110057': {
    pinCode: '110057',
    city: 'New Delhi',
    zone: 'South Delhi',
    localities: ['Vasant Vihar', 'Munirka'],
    lat: 28.5603,
    lng: 77.1617,
  },
  '110065': {
    pinCode: '110065',
    city: 'New Delhi',
    zone: 'South Delhi',
    localities: ['East of Kailash', 'New Friends Colony', 'Maharani Bagh'],
    lat: 28.5612,
    lng: 77.2572,
  },
  '110070': {
    pinCode: '110070',
    city: 'New Delhi',
    zone: 'South Delhi',
    localities: ['Vasant Kunj', 'Masoodpur'],
    lat: 28.5293,
    lng: 77.1526,
  },
  '110075': {
    pinCode: '110075',
    city: 'New Delhi',
    zone: 'Dwarka',
    localities: ['Dwarka Sector 10', 'Dwarka Sector 12', 'Dwarka Sector 6'],
    lat: 28.5823,
    lng: 77.0500,
  },
  '110077': {
    pinCode: '110077',
    city: 'New Delhi',
    zone: 'Dwarka',
    localities: ['Dwarka Sector 14', 'Dwarka Sector 19', 'Dwarka Sector 21'],
    lat: 28.5735,
    lng: 77.0282,
  },
  '110091': {
    pinCode: '110091',
    city: 'New Delhi',
    zone: 'East Delhi',
    localities: ['Mayur Vihar Phase 1', 'Patparganj'],
    lat: 28.6095,
    lng: 77.2952,
  },
  '122001': {
    pinCode: '122001',
    city: 'Gurugram',
    zone: 'Gurugram',
    localities: ['Sector 14', 'Sector 15', 'Civil Lines Gurugram'],
    lat: 28.4694,
    lng: 77.0398,
  },
  '122002': {
    pinCode: '122002',
    city: 'Gurugram',
    zone: 'Gurugram',
    localities: ['DLF Phase 4', 'DLF Phase 1', 'Cyber City', 'Golf Course Road'],
    lat: 28.4697,
    lng: 77.0888,
  },
  '122003': {
    pinCode: '122003',
    city: 'Gurugram',
    zone: 'Gurugram',
    localities: ['DLF Phase 3', 'Udyog Vihar'],
    lat: 28.4946,
    lng: 77.0942,
  },
  '122009': {
    pinCode: '122009',
    city: 'Gurugram',
    zone: 'Gurugram',
    localities: ['Sushant Lok Phase 1', 'DLF Phase 2', 'MG Road'],
    lat: 28.4773,
    lng: 77.0793,
  },
  '122018': {
    pinCode: '122018',
    city: 'Gurugram',
    zone: 'Gurugram',
    localities: ['Sohna Road', 'Sector 49', 'Sector 50'],
    lat: 28.4119,
    lng: 77.0522,
  },
  '201301': {
    pinCode: '201301',
    city: 'Noida',
    zone: 'Noida',
    localities: ['Noida Sector 15', 'Noida Sector 18', 'Noida Sector 44', 'Noida Sector 50'],
    lat: 28.5708,
    lng: 77.3261,
  },
  '201303': {
    pinCode: '201303',
    city: 'Noida',
    zone: 'Noida',
    localities: ['Noida Sector 44', 'Noida Sector 45', 'Botanical Garden'],
    lat: 28.5562,
    lng: 77.3455,
  },
  '201304': {
    pinCode: '201304',
    city: 'Noida',
    zone: 'Noida',
    localities: ['Noida Sector 93', 'Noida Express Highway'],
    lat: 28.5162,
    lng: 77.3812,
  },
  '201307': {
    pinCode: '201307',
    city: 'Noida',
    zone: 'Noida',
    localities: ['Noida Sector 62', 'Indirapuram Border'],
    lat: 28.6279,
    lng: 77.3649,
  },
  '201306': {
    pinCode: '201306',
    city: 'Greater Noida',
    zone: 'Greater Noida',
    localities: ['Knowledge Park', 'Pari Chowk', 'Alpha Sectors'],
    lat: 28.4744,
    lng: 77.5040,
  },
  '201014': {
    pinCode: '201014',
    city: 'Ghaziabad',
    zone: 'Ghaziabad',
    localities: ['Indirapuram', 'Vaishali'],
    lat: 28.6415,
    lng: 77.3714,
  },
  '121001': {
    pinCode: '121001',
    city: 'Faridabad',
    zone: 'Faridabad',
    localities: ['NIT Faridabad', 'Sector 15 Faridabad'],
    lat: 28.4089,
    lng: 77.3178,
  },
};

const ZONE_COORDS: Record<string, { lat: number; lng: number }> = {
  'South Delhi': { lat: 28.5494, lng: 77.2218 },
  'Central Delhi': { lat: 28.6245, lng: 77.2072 },
  Gurugram: { lat: 28.4697, lng: 77.0793 },
  Noida: { lat: 28.5708, lng: 77.3361 },
  Dwarka: { lat: 28.5823, lng: 77.05 },
  'East Delhi': { lat: 28.6095, lng: 77.2952 },
  'Greater Noida': { lat: 28.4744, lng: 77.504 },
  Ghaziabad: { lat: 28.6415, lng: 77.3714 },
  Faridabad: { lat: 28.4089, lng: 77.3178 },
};

export function lookupDelhiNcrPinCode(pin: string): PinCodeLocalityInfo | null {
  const clean = pin.trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) return null;
  if (DELHI_NCR_PIN_DIRECTORY[clean]) {
    return DELHI_NCR_PIN_DIRECTORY[clean];
  }
  if (clean.startsWith('110')) {
    return {
      pinCode: clean,
      city: 'New Delhi',
      zone: 'South Delhi',
      localities: ['Delhi Municipal Zone'],
      lat: 28.59,
      lng: 77.21,
    };
  }
  if (clean.startsWith('122')) {
    return {
      pinCode: clean,
      city: 'Gurugram',
      zone: 'Gurugram',
      localities: ['Gurugram NCR Zone'],
      lat: 28.46,
      lng: 77.06,
    };
  }
  if (clean.startsWith('2013')) {
    return {
      pinCode: clean,
      city: 'Noida',
      zone: 'Noida',
      localities: ['Noida NCR Zone'],
      lat: 28.57,
      lng: 77.34,
    };
  }
  if (clean.startsWith('2010')) {
    return {
      pinCode: clean,
      city: 'Ghaziabad',
      zone: 'Ghaziabad',
      localities: ['Ghaziabad NCR Zone'],
      lat: 28.64,
      lng: 77.37,
    };
  }
  if (clean.startsWith('121')) {
    return {
      pinCode: clean,
      city: 'Faridabad',
      zone: 'Faridabad',
      localities: ['Faridabad NCR Zone'],
      lat: 28.41,
      lng: 77.32,
    };
  }
  return null;
}

export function estimateZoneDistanceKm(
  pinOrZone: PinCodeLocalityInfo | null,
  proCityZone: string
): number | null {
  if (!pinOrZone) return null;
  const target = ZONE_COORDS[proCityZone];
  if (!target) return null;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(target.lat - pinOrZone.lat);
  const dLng = toRad(target.lng - pinOrZone.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(pinOrZone.lat)) *
      Math.cos(toRad(target.lat)) *
      Math.sin(dLng / 2) ** 2;
  const km = 2 * 6371 * Math.asin(Math.sqrt(a));
  return Math.max(1.2, Math.round(km * 10) / 10);
}

export function buildSlotLockKey(
  proId: string,
  date: string,
  slot: string
): string {
  const safeSlot = slot.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  return `lock_${proId}_${date}_${safeSlot}`.slice(0, 120);
}
