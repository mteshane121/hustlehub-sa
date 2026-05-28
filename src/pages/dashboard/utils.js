import { DAY_NAMES } from './constants';
import { getStoredDistrict } from '../../utils/userContext';

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function formatAddressFromGeocode(payload) {
  const address = payload?.address || {};
  const segments = [
    [address.house_number, address.road].filter(Boolean).join(' ').trim(),
    address.suburb || address.neighbourhood,
    address.city || address.town || address.village,
    address.state,
  ].filter(Boolean);

  if (segments.length > 0) {
    return segments.join(', ');
  }

  return (payload?.display_name || '').split(',').slice(0, 4).join(', ').trim();
}

function parseCoordinate(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function createResolvedLocation(label, latitude = null, longitude = null) {
  const normalizedLabel = String(label || '').trim();

  return {
    label: normalizedLabel,
    latitude: parseCoordinate(latitude),
    longitude: parseCoordinate(longitude),
  };
}

export function hasLocationCoordinates(location) {
  return Number.isFinite(location?.latitude) && Number.isFinite(location?.longitude);
}

function formatGeocodeResult(payload) {
  return createResolvedLocation(
    formatAddressFromGeocode(payload),
    payload?.lat,
    payload?.lon,
  );
}

export async function reverseLookup(latitude, longitude) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=jsonv2&addressdetails=1`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Unable to reverse geocode location.');
  }
  const payload = await response.json();
  return formatGeocodeResult(payload);
}

export async function forwardLookup(query) {
  const scopedQuery = /south africa/i.test(query) ? query : `${query}, South Africa`;
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&countrycodes=za&q=${encodeURIComponent(scopedQuery)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Search request failed.');
  }
  const payload = await response.json();
  if (!Array.isArray(payload) || payload.length === 0) {
    return null;
  }
  const southAfricanMatch = payload.find((entry) =>
    String(entry.display_name || '').toLowerCase().includes('south africa'),
  ) || payload[0];
  return formatGeocodeResult(southAfricanMatch);
}

export function formatLooseLocationLabel(query) {
  return query
    .split(',')
    .map((part) =>
      part
        .trim()
        .split(/\s+/)
        .map((word) => {
          if (word.length <= 3 && word === word.toUpperCase()) {
            return word;
          }

          return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        })
        .join(' '),
    )
    .filter(Boolean)
    .join(', ');
}

export function getShortReport(summary) {
  const withoutPrefix = String(summary || '').replace(/^[^:]+:\s*/, '').trim();
  const firstSentence = withoutPrefix.split('. ')[0].trim().replace(/\.$/, '');
  return firstSentence || 'No active report right now';
}

export function getAreaName(locationLabel) {
  return String(locationLabel || '').split(',')[0].trim() || 'this area';
}

function normalizeLocationText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getLocationParts(locationLabel) {
  return String(locationLabel || '')
    .split(',')
    .map((part) => normalizeLocationText(part))
    .filter((part) => part.length >= 3);
}

function formatCommunityReportTime(report) {
  if (report.createdAtIso) {
    const createdAt = new Date(report.createdAtIso).getTime();
    const diffMs = Date.now() - createdAt;

    if (Number.isFinite(diffMs) && diffMs >= 0) {
      const minutes = Math.max(1, Math.round(diffMs / 60000));

      if (minutes < 60) {
        return `${minutes} min ago`;
      }

      const hours = Math.round(minutes / 60);
      return `${hours} hr${hours === 1 ? '' : 's'} ago`;
    }
  }

  return report.createdAt || 'Live now';
}

function getCommunityReportTone(report) {
  const statusText = normalizeLocationText(`${report.waterStatus} ${report.electricityStatus}`);

  if (statusText.includes('off') || statusText.includes('no supply') || statusText.includes('outage')) {
    return 'alert';
  }

  if (statusText.includes('low') || statusText.includes('stage') || statusText.includes('pressure')) {
    return 'watch';
  }

  return 'stable';
}

function getCommunityReportComment(report) {
  const comment = report.comment || report.description || report.notes;

  if (comment) {
    return comment;
  }

  return `Water is ${String(report.waterStatus || 'unknown').toLowerCase()} and power is ${String(report.electricityStatus || 'unknown').toLowerCase()} in this area.`;
}

export function reportMatchesLocation(report, locationLabel) {
  const reportText = normalizeLocationText(`${report.area || ''} ${report.location || ''}`);
  const locationText = normalizeLocationText(locationLabel);
  const locationParts = getLocationParts(locationLabel);

  if (!reportText || !locationText) {
    return false;
  }

  return [locationText, ...locationParts].some(
    (part) => part && (reportText.includes(part) || part.includes(reportText)),
  );
}

export function buildCommunityCommentsFeed(reports, locationLabel) {
  return reports
    .filter((report) => reportMatchesLocation(report, locationLabel))
    .sort((left, right) => {
      const leftTime = new Date(left.createdAtIso || left.createdAt || 0).getTime();
      const rightTime = new Date(right.createdAtIso || right.createdAt || 0).getTime();
      return (Number.isFinite(rightTime) ? rightTime : 0) - (Number.isFinite(leftTime) ? leftTime : 0);
    })
    .map((report) => ({
      id: report.id,
      area: report.area || report.location || locationLabel,
      comment: getCommunityReportComment(report),
      waterStatus: report.waterStatus || 'Unknown',
      electricityStatus: report.electricityStatus || 'Unknown',
      hasPhoto: Boolean(report.hasPhoto),
      verifiedVotes: report.verifiedVotes || 0,
      time: formatCommunityReportTime(report),
      tone: getCommunityReportTone(report),
    }));
}

export function buildUtilityReport(serviceName, summary, affectedPlaces, locationLabel) {
  const areaName = getAreaName(locationLabel);
  const leadStatus = affectedPlaces[0]?.status || 'Stable';
  const reportCount = affectedPlaces.length;

  return {
    status: leadStatus,
    condition: getUtilityConditionLabel(leadStatus, serviceName),
    summary: getShortReport(summary),
    meta:
      reportCount > 0
        ? `Live condition monitoring for ${areaName}`
        : `No active ${serviceName.toLowerCase()} incidents reported for ${areaName}`,
  };
}

export function getBadgeClass(badge) {
  if (badge === 'STABLE') return 'stable';
  if (badge === 'WATCH') return 'watch';
  return 'alert';
}

export function getUtilityConditionLabel(status, serviceName) {
  const normalizedStatus = String(status || '').toLowerCase();
  const isWater = String(serviceName || '').toLowerCase().includes('water');
  const numericMatch = normalizedStatus.match(/^\d{1,3}$/) || normalizedStatus.match(/(\d{1,3})\s*%/);

  if (numericMatch) {
    const healthValue = Number.parseInt(numericMatch[1] || numericMatch[0], 10);

    if (Number.isFinite(healthValue)) {
      if (healthValue >= 90) {
        return isWater ? 'Water supply stable' : 'Power supply stable';
      }

      if (healthValue >= 80) {
        return isWater ? 'Water monitoring' : 'Power monitoring';
      }

      return isWater ? 'Water outage' : 'Power outage';
    }
  }

  if (
    normalizedStatus.includes('outage') ||
    normalizedStatus.includes('off') ||
    normalizedStatus.includes('no supply')
  ) {
    return isWater ? 'Water outage' : 'Power outage';
  }

  if (normalizedStatus.includes('stage')) {
    return 'Load shedding active';
  }

  if (
    normalizedStatus.includes('low pressure') ||
    normalizedStatus.includes('reduced pressure') ||
    normalizedStatus.includes('watchlist') ||
    normalizedStatus.includes('voltage watch') ||
    normalizedStatus.includes('maintenance') ||
    normalizedStatus.includes('intermittent') ||
    normalizedStatus.includes('load balancing') ||
    normalizedStatus.includes('stabilising')
  ) {
    return isWater ? 'Water monitoring' : 'Power monitoring';
  }

  return isWater ? 'Water supply stable' : 'Power supply stable';
}

export function getEditableProfile() {
  return {
    firstName: localStorage.getItem('hydro_firstName') || '',
    lastName: localStorage.getItem('hydro_lastName') || localStorage.getItem('hydro_surname') || '',
    district: getStoredDistrict(),
    cellNumber: localStorage.getItem('hydro_cellNumber') || '',
  };
}

export function buildChartInsight(profile, point) {
  if (!point) {
    return null;
  }

  const isWater = point.service === 'water';
  const bars = isWater ? profile.chart.waterBars : profile.chart.electricityBars;
  const dayName = DAY_NAMES[point.index] || profile.chart.days[point.index];
  const percent = bars[point.index];

  return {
    label: `${isWater ? 'Water' : 'Electricity'} outage trend`,
    day: dayName,
    value: percent,
    tone: isWater ? 'water' : 'electricity',
    summary: `${dayName} showed the strongest ${isWater ? 'water' : 'electricity'} outage activity in ${getAreaName(profile.label)}.`,
  };
}

export function inferUtilityService(value) {
  const normalized = String(value || '').toLowerCase();

  if (/(water|pressure|pipe|pipeline|valve|reservoir|supply)/.test(normalized)) {
    return 'Water';
  }

  if (/(electric|power|grid|feeder|load|substation|voltage|generator)/.test(normalized)) {
    return 'Electricity';
  }

  return 'General';
}

function getFeedTone(service, status, fallbackBadge) {
  const normalizedStatus = String(status || '').toLowerCase();
  const normalizedService = String(service || '').toLowerCase();

  if (fallbackBadge) {
    return getBadgeClass(fallbackBadge);
  }

  if (normalizedStatus.includes('stable') || normalizedStatus.includes('on')) {
    return 'stable';
  }

  if (
    normalizedStatus.includes('off') ||
    normalizedStatus.includes('outage') ||
    normalizedStatus.includes('critical') ||
    normalizedStatus.includes('no supply')
  ) {
    return 'alert';
  }

  if (normalizedService.includes('water') || normalizedService.includes('electric')) {
    return 'watch';
  }

  return 'watch';
}

export function buildUtilityAlertFeed(profile, locationLabel) {
  const areaName = getAreaName(locationLabel);
  const liveAlerts = profile.alerts.map((alert, index) => {
    const service = inferUtilityService(`${alert.title} ${alert.body}`);

    return {
      id: `live-${alert.id || index}`,
      source: 'Live alert',
      service,
      title: alert.title,
      summary: alert.body,
      status: alert.severity || 'Live',
      time: alert.time || 'Live now',
      meta: `Monitoring ${areaName}`,
      tone: getFeedTone(service, alert.severity),
    };
  });

  const plannedAlerts = profile.schedule.map((entry, index) => {
    const service = inferUtilityService(entry.title);

    return {
      id: `planned-${entry.reference || index}`,
      source: 'Planned notice',
      service,
      title: entry.title,
      summary: `${entry.type} maintenance window scheduled for ${entry.window}.`,
      status: entry.type,
      time: `${entry.day} ${entry.date}`,
      meta: `${entry.duration} • Ref ${entry.reference}`,
      tone: getFeedTone(service, entry.type),
    };
  });

  const nearbyAlerts = profile.affectedPlaces.map((item, index) => ({
    id: `nearby-${item.place}-${index}`,
    source: 'Nearby issue',
    service: item.service,
    title: `${item.place}`,
    summary: `${item.service} is currently ${item.status.toLowerCase()} near ${areaName}.`,
    status: item.status,
    time: item.timeLabel || item.updated || 'Live now',
    meta: item.durationLabel || 'Duration pending confirmation',
    tone: getFeedTone(item.service, item.status),
  }));

  return [
    {
      id: 'current-water-status',
      source: 'Current status',
      service: 'Water',
      title: `Water status for ${areaName}`,
      summary: profile.water.summary,
      status: profile.water.badge,
      time: 'Live now',
      meta: getUtilityConditionLabel(profile.water.summary, 'Water'),
      tone: getFeedTone('Water', profile.water.badge, profile.water.badge),
    },
    {
      id: 'current-electricity-status',
      source: 'Current status',
      service: 'Electricity',
      title: `Electricity status for ${areaName}`,
      summary: profile.electricity.summary,
      status: profile.electricity.badge,
      time: 'Live now',
      meta: getUtilityConditionLabel(profile.electricity.summary, 'Electricity'),
      tone: getFeedTone('Electricity', profile.electricity.badge, profile.electricity.badge),
    },
    ...liveAlerts,
    ...nearbyAlerts,
    ...plannedAlerts,
  ];
}

export function getInitialChartPoint(profile) {
  const waterPeak = profile.chart.waterBars.reduce(
    (bestIndex, current, index, values) => (current > values[bestIndex] ? index : bestIndex),
    0,
  );

  return {
    service: 'water',
    index: waterPeak,
  };
}

export function buildMapTransform(center, zoom) {
  const translateX = clamp(50 - center.x * zoom, 100 - 100 * zoom, 0);
  const translateY = clamp(50 - center.y * zoom, 100 - 100 * zoom, 0);

  return {
    transform: `translate(${translateX}%, ${translateY}%) scale(${zoom})`,
  };
}

export function getMapEmbedZoom(mapZoom) {
  return clamp(Math.round(12 + mapZoom * 2), 10, 18);
}

function buildMapQuery(location) {
  if (hasLocationCoordinates(location)) {
    return `${location.latitude},${location.longitude}`;
  }

  return String(location?.label || '').trim();
}

export function buildMapEmbedUrl(location, style, mapZoom) {
  const query = buildMapQuery(location);

  if (!query) {
    return '';
  }

  const zoom = getMapEmbedZoom(mapZoom);
  const typeParam = style === 'satellite' ? '&t=k' : '';

  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}${typeParam}&output=embed`;
}

export function buildMapExternalUrl(location) {
  const query = buildMapQuery(location);

  if (!query) {
    return '';
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function formatCoordinatePair(location) {
  if (!hasLocationCoordinates(location)) {
    return 'Precise coordinates will appear after live search or device detection.';
  }

  return `Lat ${location.latitude.toFixed(5)}, Lng ${location.longitude.toFixed(5)}`;
}
