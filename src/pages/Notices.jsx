import { ArrowLeft, Bell, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBottomNav from '../components/AppBottomNav';
import BannerAd from '../components/BannerAd';
import HydroLogo from '../components/HydroLogo';
import NativeAdCard from '../components/NativeAdCard';
import { getLocationProfile } from '../data/locationStatus';
import { getNationalNotices } from '../data/utilityFeatures';
import { buildUtilityAlertFeed, inferUtilityService } from './dashboard/utils';
import { getStoredDistrict, getStoredPrimaryAddress } from '../utils/userContext';
import { getNoticeSubscriptions, toggleNoticeSubscription } from '../utils/featureStore';
import './FeaturePages.css';

const FILTER_OPTIONS = ['All', 'Water', 'Electricity'];

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTrackedArea() {
  return (
    localStorage.getItem('hydro_selected_area') ||
    localStorage.getItem('hydro_last_known_location') ||
    getStoredPrimaryAddress() ||
    getStoredDistrict() ||
    'Pretoria Central, Gauteng'
  );
}

function getAreaTokens(locationLabel) {
  return String(locationLabel || '')
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length >= 3);
}

function matchesTrackedArea(notice, trackedArea) {
  const noticeText = normalizeText(`${notice.area} ${notice.summary}`);
  const candidates = getAreaTokens(trackedArea).map(normalizeText);

  return candidates.some((candidate) => candidate && noticeText.includes(candidate));
}

function mapNationalNoticeToFeedEntry(notice) {
  const service = inferUtilityService(`${notice.utility} ${notice.summary}`);

  return {
    id: `notice-${notice.id}`,
    source: 'Metro notice',
    service,
    title: `${notice.area} ${notice.utility} notice`,
    summary: notice.summary,
    status: `${notice.overrun} risk`,
    time: notice.start,
    meta: notice.duration,
    area: notice.area,
  };
}

export default function Notices() {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState(getNoticeSubscriptions);
  const [activeFilter, setActiveFilter] = useState('All');

  const trackedArea = useMemo(() => getTrackedArea(), []);
  const profile = useMemo(() => getLocationProfile(trackedArea), [trackedArea]);
  const localFeed = useMemo(() => buildUtilityAlertFeed(profile, trackedArea), [profile, trackedArea]);
  const localNationalNotices = useMemo(
    () => getNationalNotices().filter((notice) => matchesTrackedArea(notice, trackedArea)).map(mapNationalNoticeToFeedEntry),
    [trackedArea],
  );

  const combinedFeed = useMemo(() => [...localFeed, ...localNationalNotices], [localFeed, localNationalNotices]);
  const filteredFeed = useMemo(
    () =>
      combinedFeed.filter((item) => {
        if (activeFilter === 'All') {
          return true;
        }

        return item.service === activeFilter;
      }),
    [activeFilter, combinedFeed],
  );

  return (
    <div className="feature-page">
      <header className="feature-topbar">
        <button type="button" className="feature-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </button>
        <span className="feature-brand"><HydroLogo size="small" /></span>
        <button type="button" className="feature-back" onClick={() => navigate('/dashboard')}>
          Home
        </button>
      </header>

      <main className="feature-shell">
        <section className="feature-hero">
          <span className="feature-kicker">Local utility notices</span>
          <h1>All water and electricity alerts for {trackedArea}.</h1>
          <p>
            This page now shows the notices that matter for your searched or registered location: current service
            status, nearby live issues, and planned outage notices that match your area.
          </p>
          <div className="feature-pill-row">
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={`feature-tag-btn ${activeFilter === option ? 'is-active' : ''}`}
                onClick={() => setActiveFilter(option)}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="feature-actions">
            <button type="button" className="feature-primary-btn" onClick={() => navigate('/dashboard')}>
              Back to dashboard
            </button>
            <button type="button" className="feature-secondary-btn" onClick={() => navigate('/calendar')}>
              Open week schedule
            </button>
          </div>
        </section>

        <BannerAd />

        <section className="feature-list">
          {filteredFeed.map((item, index) => (
            <article key={item.id} className="feature-list-item">
              <div className="feature-list-top">
                <div>
                  <span className="feature-kicker">{item.source}</span>
                  <h2>{item.title}</h2>
                </div>
                <span className={`feature-badge ${item.service === 'Water' ? 'watch' : item.service === 'Electricity' ? 'confirmed' : 'unknown'}`}>
                  {item.service}
                </span>
              </div>

              <p>{item.summary}</p>

              <div className="feature-notice-meta">
                <span className="feature-meta-text">{item.status}</span>
                <span className="feature-meta-text">{item.time}</span>
                <span className="feature-meta-text">{item.meta}</span>
                <span className="feature-meta-text">
                  <MapPin size={14} style={{ verticalAlign: 'text-bottom' }} /> {trackedArea}
                </span>
              </div>

              <div className="feature-inline-actions">
                <button
                  type="button"
                  className="feature-primary-btn"
                  onClick={() => setSubscriptions(toggleNoticeSubscription(item.title))}
                >
                  <Bell size={15} />
                  {subscriptions[item.title] ? 'Subscribed to alerts' : 'Subscribe to alerts'}
                </button>
                <button type="button" className="feature-secondary-btn" onClick={() => navigate('/maps')}>
                  View map context
                </button>
              </div>

              {index === 2 ? <NativeAdCard /> : null}
            </article>
          ))}

          {filteredFeed.length === 0 ? (
            <article className="feature-list-item">
              <div className="feature-list-top">
                <div>
                  <span className="feature-kicker">No matches</span>
                  <h2>No {activeFilter.toLowerCase()} notices found for this area</h2>
                </div>
              </div>
              <p>Try searching a different location on the dashboard or switch the filter back to All.</p>
            </article>
          ) : null}
        </section>
      </main>

      <AppBottomNav />
    </div>
  );
}
