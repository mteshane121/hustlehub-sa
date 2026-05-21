import { getCommunitySeedReports, getDefaultSavedLocations, getLocationLibrary } from '../data/utilityFeatures';

const SAVED_LOCATIONS_KEY = 'hydro_saved_locations_v2';
const NOTICE_SUBSCRIPTIONS_KEY = 'hydro_notice_subscriptions_v2';
const COMMUNITY_REPORTS_KEY = 'hydro_community_reports_v2';
const REPORT_UPVOTES_KEY = 'hydro_report_upvotes_v2';
export const COMMUNITY_REPORTS_UPDATED_EVENT = 'hydro:community-reports-updated';

function emitCommunityReportsUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COMMUNITY_REPORTS_UPDATED_EVENT));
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

export function addStructuredReport(report) {
  const current = readJson(COMMUNITY_REPORTS_KEY, []);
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
