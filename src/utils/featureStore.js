import { getCommunitySeedReports, getDefaultSavedLocations, getLocationLibrary } from '../data/utilityFeatures';

const SAVED_LOCATIONS_KEY = 'hydro_saved_locations_v2';
const NOTICE_SUBSCRIPTIONS_KEY = 'hydro_notice_subscriptions_v2';
const COMMUNITY_REPORTS_KEY = 'hydro_community_reports_v2';
const REPORT_UPVOTES_KEY = 'hydro_report_upvotes_v2';
const OUTAGE_TRACKER_KEY = 'hydro_outage_tracker_v2';
export const COMMUNITY_REPORTS_UPDATED_EVENT = 'hydro:community-reports-updated';
export const OUTAGE_TRACKER_UPDATED_EVENT = 'hydro:outage-tracker-updated';

const DEFAULT_OUTAGE_TRACKER_REPORTS = [
  {
    id: 'HA-90231-TX',
    title: 'Transformer Fault',
    location: 'Soweto East, Vilakazi Street',
    status: 'Dispatching',
    communityTag: '24 OTHERS REPORTED',
    timeInfo: 'Estimated Fix: 4 Hours',
    lastUpdatedIso: '2026-05-27T07:10:00.000Z',
  },
  {
    id: 'HA-88122-BK',
    title: 'Grid Overload',
    location: 'Sandton Central',
    status: 'Awaiting Crew',
    communityTag: 'HIGH COMMUNITY IMPACT',
    timeInfo: 'Logged: 12 mins ago',
    lastUpdatedIso: '2026-05-27T07:02:00.000Z',
  },
];

function emitCommunityReportsUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COMMUNITY_REPORTS_UPDATED_EVENT));
  }
}

function emitOutageTrackerUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OUTAGE_TRACKER_UPDATED_EVENT));
  }
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

export function getSavedLocations() {
  const defaults = getDefaultSavedLocations().map((id) => ({ id }));
  return readJson(SAVED_LOCATIONS_KEY, defaults);
}

export function addSavedLocation(id) {
  const current = getSavedLocations();
  if (current.some((item) => item.id === id) || current.length >= 5) {
    return current;
  }
  return writeJson(SAVED_LOCATIONS_KEY, [...current, { id }]);
}

export function removeSavedLocation(id) {
  const next = getSavedLocations().filter((item) => item.id !== id);
  return writeJson(SAVED_LOCATIONS_KEY, next);
}

export function getAvailableLocationsForSaving() {
  const savedIds = new Set(getSavedLocations().map((item) => item.id));
  return getLocationLibrary().filter((item) => !savedIds.has(item.id));
}

export function getNoticeSubscriptions() {
  return readJson(NOTICE_SUBSCRIPTIONS_KEY, {});
}

export function toggleNoticeSubscription(area) {
  const current = getNoticeSubscriptions();
  const next = { ...current, [area]: !current[area] };
  writeJson(NOTICE_SUBSCRIPTIONS_KEY, next);
  return next;
}

export function getStructuredReports() {
  const stored = readJson(COMMUNITY_REPORTS_KEY, []);
  return [...stored, ...getCommunitySeedReports()];
}

export function hasStructuredReport(reportId) {
  if (!reportId) {
    return false;
  }

  return getStructuredReports().some((report) => report.id === reportId);
}

export function addStructuredReport(report) {
  if (!report?.id) {
    return getStructuredReports();
  }

  const current = readJson(COMMUNITY_REPORTS_KEY, []);
  if (current.some((entry) => entry.id === report.id)) {
    return current;
  }

  const next = [report, ...current];
  writeJson(COMMUNITY_REPORTS_KEY, next);
  emitCommunityReportsUpdated();
  return next;
}

export function getReportVotes() {
  return readJson(REPORT_UPVOTES_KEY, {});
}

export function upvoteStructuredReport(reportId) {
  const votes = getReportVotes();
  const next = { ...votes, [reportId]: (votes[reportId] || 0) + 1 };
  writeJson(REPORT_UPVOTES_KEY, next);
  return next;
}

export function getOutageTrackerReports() {
  return readJson(OUTAGE_TRACKER_KEY, DEFAULT_OUTAGE_TRACKER_REPORTS);
}

export function addOutageTrackerReport(report) {
  if (!report?.id) {
    return getOutageTrackerReports();
  }

  const current = getOutageTrackerReports();
  if (current.some((entry) => entry.id === report.id)) {
    return current;
  }

  const next = [report, ...current];
  writeJson(OUTAGE_TRACKER_KEY, next);
  emitOutageTrackerUpdated();
  return next;
}

export function updateOutageTrackerReport(reportId, updates) {
  if (!reportId) {
    return getOutageTrackerReports();
  }

  const current = getOutageTrackerReports();
  const next = current.map((report) =>
    report.id === reportId
      ? {
          ...report,
          ...updates,
          lastUpdatedIso: updates?.lastUpdatedIso || new Date().toISOString(),
        }
      : report,
  );

  writeJson(OUTAGE_TRACKER_KEY, next);
  emitOutageTrackerUpdated();
  return next;
}
