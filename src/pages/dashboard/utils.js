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

export async function reverseLookup(latitude, longitude) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=jsonv2&addressdetails=1`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Unable to reverse geocode location.');
  }
  const payload = await response.json();
  return formatAddressFromGeocode(payload);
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
    return '';
  }
  const southAfricanMatch = payload.find((entry) =>
    String(entry.display_name || '').toLowerCase().includes('south africa'),
  ) || payload[0];
  return formatAddressFromGeocode(southAfricanMatch);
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

export function buildUtilityReport(serviceName, summary, affectedPlaces, locationLabel) {
  const areaName = getAreaName(locationLabel);
  const leadStatus = affectedPlaces[0]?.status || 'Stable';
  const reportCount = affectedPlaces.length;

  return {
    status: leadStatus,
    summary: getShortReport(summary),
    meta:
      reportCount > 0
        ? `${reportCount} nearby ${serviceName.toLowerCase()} updates around ${areaName}`
        : `No nearby ${serviceName.toLowerCase()} incidents reported for ${areaName}`,
  };
}

export function getBadgeClass(badge) {
  if (badge === 'STABLE') return 'stable';
  if (badge === 'WATCH') return 'watch';
  return 'alert';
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
    label: `${isWater ? 'Water' : 'Electricity'} outage rate`,
    day: dayName,
    value: percent,
    tone: isWater ? 'water' : 'electricity',
    summary: `${dayName} recorded a ${percent}% ${isWater ? 'water' : 'electricity'} outage rate in ${getAreaName(profile.label)}.`,
  };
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

