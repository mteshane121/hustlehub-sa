import { getStructuredReports } from '../utils/featureStore';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const LOCATION_PROFILES = [
  {
    id: 'roodepoort',
    matches: ['sundowner', 'roodepoort', 'randburg', 'north riding', 'cosmo city'],
    label: 'Sundowner, Roodepoort, Gauteng',
    water: {
      health: 82,
      badge: 'ALERT',
      summary: 'Low pressure events detected on the main feeder line.',
      details: [
        'Pressure dropped below 38% in the last 20 minutes.',
        'Repair crews have isolated a leaking valve on the active route.',
        'Restoration is expected once valve replacement is complete.',
      ],
    },
    electricity: {
      health: 78,
      badge: 'ALERT',
      summary: 'Feeder instability caused by repeated trip events.',
      details: [
        'Two substations are on backup routing to protect critical zones.',
        'Load balancing remains active for pumps, clinics, and schools.',
        'Grid control is reviewing demand every 15 minutes.',
      ],
    },
  },
  {
    id: 'pretoria',
    matches: ['pretoria', 'tshwane', 'centurion', 'menlyn'],
    label: 'Pretoria Central, Gauteng',
    water: {
      health: 95,
      badge: 'STABLE',
      summary: 'Water network remains stable with minor maintenance activity.',
      details: [
        'All main pipelines are above target pressure.',
        'Two minor leak tickets are currently in verification.',
        'No emergency restrictions were logged in the last 24 hours.',
      ],
    },
    electricity: {
      health: 89,
      badge: 'WATCH',
      summary: 'Grid load is higher than normal during the evening peak.',
      details: [
        'One substation is operating above the normal evening average.',
        'Voltage readings remain inside safe tolerance.',
        'Preventive maintenance is planned for the next service window.',
      ],
    },
  },
];

const FALLBACK_PROFILE = {
  id: 'fallback',
  matches: [],
  label: 'Your Selected Area',
  water: {
    health: 90,
    badge: 'STABLE',
    summary: 'Water network is operating within the expected range.',
    details: [
      'No critical incidents are currently mapped for this area.',
      'HydroAlert continues to monitor pressure and flow telemetry.',
      'Nearby user reports are being synced every minute.',
    ],
  },
  electricity: {
    health: 86,
    badge: 'WATCH',
    summary: 'Electric grid is stable with moderate load balancing.',
    details: [
      'Smart meters report normal consumption patterns.',
      'No emergency dispatch is currently active.',
      'Scheduled preventive checks remain on track.',
    ],
  },
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getBadgeFromHealth(health) {
  if (health >= 90) {
    return 'STABLE';
  }

  if (health >= 82) {
    return 'WATCH';
  }

  return 'ALERT';
}

function hashLocation(label) {
  return String(label || '')
    .toLowerCase()
    .split('')
    .reduce((hash, char, index) => (hash + char.charCodeAt(0) * (index + 17)) % 10007, 613);
}

function parseLocationLabel(label) {
  const segments = String(label || '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  const locality = segments[0] || 'Selected Area';
  const district = segments[1] || locality;
  const region = segments[2] || 'South Africa';

  return {
    locality,
    district,
    region,
    segments,
  };
}

function matchesReportedArea(reportArea, locationLabel) {
  const reportText = normalizeText(reportArea);
  const locationText = normalizeText(locationLabel);
  const { locality, district } = parseLocationLabel(locationLabel);
  const localityText = normalizeText(locality);
  const districtText = normalizeText(district);

  if (!reportText || !locationText) {
    return false;
  }

  return [
    locationText,
    localityText,
    districtText,
  ].some((candidate) => candidate && (reportText.includes(candidate) || candidate.includes(reportText)));
}

function formatRelativeReportTime(report) {
  if (report.createdAtIso) {
    const diffMs = Date.now() - new Date(report.createdAtIso).getTime();
    const minutes = Math.max(1, Math.round(diffMs / 60000));

    if (minutes < 60) {
      return `${minutes} min ago`;
    }

    const hours = Math.round(minutes / 60);
    return `${hours} hr${hours === 1 ? '' : 's'} ago`;
  }

  return report.createdAt || 'Live now';
}

function buildStaticTiming(index, severity) {
  const timelines = [
    { startedAt: '08:10', duration: '1 hr 30 min' },
    { startedAt: '08:24', duration: '2 hrs' },
    { startsAt: '10:15', duration: '45 min' },
    { startsAt: '12:30', duration: '1 hr 15 min' },
  ];
  const selected = timelines[index % timelines.length];

  if (selected.startedAt) {
    return {
      timeLabel: `Started at ${selected.startedAt}`,
      durationLabel:
        severity === 'critical'
          ? `Expected duration ${selected.duration}`
          : `Monitoring window ${selected.duration}`,
    };
  }

  return {
    timeLabel: `Expected impact at ${selected.startsAt}`,
    durationLabel: `Estimated duration ${selected.duration}`,
  };
}

function describeElectricityReport(status) {
  const normalized = normalizeText(status);

  if (!normalized || normalized === 'on') {
    return null;
  }

  if (normalized === 'off') {
    return { status: 'Outage', severity: 'critical', healthCap: 62 };
  }

  if (normalized.startsWith('stage')) {
    const stageValue = Number.parseInt(normalized.replace('stage', '').trim(), 10);
    return {
      status: status,
      severity: Number.isFinite(stageValue) && stageValue >= 4 ? 'critical' : 'watch',
      healthCap: Number.isFinite(stageValue) && stageValue >= 4 ? 70 : 80,
    };
  }

  return { status, severity: 'watch', healthCap: 80 };
}

function describeWaterReport(status) {
  const normalized = normalizeText(status);

  if (!normalized || normalized === 'on') {
    return null;
  }

  if (normalized === 'off') {
    return { status: 'No Supply', severity: 'critical', healthCap: 64 };
  }

  if (normalized.includes('low')) {
    return { status: 'Low Pressure', severity: 'watch', healthCap: 81 };
  }

  return { status, severity: 'watch', healthCap: 82 };
}

function buildLiveCommunityEntries(locationLabel) {
  return getStructuredReports()
    .filter((report) => matchesReportedArea(report.area, locationLabel))
    .slice(0, 6)
    .flatMap((report) => {
      const place = parseLocationLabel(report.area).locality;
      const updates = [];
      const electricity = describeElectricityReport(report.electricityStatus);
      const water = describeWaterReport(report.waterStatus);

      if (electricity) {
        updates.push({
          service: 'Electricity',
          place,
          status: electricity.status,
          severity: electricity.severity,
          healthCap: electricity.healthCap,
          updated: formatRelativeReportTime(report),
          timeLabel: `Reported ${formatRelativeReportTime(report)}`,
          durationLabel: report.durationLabel || 'Duration pending confirmation',
          source: report.source || 'community',
        });
      }

      if (water) {
        updates.push({
          service: 'Water',
          place,
          status: water.status,
          severity: water.severity,
          healthCap: water.healthCap,
          updated: formatRelativeReportTime(report),
          timeLabel: `Reported ${formatRelativeReportTime(report)}`,
          durationLabel: report.durationLabel || 'Duration pending confirmation',
          source: report.source || 'community',
        });
      }

      return updates;
    });
}

function applyLiveCommunityOverlay(locationLabel, profile, affectedPlaces) {
  const liveEntries = buildLiveCommunityEntries(locationLabel);

  if (liveEntries.length === 0) {
    return { profile, affectedPlaces };
  }

  const locality = parseLocationLabel(locationLabel).locality;
  const electricityEntries = liveEntries.filter((entry) => entry.service === 'Electricity');
  const waterEntries = liveEntries.filter((entry) => entry.service === 'Water');
  const dedupedFallbackPlaces = affectedPlaces.filter(
    (item) =>
      !liveEntries.some(
        (liveEntry) => liveEntry.service === item.service && liveEntry.place === item.place,
      ),
  );

  const nextProfile = {
    ...profile,
    water: { ...profile.water },
    electricity: { ...profile.electricity },
  };

  if (electricityEntries.length > 0) {
    const mostRecentElectricity = electricityEntries[0];
    nextProfile.electricity.health = Math.min(
      profile.electricity.health,
      ...electricityEntries.map((entry) => entry.healthCap),
    );
    nextProfile.electricity.badge = electricityEntries.some((entry) => entry.severity === 'critical')
      ? 'ALERT'
      : 'WATCH';
    nextProfile.electricity.summary = `${locality}: ${electricityEntries.length} live community report${electricityEntries.length === 1 ? '' : 's'} indicate ${mostRecentElectricity.status.toLowerCase()} conditions.`;
    nextProfile.electricity.details = [
      `${electricityEntries.length} recent community electricity report${electricityEntries.length === 1 ? '' : 's'} matched this area.`,
      `Latest verified status: ${mostRecentElectricity.status} at ${mostRecentElectricity.place}.`,
      ...profile.electricity.details.slice(0, 1),
    ];
  }

  if (waterEntries.length > 0) {
    const mostRecentWater = waterEntries[0];
    nextProfile.water.health = Math.min(
      profile.water.health,
      ...waterEntries.map((entry) => entry.healthCap),
    );
    nextProfile.water.badge = waterEntries.some((entry) => entry.severity === 'critical')
      ? 'ALERT'
      : 'WATCH';
    nextProfile.water.summary = `${locality}: ${waterEntries.length} live community report${waterEntries.length === 1 ? '' : 's'} indicate ${mostRecentWater.status.toLowerCase()} conditions.`;
    nextProfile.water.details = [
      `${waterEntries.length} recent community water report${waterEntries.length === 1 ? '' : 's'} matched this area.`,
      `Latest verified status: ${mostRecentWater.status} at ${mostRecentWater.place}.`,
      ...profile.water.details.slice(0, 1),
    ];
  }

  return {
    profile: nextProfile,
    affectedPlaces: [
      ...liveEntries.map((entry) => ({
        place: entry.place,
        service: entry.service,
        status: entry.status,
        updated: entry.updated,
        timeLabel: entry.timeLabel,
        durationLabel: entry.durationLabel,
      })),
      ...dedupedFallbackPlaces,
    ].slice(0, 6),
  };
}

function buildOutageBars(seed, health, offset) {
  return DAYS.map((_, index) => {
    const wave = Math.sin((seed + offset + index * 11) / 6.5) * 12;
    const swing = ((seed + index * 19 + offset) % 18) - 9;
    return clamp(Math.round(health * 0.72 + wave + swing), 24, 96);
  });
}

function buildOutageChange(seed, health, offset) {
  const increase = (seed + offset + health) % 3 === 0;
  const magnitude = clamp(Math.round((100 - health) / 4) + ((seed + offset) % 4), 2, 14);

  return {
    label: `${increase ? '+' : '-'}${magnitude}% vs last week`,
    tone: increase ? 'positive' : 'negative',
  };
}

function adjustHealth(baseHealth, seed, offset, min, max) {
  const swing = ((seed + offset) % 15) - 7;
  return clamp(baseHealth + swing, min, max);
}

function buildMapPins(seed, affectedPlaces, focus) {
  const slotCount = Math.max(affectedPlaces.length, 4);

  return Array.from({ length: slotCount }, (_, index) => {
    const row = Math.floor(index / 2);
    const column = index % 2;
    const y = clamp(28 + row * 22 + ((seed + index * 13) % 8) - 4, 16, 84);
    const x = clamp(
      focus.x + (column === 0 ? -18 : 18) + (((seed + index * 17) % 10) - 5),
      14,
      86,
    );
    const relatedPlace = affectedPlaces[index % affectedPlaces.length];
    const type = relatedPlace.service.toLowerCase().includes('water') ? 'water' : 'electricity';

    return {
      id: `${type}-${index}-${seed}`,
      type,
      x,
      y,
      top: `${y}%`,
      left: `${x}%`,
      place: relatedPlace.place,
      service: relatedPlace.service,
      status: relatedPlace.status,
      updated: relatedPlace.updated,
    };
  });
}

function buildMapFocus(seed) {
  const y = clamp(40 + (seed % 18), 34, 68);
  const x = clamp(38 + ((seed * 3) % 18), 30, 64);

  return {
    x,
    y,
    top: `${y}%`,
    left: `${x}%`,
  };
}

function getWaterStatuses(health) {
  if (health <= 80) {
    return ['No Supply', 'Low Pressure', 'Repair in Progress', 'Intermittent'];
  }

  if (health <= 89) {
    return ['Reduced Pressure', 'Watchlist', 'Low Flow', 'Stabilising'];
  }

  return ['Stable', 'Stable', 'Scheduled Check', 'Stable'];
}

function getElectricityStatuses(health) {
  if (health <= 80) {
    return ['Outage', 'Voltage Drop', 'Intermittent', 'Load Balancing'];
  }

  if (health <= 89) {
    return ['Watchlist', 'Stable', 'Voltage Watch', 'Maintenance Window'];
  }

  return ['Stable', 'Stable', 'Stable', 'Routine Check'];
}

function buildAffectedPlaces(location, profile) {
  const { locality, district } = parseLocationLabel(location);
  const waterStatuses = getWaterStatuses(profile.water.health);
  const electricityStatuses = getElectricityStatuses(profile.electricity.health);
  const waterSeverity = profile.water.badge === 'ALERT' ? 'critical' : 'watch';
  const electricitySeverity = profile.electricity.badge === 'ALERT' ? 'critical' : 'watch';

  return [
    {
      place: `${locality} Central`,
      service: 'Water',
      status: waterStatuses[0],
      updated: '2 min ago',
      ...buildStaticTiming(0, waterSeverity),
    },
    {
      place: `${locality} North`,
      service: 'Electricity',
      status: electricityStatuses[0],
      updated: '4 min ago',
      ...buildStaticTiming(1, electricitySeverity),
    },
    {
      place: `${district} West`,
      service: 'Water',
      status: waterStatuses[1],
      updated: '7 min ago',
      ...buildStaticTiming(2, waterSeverity),
    },
    {
      place: `${locality} South`,
      service: 'Electricity',
      status: electricityStatuses[1],
      updated: '10 min ago',
      ...buildStaticTiming(3, electricitySeverity),
    },
  ];
}

function buildSchedule(location, profile, seed) {
  const { locality, district } = parseLocationLabel(location);

  return [
    {
      date: '28 APR',
      day: 'TUE',
      type: profile.water.badge === 'ALERT' ? 'URGENT' : 'PLANNED',
      title: `${locality} - Water Network Review`,
      window: '08:00 - 12:00',
      duration: '4 Hours',
      reference: `HZ-${2200 + (seed % 700)}`,
    },
    {
      date: '29 APR',
      day: 'WED',
      type: profile.electricity.badge === 'ALERT' ? 'ONGOING' : 'PLANNED',
      title: `${district} - Grid Balancing`,
      window: '13:00 - 17:00',
      duration: '4 Hours',
      reference: `HZ-${3100 + (seed % 800)}`,
    },
  ];
}

function buildAlerts(location, profile, seed) {
  const { locality } = parseLocationLabel(location);

  return [
    {
      id: `AL-${seed + 1000}`,
      category: 'Outage',
      severity: profile.water.badge === 'ALERT' ? 'high' : 'medium',
      title: `${locality}: Water service update`,
      body: `${locality} is being monitored for current pressure and outage conditions.`,
      time: 'Updated 3 min ago',
    },
    {
      id: `AL-${seed + 2000}`,
      category: 'Maintenance',
      severity: profile.electricity.badge === 'ALERT' ? 'high' : 'low',
      title: `${locality}: Electricity network watch`,
      body: 'Grid operators are tracking local utility stability and maintenance activity.',
      time: 'Live now',
    },
  ];
}

function localizeSummary(summary, locality) {
  return `${locality}: ${summary}`;
}

function localizeDetails(details, locality, district, region) {
  return details.map((line, index) => {
    if (index === 0) {
      return `${locality}: ${line.charAt(0).toLowerCase()}${line.slice(1)}`;
    }

    if (index === details.length - 1) {
      return `${line} Coverage area: ${district}, ${region}.`;
    }

    return line;
  });
}

function buildLocalizedProfile(profile, locationLabel) {
  const seed = hashLocation(locationLabel);
  const { locality, district, region } = parseLocationLabel(locationLabel);
  const waterHealth = adjustHealth(profile.water.health, seed, 3, 58, 98);
  const electricityHealth = adjustHealth(profile.electricity.health, seed, 11, 54, 97);
  const localizedWater = {
    ...profile.water,
    health: waterHealth,
    badge: getBadgeFromHealth(waterHealth),
    summary: localizeSummary(profile.water.summary, locality),
    details: localizeDetails(profile.water.details, locality, district, region),
  };
  const localizedElectricity = {
    ...profile.electricity,
    health: electricityHealth,
    badge: getBadgeFromHealth(electricityHealth),
    summary: localizeSummary(profile.electricity.summary, locality),
    details: localizeDetails(profile.electricity.details, locality, district, region),
  };
  const localizedProfile = {
    ...profile,
    water: localizedWater,
    electricity: localizedElectricity,
  };
  const baseAffectedPlaces = buildAffectedPlaces(locationLabel, localizedProfile);
  const { profile: liveAwareProfile, affectedPlaces } = applyLiveCommunityOverlay(
    locationLabel,
    localizedProfile,
    baseAffectedPlaces,
  );
  const focus = buildMapFocus(seed);
  const mapPins = buildMapPins(seed, affectedPlaces, focus);

  return {
    ...profile,
    label: locationLabel,
    water: liveAwareProfile.water,
    electricity: liveAwareProfile.electricity,
    affectedPlaces,
    schedule: buildSchedule(locationLabel, liveAwareProfile, seed),
    alerts: buildAlerts(locationLabel, liveAwareProfile, seed),
    chart: {
      days: DAYS,
      waterBars: buildOutageBars(seed, liveAwareProfile.water.health, 0),
      electricityBars: buildOutageBars(seed, liveAwareProfile.electricity.health, 9),
      waterChange: buildOutageChange(seed, liveAwareProfile.water.health, 0),
      electricityChange: buildOutageChange(seed, liveAwareProfile.electricity.health, 7),
    },
    map: {
      pins: mapPins,
      focus,
    },
  };
}

export function getLocationProfile(locationLabel) {
  const normalizedLabel = String(locationLabel || '').trim();

  if (!normalizedLabel) {
    return buildLocalizedProfile(FALLBACK_PROFILE, FALLBACK_PROFILE.label);
  }

  const normalized = normalizedLabel.toLowerCase();
  const found = LOCATION_PROFILES.find((profile) =>
    profile.matches.some((key) => normalized.includes(key)),
  );

  return buildLocalizedProfile(found || FALLBACK_PROFILE, normalizedLabel);
}

export function getDefaultLocationSuggestions() {
  return [
    'Cosmo City, Roodepoort, Gauteng',
    'Sundowner, Roodepoort, Gauteng',
    'Pretoria Central, Gauteng',
    'Sandton, Johannesburg, Gauteng',
    'Cape Town CBD, Western Cape',
    'Durban North, KwaZulu-Natal',
    'Polokwane CBD, Limpopo',
  ];
}
