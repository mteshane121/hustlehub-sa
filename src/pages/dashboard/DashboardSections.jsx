import {
  Droplets,
  Loader,
  Menu,
  MessageSquare,
  Minus,
  Navigation,
  Plus,
  Search,
  User,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import HydroLogo from '../../components/HydroLogo';
import { MAP_STYLE_OPTIONS, QUICK_ACTIONS } from './constants';
import { goTo } from '../../utils/navigation';
import {
  COMMUNITY_REPORTS_UPDATED_EVENT,
  getStructuredReports,
} from '../../utils/featureStore';
import {
  formatCoordinatePair,
  buildCommunityCommentsFeed,
  getAreaName,
  getBadgeClass,
  hasLocationCoordinates,
  getUtilityConditionLabel,
} from './utils';

const HEALTH_CARD_CONFIG = [
  {
    key: 'water',
    label: 'Water Service Status',
    reportLabel: 'Latest update',
    detailType: 'water',
    tapHint: 'Tap for full water details',
    Icon: Droplets,
    iconClassName: 'dash-water-icon',
    unitClassName: '',
  },
  {
    key: 'electricity',
    label: 'Electricity Service Status',
    reportLabel: 'Latest update',
    detailType: 'electricity',
    tapHint: 'Tap for full electricity details',
    Icon: Zap,
    iconClassName: 'dash-electricity-icon',
    unitClassName: 'elec',
  },
];

export function DashboardTopNav({ onOpenMenu, onOpenAccount, onNavigateHome }) {
  return (
    <nav className="dash-nav">
      <div className="dash-nav-left">
        <button className="dash-menu-btn" type="button" onClick={onOpenMenu}>
          <Menu size={18} />
        </button>
        <button type="button" className="dash-brand" onClick={onNavigateHome} aria-label="Go to dashboard home">
          <HydroLogo size="small" />
        </button>
      </div>
      <div className="dash-nav-right">
        <button type="button" className="dash-avatar dash-avatar-btn" onClick={onOpenAccount}>
          <User size={17} color="#26e2eb" />
        </button>
      </div>
    </nav>
  );
}

export function DashboardQuickActions() {
  return (
    <div className="dash-quick-grid">
      {QUICK_ACTIONS.map((item) => {
        const ItemIcon = item.Icon;

        return (
          <button
            key={item.label}
            type="button"
            className="dash-quick-link"
            onClick={() => goTo(item.path)}
          >
            <ItemIcon size={18} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function DashboardLocationPanel({
  activeArea,
  district,
  gpsError,
  gpsLoading,
  searchError,
  searchHint,
  searchLoading,
  searchOpen,
  searchQuery,
  suggestions,
  onDetectLocation,
  onSearchBlur,
  onSearchChange,
  onSearchFocus,
  onSearchSubmit,
  onSelectSuggestion,
}) {
  return (
    <div className="dash-location-shell">
      <div className="dash-location-bar">
        <div className="dash-location-main">
          <div className="dash-location-icon">
            {gpsLoading ? <Loader size={14} className="dash-spin" /> : <Navigation size={14} />}
          </div>
          <div>
            <p className="dash-location-kicker">Your Location</p>
            <p className="dash-location-value">{gpsLoading ? 'Detecting exact location...' : activeArea}</p>
          </div>
        </div>
        <button type="button" onClick={onDetectLocation} disabled={gpsLoading} className="dash-detect-btn">
          {gpsLoading ? 'Detecting...' : 'Detect Me'}
        </button>
      </div>

      {gpsError ? <p className="dash-error-text">{gpsError}</p> : null}

      <form className="dash-search-row" onSubmit={onSearchSubmit}>
        <div className="dash-search-input-wrap">
          <Search size={15} className="dash-search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            onFocus={onSearchFocus}
            onBlur={onSearchBlur}
            placeholder="Search another area, suburb or city..."
          />
        </div>
        <button type="submit" disabled={searchLoading} className="dash-search-btn">
          {searchLoading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {searchOpen && suggestions.length > 0 ? (
        <div className="dash-search-suggestions">
          {suggestions.map((entry) => (
            <button key={entry} type="button" onClick={() => onSelectSuggestion(entry)}>
              <Navigation size={13} />
              {entry}
            </button>
          ))}
        </div>
      ) : null}

      {searchError ? <p className="dash-error-text">{searchError}</p> : null}
      {searchHint ? <p className="dash-helper-text">{searchHint}</p> : null}
      {district !== 'Not provided' ? (
        <p className="dash-helper-text">District on file: {district}</p>
      ) : null}
      <p className="dash-info-text">Tracking service status for: {activeArea}</p>
    </div>
  );
}

export function DashboardHealthCards({ profile, waterReport, electricityReport, onOpenDetail }) {
  const reports = {
    water: waterReport,
    electricity: electricityReport,
  };

  return (
    <div className="dash-health-row">
      {HEALTH_CARD_CONFIG.map((card) => {
        const utility = profile[card.key];
        const report = reports[card.key];
        const CardIcon = card.Icon;

        return (
          <button
            key={card.key}
            type="button"
            className="dash-health-card dash-clickable-card"
            onClick={() => onOpenDetail(card.detailType)}
          >
            <div className="dash-health-top">
              <CardIcon size={20} className={card.iconClassName} />
              <span className={`dash-badge ${getBadgeClass(utility.badge)}`}>{utility.badge}</span>
            </div>
            <p className="dash-health-label">{card.label}</p>
            <div className="dash-health-status">
              <span className="dash-health-status-label">Current condition</span>
              <div className="dash-health-status-row">
                <p className={`dash-health-status-value ${card.unitClassName}`.trim()}>
                  {report.condition || getUtilityConditionLabel(report.status, card.key)}
                </p>
                <span className={`dash-health-status-chip ${getBadgeClass(utility.badge)}`}>
                  {report.status}
                </span>
              </div>
            </div>
            <div className="dash-health-report">
              <span className="dash-health-report-label">{card.reportLabel}</span>
              <p className="dash-health-report-copy">{report.summary}</p>
              <p className="dash-health-report-meta">{report.meta}</p>
            </div>
            <p className="dash-tap-hint">{card.tapHint}</p>
          </button>
        );
      })}
    </div>
  );
}

export function DashboardMapCard({
  activeArea,
  activeLocation,
  mapEmbedUrl,
  mapExternalUrl,
  mapStyle,
  mapZoomLevel,
  profile,
  onChangeMapStyle,
  onResetMap,
  onZoomIn,
  onZoomOut,
}) {
  const leadUpdate = profile.affectedPlaces[0];

  return (
    <div className="dash-map-card">
      <div className="dash-map-header">
        <h2 className="dash-map-title">Live Hotspots</h2>
        <div className="dash-map-header-meta">
          <div className="dash-map-style-switch" role="tablist" aria-label="Map view style">
            {MAP_STYLE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`dash-map-style-btn ${mapStyle === option.value ? 'is-active' : ''}`}
                onClick={() => onChangeMapStyle(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <span className="dash-live-tag">
            <span className="dash-live-dot" /> Live Tracking Active
          </span>
        </div>
      </div>

      <div className="dash-map-area">
        <div className="dash-map-controls">
          <button type="button" className="dash-map-control-btn" onClick={onZoomIn}>
            <Plus size={14} />
          </button>
          <button type="button" className="dash-map-control-btn" onClick={onZoomOut}>
            <Minus size={14} />
          </button>
          <button type="button" className="dash-map-control-btn is-text" onClick={onResetMap}>
            Reset
          </button>
          {mapExternalUrl ? (
            <a className="dash-map-control-btn dash-map-open-link is-text" href={mapExternalUrl} target="_blank" rel="noreferrer">
              Open map
            </a>
          ) : null}
        </div>

        <div className="dash-map-viewport">
          {mapEmbedUrl ? (
            <>
              <iframe
                title={`Live map for ${activeArea}`}
                className="dash-map-frame"
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="dash-map-center-marker" aria-hidden="true">
                <span className="dash-map-center-pin" />
                <span className="dash-map-center-shadow" />
              </div>
            </>
          ) : (
            <div className="dash-map-empty">
              <Navigation size={18} />
              <p>Search for a place or tap Detect Me to load the live map.</p>
            </div>
          )}
        </div>

        <div className="dash-map-focus-badge">
          Centered on {getAreaName(activeArea)}
        </div>

        <div className="dash-map-location-card">
          <span className={`dash-badge ${hasLocationCoordinates(activeLocation) ? 'stable' : 'watch'}`}>
            {hasLocationCoordinates(activeLocation) ? 'Locked' : 'Approximate'}
          </span>
          <strong>{activeArea}</strong>
          <p>{formatCoordinatePair(activeLocation)}</p>
          <small>
            {leadUpdate
              ? `${leadUpdate.service}: ${leadUpdate.status} near ${leadUpdate.place}`
              : `Zoom ${mapZoomLevel} ${mapStyle === 'satellite' ? 'satellite' : 'standard'} map`}
          </small>
        </div>
      </div>

      <p className="dash-map-caption">Showing outages near {activeArea}</p>
    </div>
  );
}

export function DashboardAffectedPlacesCard({ affectedPlaces }) {
  return (
    <div className="dash-affected-card">
      <div className="dash-affected-head">
        <h2>Nearby Affected Places</h2>
        <span>Real-Time</span>
      </div>
      <div className="dash-affected-list">
        {affectedPlaces.map((item) => (
          <article key={`${item.place}-${item.service}`}>
            <div>
              <p>{item.place}</p>
              <small>{item.service}</small>
            </div>
            <div className="dash-affected-right">
              <span>{item.status}</span>
              <small>{item.timeLabel || `Reported ${item.updated}`}</small>
              <small>{item.durationLabel || 'Duration pending confirmation'}</small>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function DashboardAlertsFeedCard({ activeArea }) {
  const [reports, setReports] = useState(getStructuredReports);
  const communityComments = useMemo(
    () => buildCommunityCommentsFeed(reports, activeArea),
    [activeArea, reports],
  );

  useEffect(() => {
    const syncReports = () => setReports(getStructuredReports());

    window.addEventListener(COMMUNITY_REPORTS_UPDATED_EVENT, syncReports);
    return () => window.removeEventListener(COMMUNITY_REPORTS_UPDATED_EVENT, syncReports);
  }, []);

  return (
    <div className="dash-alert-feed-card">
      <div className="dash-alert-feed-head">
        <div>
          <h2 className="dash-chart-title">Comments left by the community</h2>
        </div>
        <span className="dash-alert-feed-chip">Live near {getAreaName(activeArea)}</span>
      </div>

      <p className="dash-chart-summary">
        Showing community reports that match your searched or detected location.
      </p>

      <div className="dash-alert-feed-list">
        {communityComments.map((item) => (
          <article key={item.id} className="dash-alert-feed-item dash-community-comment">
            <div className="dash-alert-feed-item-head">
              <div>
                <strong>{item.area}</strong>
              </div>
              <span className={`dash-badge ${item.tone}`}>{item.time}</span>
            </div>
            <p>{item.comment}</p>
            <div className="dash-alert-feed-meta">
              <span>Water: {item.waterStatus}</span>
              <span>Power: {item.electricityStatus}</span>
              <span>{item.hasPhoto ? 'Photo attached' : 'No photo'}</span>
              <span>{item.verifiedVotes} verification{item.verifiedVotes === 1 ? '' : 's'}</span>
            </div>
          </article>
        ))}

        {communityComments.length === 0 ? (
          <article className="dash-alert-feed-empty">
            <MessageSquare size={18} />
            <div>
              <strong>No community comments yet for {getAreaName(activeArea)}</strong>
              <p>Reports submitted for this searched or detected location will appear here in real time.</p>
            </div>
          </article>
        ) : null}
      </div>
    </div>
  );
}
