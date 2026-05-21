import {
  Droplets,
  Loader,
  Menu,
  Minus,
  Navigation,
  Plus,
  Search,
  User,
  Zap,
} from 'lucide-react';
import HydroLogo from '../../components/HydroLogo';
import { MAP_STYLE_OPTIONS, QUICK_ACTIONS } from './constants';
import { goTo } from '../../utils/navigation';
import { getAreaName, getBadgeClass } from './utils';

const HEALTH_CARD_CONFIG = [
  {
    key: 'water',
    label: 'Water Grid Health',
    reportLabel: 'Water report',
    detailType: 'water',
    tapHint: 'Tap for full water details',
    Icon: Droplets,
    iconClassName: 'dash-water-icon',
    unitClassName: '',
  },
  {
    key: 'electricity',
    label: 'Electric Grid Health',
    reportLabel: 'Electricity report',
    detailType: 'electricity',
    tapHint: 'Tap for full electricity details',
    Icon: Zap,
    iconClassName: 'dash-electricity-icon',
    unitClassName: 'elec',
  },
];

export function DashboardTopNav({ onOpenMenu, onFocusSearch, onOpenAccount, onNavigateHome }) {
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
        <button className="dash-icon-btn" type="button" onClick={onFocusSearch}>
          <Search size={19} />
        </button>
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
  inputRef,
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
            ref={inputRef}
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
            <p className={`dash-health-value ${card.unitClassName}`.trim()}>
              {utility.health}
              <span className="dash-health-unit">%</span>
            </p>
            <div className="dash-health-report">
              <span className="dash-health-report-label">{card.reportLabel}</span>
              <p className="dash-health-report-status">{report.status}</p>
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
  mapStyle,
  mapTransform,
  profile,
  selectedMapPin,
  selectedMapPinId,
  userMapPoint,
  onChangeMapStyle,
  onFocusUserPin,
  onResetMap,
  onSelectMapPin,
  onZoomIn,
  onZoomOut,
}) {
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
        </div>

        <div className="dash-map-viewport">
          <div className={`dash-map-layer dash-map-layer--${mapStyle}`} style={mapTransform}>
            <div className="dash-map-grid" aria-hidden="true" />
            <div className="dash-map-grid dash-map-grid--fine" aria-hidden="true" />
            <div className="dash-map-river" aria-hidden="true" />
            <div
              className="dash-map-ring"
              aria-hidden="true"
              style={{ top: profile.map.focus.top, left: profile.map.focus.left }}
            />

            <button
              type="button"
              className="dash-map-user-pin"
              style={{ top: userMapPoint.top, left: userMapPoint.left }}
              onClick={onFocusUserPin}
              title={`Your locked location: ${activeArea}`}
            >
              <Navigation size={12} />
            </button>

            {profile.map.pins.map((pin) => (
              <button
                key={pin.id}
                type="button"
                className={`dash-map-pin pin-${pin.type} ${selectedMapPinId === pin.id ? 'is-selected' : ''}`}
                style={{ top: pin.top, left: pin.left }}
                onClick={() => onSelectMapPin(pin.id)}
                title={`${pin.place}: ${pin.status}`}
              >
                {pin.type === 'water' ? <Droplets size={14} /> : <Zap size={14} />}
              </button>
            ))}

            <div className="dash-pulse-wrap" style={{ top: userMapPoint.top, left: userMapPoint.left }}>
              <div className="dash-pulse-ring" />
              <div className="dash-pulse-dot" />
            </div>
          </div>
        </div>

        <div className="dash-map-focus-badge">
          {selectedMapPin ? `Focused on ${selectedMapPin.place}` : `Centered on ${getAreaName(activeArea)}`}
        </div>

        {selectedMapPin ? (
          <div className="dash-map-selection">
            <span
              className={`dash-badge ${getBadgeClass(
                selectedMapPin.status === 'Stable'
                  ? 'STABLE'
                  : selectedMapPin.type === 'water'
                    ? profile.water.badge
                    : profile.electricity.badge,
              )}`}
            >
              {selectedMapPin.service}
            </span>
            <strong>{selectedMapPin.place}</strong>
            <p>{selectedMapPin.status}</p>
            <small>{selectedMapPin.updated}</small>
          </div>
        ) : null}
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

export function DashboardChartCard({ chartInsight, profile, selectedChartPoint, onSelectChartPoint }) {
  const chartRows = [
    {
      key: 'water',
      label: 'Water outage rate (%)',
      bars: profile.chart.waterBars,
      change: profile.chart.waterChange,
      dotClassName: 'water',
      barClassName: 'water-bar',
    },
    {
      key: 'electricity',
      label: 'Electricity outage rate (%)',
      bars: profile.chart.electricityBars,
      change: profile.chart.electricityChange,
      dotClassName: 'elec',
      barClassName: 'elec-bar',
    },
  ];

  return (
    <div className="dash-chart-card">
      <div className="dash-chart-head">
        <div>
          <p className="dash-chart-kicker">Weekly trends</p>
          <h2 className="dash-chart-title">Daily outage rate (7D)</h2>
        </div>
        {chartInsight ? (
          <div className={`dash-chart-insight dash-chart-insight--${chartInsight.tone}`}>
            <span>{chartInsight.label}</span>
            <strong>{chartInsight.value}%</strong>
            <small>{chartInsight.day}</small>
          </div>
        ) : null}
      </div>

      {chartInsight ? <p className="dash-chart-summary">{chartInsight.summary}</p> : null}

      {chartRows.map((row) => (
        <div key={row.key} className="dash-chart-row">
          <div className="dash-chart-legend">
            <span className={`dash-legend-dot ${row.dotClassName}`} />
            <span className="dash-legend-label">{row.label}</span>
            <span className={`dash-legend-change ${row.change.tone}`}>{row.change.label}</span>
          </div>
          <div className="dash-bars">
            {row.bars.map((height, index) => (
              <button
                key={`${row.key}-${profile.chart.days[index]}`}
                type="button"
                className={`dash-bar-col dash-bar-button ${selectedChartPoint?.service === row.key && selectedChartPoint?.index === index ? 'is-selected' : ''}`}
                onClick={() => onSelectChartPoint({ service: row.key, index })}
              >
                <div className={`dash-bar ${row.barClassName}`} style={{ height: `${height}%` }} />
                <span className="dash-bar-day">{profile.chart.days[index]}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
