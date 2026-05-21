const LOCATION_DETAILS = {
  joburg_home: {
    id: 'joburg_home',
    nickname: 'Home',
    label: 'Sandton, Johannesburg',
    metro: 'City of Johannesburg',
    province: 'Gauteng',
    electricity: {
      stage: 'Stage 4',
      status: 'Off until 11:30',
      eta: '11:30',
      badge: 'critical',
      reason: 'Load-shedding plus feeder balancing on Sandton North substation.',
    },
    water: {
      status: 'Off',
      reason: 'Planned valve isolation affecting Grayston and Benmore supply zone.',
      eta: '13:00',
      badge: 'critical',
    },
    weekView: [
      { day: 'Fri', date: '24 Apr', outages: [{ utility: 'electricity', start: '09:00', end: '11:30', severity: 'critical' }, { utility: 'water', start: '09:30', end: '13:00', severity: 'planned' }] },
      { day: 'Sat', date: '25 Apr', outages: [{ utility: 'electricity', start: '18:00', end: '20:30', severity: 'planned' }] },
      { day: 'Sun', date: '26 Apr', outages: [{ utility: 'water', start: '08:00', end: '10:00', severity: 'planned' }] },
      { day: 'Mon', date: '27 Apr', outages: [{ utility: 'electricity', start: '12:00', end: '14:30', severity: 'planned' }] },
      { day: 'Tue', date: '28 Apr', outages: [] },
      { day: 'Wed', date: '29 Apr', outages: [{ utility: 'water', start: '14:00', end: '17:00', severity: 'planned' }] },
      { day: 'Thu', date: '30 Apr', outages: [{ utility: 'electricity', start: '20:00', end: '22:00', severity: 'planned' }] },
    ],
    nearbyWater: [
      { id: 'w1', type: 'JoJo Tank', name: 'Grayston Relief Tank', distance: '800 m', hours: '06:00 - 20:00', status: 'confirmed', top: '28%', left: '48%' },
      { id: 'w2', type: 'Borehole', name: 'Mushroom Park Borehole', distance: '1.4 km', hours: 'Always open', status: 'likely', top: '58%', left: '32%' },
      { id: 'w3', type: 'Filling Station', name: 'Sandton Civic Filling Point', distance: '2.1 km', hours: '07:00 - 19:00', status: 'unknown', top: '63%', left: '66%' },
    ],
    nearbyPower: [
      { id: 'p1', type: 'Petrol Station', name: 'Engen Grayston', distance: '800 m', hours: '24 hours', status: 'confirmed', top: '24%', left: '54%' },
      { id: 'p2', type: 'Mall', name: 'Sandton City', distance: '1.2 km', hours: '09:00 - 21:00', status: 'generator', top: '47%', left: '64%' },
      { id: 'p3', type: 'Coworking', name: 'Workshop17 Sandton', distance: '1.7 km', hours: '06:00 - 22:00', status: 'off', top: '60%', left: '35%' },
    ],
    infrastructure: {
      outageZones: ['Benmore corridor', 'Sandton Central feed', 'Grayston line'],
      pipelines: ['JW bulk pipeline A3', 'Pressure zone valve V-17'],
      substations: ['Sandton North', 'Katherine Street'],
    },
    stats: {
      totalHoursLost: 182,
      metroAverageHours: 149,
      worstMonths: ['January', 'March', 'August'],
      weeklyTrend: [12, 9, 15, 7, 13, 8, 10],
      waterHours: 74,
      powerHours: 108,
    },
    insights: [
      { id: 'i1', title: 'Water after power-loss pattern', body: 'This area usually loses water about 2 hours after electricity goes off.', confidence: 'High' },
      { id: 'i2', title: 'Weekend restoration bias', body: 'Saturday evening outages restore faster than weekday outages in this corridor.', confidence: 'Medium' },
    ],
    shareCard: '💧 Water outage in Sandton since 09:30\n⚡ Electricity Stage 4 until 11:30\n📍 Nearest water: Grayston Relief Tank – 800m',
  },
  tshwane_work: {
    id: 'tshwane_work',
    nickname: 'Work',
    label: 'Pretoria Central, Tshwane',
    metro: 'City of Tshwane',
    province: 'Gauteng',
    electricity: {
      stage: 'Stage 2',
      status: 'On now',
      eta: 'Stable',
      badge: 'watch',
      reason: 'Rotational risk during evening peak but no current outage block.',
    },
    water: {
      status: 'On',
      reason: 'Normal pressure with one minor maintenance window later tonight.',
      eta: '22:00 review',
      badge: 'stable',
    },
    weekView: [
      { day: 'Fri', date: '24 Apr', outages: [] },
      { day: 'Sat', date: '25 Apr', outages: [{ utility: 'electricity', start: '19:00', end: '21:00', severity: 'planned' }] },
      { day: 'Sun', date: '26 Apr', outages: [] },
      { day: 'Mon', date: '27 Apr', outages: [{ utility: 'water', start: '22:00', end: '23:30', severity: 'planned' }] },
      { day: 'Tue', date: '28 Apr', outages: [] },
      { day: 'Wed', date: '29 Apr', outages: [{ utility: 'electricity', start: '17:00', end: '19:30', severity: 'planned' }] },
      { day: 'Thu', date: '30 Apr', outages: [] },
    ],
    nearbyWater: [
      { id: 'w4', type: 'Spring', name: 'Fountains Spring Point', distance: '1.9 km', hours: '06:00 - 18:00', status: 'likely', top: '35%', left: '44%' },
      { id: 'w5', type: 'JoJo Tank', name: 'CBD Relief Tank', distance: '2.4 km', hours: '07:00 - 20:00', status: 'confirmed', top: '52%', left: '61%' },
    ],
    nearbyPower: [
      { id: 'p4', type: 'Cafe', name: 'Church Square Cafe', distance: '700 m', hours: '07:00 - 19:00', status: 'confirmed', top: '30%', left: '56%' },
      { id: 'p5', type: 'Mall', name: 'Loftus Retail Hub', distance: '2.2 km', hours: '09:00 - 20:00', status: 'generator', top: '62%', left: '38%' },
    ],
    infrastructure: {
      outageZones: ['CBD core', 'Arcadia feeder'],
      pipelines: ['Tshwane trunk line T2'],
      substations: ['Pretoria Central', 'Arcadia East'],
    },
    stats: {
      totalHoursLost: 121,
      metroAverageHours: 149,
      worstMonths: ['February', 'July', 'October'],
      weeklyTrend: [7, 8, 9, 5, 11, 6, 8],
      waterHours: 39,
      powerHours: 82,
    },
    insights: [
      { id: 'i3', title: 'Lower-than-metro average', body: 'Pretoria Central is trending below metro average outage hours over the last 12 months.', confidence: 'High' },
      { id: 'i4', title: 'Late-night maintenance concentration', body: 'Most water interruptions in this area begin after 21:00 and resolve before midnight.', confidence: 'Medium' },
    ],
    shareCard: '💧 Water ON in Pretoria Central\n⚡ Electricity Stage 2 risk later tonight\n📍 Backup power nearby: Church Square Cafe – 700m',
  },
  family_cpt: {
    id: 'family_cpt',
    nickname: 'Family',
    label: 'Cape Town CBD',
    metro: 'City of Cape Town',
    province: 'Western Cape',
    electricity: {
      stage: 'Stage 3',
      status: 'Off until 14:00',
      eta: '14:00',
      badge: 'critical',
      reason: 'Regional block rotation with generator support at key commercial nodes.',
    },
    water: {
      status: 'On',
      reason: 'Water stable. Pressure holding across CBD distribution zone.',
      eta: 'Stable',
      badge: 'stable',
    },
    weekView: [
      { day: 'Fri', date: '24 Apr', outages: [{ utility: 'electricity', start: '12:00', end: '14:00', severity: 'critical' }] },
      { day: 'Sat', date: '25 Apr', outages: [] },
      { day: 'Sun', date: '26 Apr', outages: [{ utility: 'water', start: '05:00', end: '07:00', severity: 'planned' }] },
      { day: 'Mon', date: '27 Apr', outages: [{ utility: 'electricity', start: '16:00', end: '18:00', severity: 'planned' }] },
      { day: 'Tue', date: '28 Apr', outages: [] },
      { day: 'Wed', date: '29 Apr', outages: [] },
      { day: 'Thu', date: '30 Apr', outages: [{ utility: 'electricity', start: '20:00', end: '22:30', severity: 'planned' }] },
    ],
    nearbyWater: [
      { id: 'w6', type: 'Filling Station', name: 'Civic Centre Water Point', distance: '1.1 km', hours: '06:00 - 19:00', status: 'confirmed', top: '26%', left: '51%' },
      { id: 'w7', type: 'Spring', name: 'Company Gardens Source', distance: '1.8 km', hours: '06:00 - 18:00', status: 'unknown', top: '55%', left: '34%' },
    ],
    nearbyPower: [
      { id: 'p6', type: 'Cafe', name: 'Long Street Work Cafe', distance: '600 m', hours: '07:00 - 22:00', status: 'confirmed', top: '38%', left: '58%' },
      { id: 'p7', type: 'Coworking', name: 'Foreshore Hub', distance: '1.3 km', hours: '06:00 - 21:00', status: 'generator', top: '62%', left: '47%' },
    ],
    infrastructure: {
      outageZones: ['Foreshore block', 'Long Street commercial spine'],
      pipelines: ['Cape Town CBD feeder C1'],
      substations: ['Foreshore', 'Gardens'],
    },
    stats: {
      totalHoursLost: 134,
      metroAverageHours: 126,
      worstMonths: ['May', 'August', 'November'],
      weeklyTrend: [10, 12, 8, 6, 9, 7, 11],
      waterHours: 31,
      powerHours: 103,
    },
    insights: [
      { id: 'i5', title: 'Commercial-zone generator resilience', body: 'Confirmed-power venues cluster tightly around Long Street and Foreshore during outages.', confidence: 'High' },
    ],
    shareCard: '💧 Water ON in Cape Town CBD\n⚡ Electricity Stage 3 until 14:00\n📍 Nearest power: Long Street Work Cafe – 600m',
  },
  durban_backup: {
    id: 'durban_backup',
    nickname: 'Backup',
    label: 'Durban North',
    metro: 'eThekwini Metro',
    province: 'KwaZulu-Natal',
    electricity: {
      stage: 'Stage 2',
      status: 'On now',
      eta: 'Stable',
      badge: 'stable',
      reason: 'No active load-shedding block at the moment.',
    },
    water: {
      status: 'Low pressure',
      reason: 'Reservoir refill lag after overnight maintenance.',
      eta: '16:30',
      badge: 'watch',
    },
    weekView: [
      { day: 'Fri', date: '24 Apr', outages: [{ utility: 'water', start: '12:00', end: '16:30', severity: 'critical' }] },
      { day: 'Sat', date: '25 Apr', outages: [] },
      { day: 'Sun', date: '26 Apr', outages: [] },
      { day: 'Mon', date: '27 Apr', outages: [{ utility: 'electricity', start: '18:00', end: '20:00', severity: 'planned' }] },
      { day: 'Tue', date: '28 Apr', outages: [] },
      { day: 'Wed', date: '29 Apr', outages: [{ utility: 'water', start: '07:00', end: '09:00', severity: 'planned' }] },
      { day: 'Thu', date: '30 Apr', outages: [] },
    ],
    nearbyWater: [
      { id: 'w8', type: 'JoJo Tank', name: 'Durban North Relief Tank', distance: '900 m', hours: '06:00 - 20:00', status: 'likely', top: '40%', left: '50%' },
    ],
    nearbyPower: [
      { id: 'p8', type: 'Petrol Station', name: 'uMhlanga Generator Hub', distance: '2.0 km', hours: '24 hours', status: 'confirmed', top: '58%', left: '62%' },
    ],
    infrastructure: {
      outageZones: ['Durban North ridge'],
      pipelines: ['Northern reservoir link'],
      substations: ['Broadway feeder'],
    },
    stats: {
      totalHoursLost: 147,
      metroAverageHours: 141,
      worstMonths: ['March', 'June', 'September'],
      weeklyTrend: [8, 11, 10, 9, 12, 7, 10],
      waterHours: 58,
      powerHours: 89,
    },
    insights: [
      { id: 'i6', title: 'Pressure-recovery pattern', body: 'Low-pressure incidents in Durban North usually recover within 4 to 5 hours once reservoir levels normalize.', confidence: 'Medium' },
    ],
    shareCard: '💧 Low pressure in Durban North until 16:30\n⚡ Electricity ON now\n📍 Nearest water: Durban North Relief Tank – 900m',
  },
};

const NATIONAL_NOTICES = [
  { id: 'n1', area: 'Johannesburg Metro', utility: 'Water', start: '24 Apr 2026, 09:30', duration: '3.5 hours', overrun: 'Medium', summary: 'Planned valve isolation in Sandton and Benmore supply zone.' },
  { id: 'n2', area: 'City of Tshwane', utility: 'Electricity', start: '24 Apr 2026, 18:00', duration: '2 hours', overrun: 'Low', summary: 'Scheduled feeder balancing across Arcadia and Hatfield.' },
  { id: 'n3', area: 'Ekurhuleni Metro', utility: 'Water', start: '25 Apr 2026, 08:00', duration: '4 hours', overrun: 'High', summary: 'Bulk pipeline tie-in affecting Kempton Park distribution.' },
  { id: 'n4', area: 'eThekwini Metro', utility: 'Water', start: '24 Apr 2026, 12:00', duration: '4.5 hours', overrun: 'Medium', summary: 'Reservoir refill constraints after maintenance in Durban North.' },
  { id: 'n5', area: 'City of Cape Town', utility: 'Electricity', start: '24 Apr 2026, 12:00', duration: '2 hours', overrun: 'Low', summary: 'Rotational block load-shedding in CBD and Foreshore.' },
  { id: 'n6', area: 'Nelson Mandela Bay Metro', utility: 'Water', start: '26 Apr 2026, 07:00', duration: '6 hours', overrun: 'High', summary: 'Pump station maintenance in Summerstrand and Humewood.' },
  { id: 'n7', area: 'Mangaung Metro', utility: 'Electricity', start: '27 Apr 2026, 17:00', duration: '2.5 hours', overrun: 'Medium', summary: 'Substation switching in Bloemfontein West.' },
  { id: 'n8', area: 'Buffalo City Metro', utility: 'Water', start: '28 Apr 2026, 10:00', duration: '5 hours', overrun: 'Medium', summary: 'Pressure management in East London central zone.' },
  { id: 'n9', area: 'Polokwane Municipality', utility: 'Electricity', start: '29 Apr 2026, 19:00', duration: '2 hours', overrun: 'Low', summary: 'Planned feeder work near CBD commercial district.' },
  { id: 'n10', area: 'Msunduzi Municipality', utility: 'Water', start: '30 Apr 2026, 09:00', duration: '3 hours', overrun: 'Medium', summary: 'Reservoir cleaning affecting Pietermaritzburg north supply.' },
];

const COMMUNITY_SEED = [
  { id: 'cr1', locationId: 'joburg_home', area: 'Sandton, Johannesburg', waterStatus: 'Off', electricityStatus: 'Stage 4', hasPhoto: true, verifiedVotes: 18, createdAt: '24 Apr 2026, 09:42' },
  { id: 'cr2', locationId: 'tshwane_work', area: 'Pretoria Central, Tshwane', waterStatus: 'On', electricityStatus: 'On', hasPhoto: false, verifiedVotes: 9, createdAt: '24 Apr 2026, 08:18' },
  { id: 'cr3', locationId: 'family_cpt', area: 'Cape Town CBD', waterStatus: 'On', electricityStatus: 'Stage 3', hasPhoto: true, verifiedVotes: 14, createdAt: '24 Apr 2026, 12:07' },
];

const FALLBACK_LOCATION = {
  id: 'custom_location',
  nickname: 'Saved',
  label: 'Saved Location',
  metro: 'South Africa',
  province: 'Unknown',
  electricity: {
    stage: 'Stage 2',
    status: 'Watch the next block',
    eta: 'TBC',
    badge: 'watch',
    reason: 'Monitoring area for possible load changes.',
  },
  water: {
    status: 'On',
    reason: 'No confirmed outage notice for this saved place yet.',
    eta: 'Stable',
    badge: 'stable',
  },
  weekView: [
    { day: 'Fri', date: '24 Apr', outages: [] },
    { day: 'Sat', date: '25 Apr', outages: [] },
    { day: 'Sun', date: '26 Apr', outages: [] },
    { day: 'Mon', date: '27 Apr', outages: [] },
    { day: 'Tue', date: '28 Apr', outages: [] },
    { day: 'Wed', date: '29 Apr', outages: [] },
    { day: 'Thu', date: '30 Apr', outages: [] },
  ],
  nearbyWater: [],
  nearbyPower: [],
  infrastructure: {
    outageZones: [],
    pipelines: [],
    substations: [],
  },
  stats: {
    totalHoursLost: 96,
    metroAverageHours: 120,
    worstMonths: ['March', 'July', 'November'],
    weeklyTrend: [6, 7, 5, 8, 9, 6, 7],
    waterHours: 33,
    powerHours: 63,
  },
  insights: [
    { id: 'i-fallback', title: 'Monitoring active', body: 'HydroAlert is collecting more outage evidence for this saved location.', confidence: 'Medium' },
  ],
  shareCard: 'HydroAlert update available for your saved location.',
};

export function getLocationDetails(id) {
  return LOCATION_DETAILS[id] || FALLBACK_LOCATION;
}

export function getLocationLibrary() {
  return Object.values(LOCATION_DETAILS);
}

export function getDefaultSavedLocations() {
  return ['joburg_home', 'tshwane_work', 'family_cpt'];
}

export function getNationalNotices() {
  return NATIONAL_NOTICES;
}

export function getCommunitySeedReports() {
  return COMMUNITY_SEED;
}

export function buildAdInventory() {
  return {
    banner: {
      title: 'Sponsored municipal readiness tools',
      body: 'Free access stays powered by local civic and utility ad partners.',
      cta: 'Learn more',
    },
    native: {
      title: 'Sponsored: Backup essentials near you',
      body: 'Compare refill points, battery packs, and emergency storage options from local partners.',
      tag: 'Sponsored',
    },
    interstitialMaps: {
      title: 'Sponsored map partner',
      body: 'You are opening a map view. This is the only place interstitial ads appear before a voluntary map session.',
      cta: 'Continue to maps',
    },
    interstitialAnalytics: {
      title: 'Sponsored analytics partner',
      body: 'You are opening detailed outage analytics. This supports HydroAlert while keeping every feature free.',
      cta: 'Continue to stats',
    },
  };
}
