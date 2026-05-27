import { ArrowLeft, CalendarDays, MapPin, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppBottomNav from '../components/AppBottomNav';
import BannerAd from '../components/BannerAd';
import HydroLogo from '../components/HydroLogo';
import ShareStatusButton from '../components/ShareStatusButton';
import { getLocationProfile } from '../data/locationStatus';
import { getLocationDetails, getNationalNotices } from '../data/utilityFeatures';
import { formatLooseLocationLabel, forwardLookup, inferUtilityService } from './dashboard/utils';
import { getSavedLocations } from '../utils/featureStore';
import { getStoredDistrict, getStoredPrimaryAddress } from '../utils/userContext';
import './FeaturePages.css';

const TRACKED_LOCATION_ID = 'tracked_location';
const SEARCH_LOCATION_ID = 'search_location';
const NEARBY_MUNICIPALITIES = {
  'City of Johannesburg': ['City of Johannesburg', 'City of Tshwane', 'Ekurhuleni Metro'],
  'City of Tshwane': ['City of Tshwane', 'City of Johannesburg', 'Ekurhuleni Metro'],
  'Ekurhuleni Metro': ['Ekurhuleni Metro', 'City of Johannesburg', 'City of Tshwane'],
  'City of Cape Town': ['City of Cape Town'],
  'eThekwini Metro': ['eThekwini Metro', 'Msunduzi Municipality'],
};

function getTrackedArea() {
  return (
    localStorage.getItem('hydro_selected_area') ||
    localStorage.getItem('hydro_last_known_location') ||
    getStoredPrimaryAddress() ||
    getStoredDistrict() ||
    'Pretoria Central, Gauteng'
  );
}

function inferMunicipality(locationLabel) {
  const normalized = String(locationLabel || '').toLowerCase();

  if (/(sandton|johannesburg|roodepoort|randburg|soweto)/.test(normalized)) {
    return 'City of Johannesburg';
  }

  if (/(pretoria|tshwane|centurion|menlyn)/.test(normalized)) {
    return 'City of Tshwane';
  }

  if (/(cape town|foreshore|long street)/.test(normalized)) {
    return 'City of Cape Town';
  }

  if (/(durban|umhlanga|ethekwini)/.test(normalized)) {
    return 'eThekwini Metro';
  }

  if (/(ekurhuleni|kempton park|benoni)/.test(normalized)) {
    return 'Ekurhuleni Metro';
  }

  return 'Nearby municipality';
}

function inferProvince(locationLabel) {
  const normalized = String(locationLabel || '').toLowerCase();

  if (normalized.includes('gauteng')) return 'Gauteng';
  if (normalized.includes('western cape')) return 'Western Cape';
  if (normalized.includes('kwazulu-natal')) return 'KwaZulu-Natal';
  if (normalized.includes('limpopo')) return 'Limpopo';
  return 'South Africa';
}

function buildTrackedLocationOption(customLabel = '') {
  const trackedArea = customLabel || getTrackedArea();

  return {
    id: TRACKED_LOCATION_ID,
    nickname: 'Tracked',
    label: trackedArea,
    metro: inferMunicipality(trackedArea),
    province: inferProvince(trackedArea),
    shareCard: `HydroAlert live schedule for ${trackedArea}`,
  };
}

function buildSearchLocationOption(customLabel) {
  if (!customLabel) {
    return null;
  }

  return {
    id: SEARCH_LOCATION_ID,
    nickname: 'Search',
    label: customLabel,
    metro: inferMunicipality(customLabel),
    province: inferProvince(customLabel),
    shareCard: `HydroAlert live schedule for ${customLabel}`,
  };
}

function buildLocationOptions(savedLocations, customLabel = '') {
  const trackedLocation = buildTrackedLocationOption(customLabel);
  const searchLocation = buildSearchLocationOption(customLabel);
  const savedOptions = savedLocations.map((item) => getLocationDetails(item.id));

  return [trackedLocation, ...(searchLocation ? [searchLocation] : []), ...savedOptions];
}

function getNearbyMunicipalities(municipality) {
  const nearby = NEARBY_MUNICIPALITIES[municipality];
  return nearby ? ['All', ...nearby] : ['All', municipality];
}

function toDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function formatMonthLabel(date) {
  return date.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
}

function formatDayLabel(date) {
  return date.toLocaleDateString('en-ZA', { weekday: 'short' }).toUpperCase();
}

function formatDateLabel(date) {
  return date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' });
}

function getSeverityTone(statusText) {
  const normalized = String(statusText || '').toLowerCase();

  if (/(alert|critical|off|outage|no supply)/.test(normalized)) {
    return 'critical';
  }

  if (/(watch|planned|maintenance|reduced|low pressure|intermittent|voltage)/.test(normalized)) {
    return 'watch';
  }

  return 'stable';
}

function getEventStyle(event) {
  if (event.utility === 'Water') {
    return {
      background: 'linear-gradient(90deg, rgba(38,226,235,0.22), rgba(38,226,235,0.08))',
      borderColor: 'rgba(38,226,235,0.3)',
    };
  }

  return {
    background: 'linear-gradient(90deg, rgba(251,191,36,0.22), rgba(251,191,36,0.08))',
    borderColor: 'rgba(251,191,36,0.3)',
  };
}

function buildLiveEvents(profile, location, currentDate) {
  const liveDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  const liveDateKey = toDateKey(liveDate);

  return [
    {
      utility: 'Water',
      status: profile.water.badge,
      summary: profile.water.summary,
      meta: profile.water.details[0] || 'Awaiting local water update',
    },
    {
      utility: 'Electricity',
      status: profile.electricity.badge,
      summary: profile.electricity.summary,
      meta: profile.electricity.details[0] || 'Awaiting local electricity update',
    },
  ]
    .filter((item) => !/stable|on/i.test(item.status))
    .map((item, index) => ({
      id: `live-${index}-${item.utility}`,
      date: liveDate,
      dateKey: liveDateKey,
      municipality: location.metro,
      utility: item.utility,
      severity: getSeverityTone(item.status),
      badgeLabel: 'Live',
      title: location.label,
      timeRange: 'Live now',
      summary: item.summary,
      meta: item.meta,
    }));
}

function buildPlannedEvents(profile, location, currentDate) {
  const lastDayInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();

  return profile.schedule.map((entry, index) => {
    const eventDay = Math.min(currentDate.getDate() + index + 1, lastDayInMonth);
    const eventDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), eventDay);
    const utility = inferUtilityService(entry.title);

    return {
      id: `planned-${entry.reference}-${index}`,
      date: eventDate,
      dateKey: toDateKey(eventDate),
      municipality: location.metro,
      utility,
      severity: getSeverityTone(entry.type),
      badgeLabel: entry.type,
      title: location.label,
      timeRange: entry.window,
      summary: `${entry.title} for ${location.label}.`,
      meta: `${entry.duration} • ${entry.reference}`,
    };
  });
}

function buildNearbyMunicipalEvents(currentDate, nearbyMunicipalities, location) {
  const lastDayInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();

  return getNationalNotices()
    .filter((notice) => nearbyMunicipalities.includes(notice.area))
    .map((notice, index) => {
      const eventDay = Math.min(currentDate.getDate() + index + 1, lastDayInMonth);
      const eventDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), eventDay);

      return {
        id: `municipal-${notice.id}`,
        date: eventDate,
        dateKey: toDateKey(eventDate),
        municipality: notice.area,
        utility: inferUtilityService(`${notice.utility} ${notice.summary}`),
        severity: getSeverityTone(notice.overrun),
        badgeLabel: `${notice.overrun} risk`,
        title: notice.area === location.metro ? location.label : `${notice.area} ${notice.utility} notice`,
        timeRange: notice.duration,
        summary: notice.area === location.metro ? `${notice.summary} Exact tracked area: ${location.label}.` : notice.summary,
        meta: `Starts ${notice.start.split(',')[1]?.trim() || notice.start}`,
      };
    });
}

function buildCurrentMonthEvents(profile, location) {
  const currentDate = new Date();
  const nearbyMunicipalities = getNearbyMunicipalities(location.metro).filter((item) => item !== 'All');
  const events = [
    ...buildLiveEvents(profile, location, currentDate),
    ...buildPlannedEvents(profile, location, currentDate),
    ...buildNearbyMunicipalEvents(currentDate, nearbyMunicipalities, location),
  ];

  return events.sort((left, right) => left.date.getTime() - right.date.getTime());
}

function groupEventsByDate(events) {
  const grouped = new Map();

  events.forEach((event) => {
    const existing = grouped.get(event.dateKey);

    if (existing) {
      existing.events.push(event);
      return;
    }

    grouped.set(event.dateKey, {
      dateKey: event.dateKey,
      date: event.date,
      events: [event],
    });
  });

  return Array.from(grouped.values());
}

export default function Calendar() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const customLocationLabel = searchParams.get('label') || '';
  const savedLocations = getSavedLocations();
  const locationOptions = useMemo(() => buildLocationOptions(savedLocations, customLocationLabel), [customLocationLabel, savedLocations]);
  const activeLocationId = searchParams.get('location') || (customLocationLabel ? SEARCH_LOCATION_ID : TRACKED_LOCATION_ID);
  const location =
    locationOptions.find((item) => item.id === activeLocationId) ||
    locationOptions[0] ||
    buildTrackedLocationOption(customLocationLabel);
  const municipalityOptions = getNearbyMunicipalities(location.metro);
  const activeMunicipality = municipalityOptions.includes(searchParams.get('municipality') || '')
    ? (searchParams.get('municipality') || location.metro)
    : location.metro;
  const [searchQuery, setSearchQuery] = useState(location.label);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const profile = useMemo(() => getLocationProfile(location.label), [location.label]);
  const monthEvents = useMemo(() => buildCurrentMonthEvents(profile, location), [location, profile]);
  const filteredEvents = useMemo(
    () =>
      monthEvents.filter((event) =>
        activeMunicipality === 'All' ? true : event.municipality === activeMunicipality,
      ),
    [activeMunicipality, monthEvents],
  );
  const groupedDates = useMemo(() => groupEventsByDate(filteredEvents), [filteredEvents]);
  const monthLabel = formatMonthLabel(new Date());

  useEffect(() => {
    setSearchQuery(location.label);
  }, [location.label]);

  function handleLocationChange(nextLocationId) {
    const nextLocation = locationOptions.find((item) => item.id === nextLocationId) || locationOptions[0];
    const nextParams = {
      location: nextLocationId,
      municipality: nextLocation?.metro || location.metro,
    };

    if (nextLocationId === SEARCH_LOCATION_ID && nextLocation?.label) {
      nextParams.label = nextLocation.label;
    }

    setSearchParams(nextParams);
  }

  function handleMunicipalityChange(nextMunicipality) {
    const nextParams = {
      location: location.id,
      municipality: nextMunicipality,
    };

    if (location.id === SEARCH_LOCATION_ID) {
      nextParams.label = location.label;
    }

    setSearchParams(nextParams);
  }

  async function handleLocationSearch(event) {
    event.preventDefault();
    const normalizedQuery = searchQuery.trim();

    if (!normalizedQuery) {
      setSearchError('Type a street, suburb, city, or full address first.');
      return;
    }

    setSearchLoading(true);
    setSearchError('');

    try {
      const resolved = await forwardLookup(normalizedQuery);
      const exactLabel = resolved?.label || formatLooseLocationLabel(normalizedQuery);

      localStorage.setItem('hydro_selected_area', exactLabel);
      setSearchParams({
        location: SEARCH_LOCATION_ID,
        label: exactLabel,
        municipality: inferMunicipality(exactLabel),
      });
    } catch {
      const fallbackLabel = formatLooseLocationLabel(normalizedQuery);
      localStorage.setItem('hydro_selected_area', fallbackLabel);
      setSearchParams({
        location: SEARCH_LOCATION_ID,
        label: fallbackLabel,
        municipality: inferMunicipality(fallbackLabel),
      });
      setSearchError('Live location lookup is unavailable right now, so the calendar is using the typed address.');
    } finally {
      setSearchLoading(false);
    }
  }

  return (
    <div className="feature-page">
      <header className="feature-topbar">
        <button type="button" className="feature-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </button>
        <span className="feature-brand"><HydroLogo size="small" /></span>
        <select className="feature-select" value={location.id} onChange={(event) => handleLocationChange(event.target.value)}>
          {locationOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.nickname}: {option.label}
            </option>
          ))}
        </select>
      </header>

      <main className="feature-shell">
        <section className="feature-hero">
          <span className="feature-kicker">Real-time monthly outage calendar</span>
          <h1>Affected dates for {monthLabel} around {location.label}</h1>
          <p>
            This calendar only shows dates in the current month that are affected right now or have planned outage activity.
            You can also filter the view by the municipality closest to your tracked location.
          </p>
          <form className="feature-inline-actions" onSubmit={handleLocationSearch}>
            <label>
              <span className="feature-kicker" style={{ display: 'block', marginBottom: '.45rem' }}>Search location</span>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  className="feature-input"
                  style={{ paddingLeft: '2.6rem' }}
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search a street, suburb, city, or exact address..."
                />
              </div>
            </label>
            <button type="submit" className="feature-primary-btn">
              {searchLoading ? 'Searching...' : 'Search location'}
            </button>
          </form>
          {searchError ? <p className="feature-help-text">{searchError}</p> : null}
          <div className="feature-actions">
            <ShareStatusButton text={location.shareCard} />
          </div>
        </section>

        <BannerAd />

        <section className="feature-card">
          <div className="feature-card-head">
            <div>
              <span className="feature-kicker">Location schedule</span>
              <h2>{monthLabel} affected dates</h2>
            </div>
            <span className="feature-meta-text">
              <MapPin size={14} style={{ verticalAlign: 'text-bottom' }} /> {location.metro}
            </span>
          </div>

          <div className="feature-form-grid" style={{ marginTop: '1rem' }}>
            <label>
              <span className="feature-kicker" style={{ display: 'block', marginBottom: '.45rem' }}>Tracked location</span>
              <select className="feature-select" value={location.id} onChange={(event) => handleLocationChange(event.target.value)}>
                {locationOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.nickname}: {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="feature-kicker" style={{ display: 'block', marginBottom: '.45rem' }}>Nearby municipality</span>
              <select className="feature-select" value={activeMunicipality} onChange={(event) => handleMunicipalityChange(event.target.value)}>
                {municipalityOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="feature-grid three" style={{ marginTop: '1rem' }}>
            {groupedDates.map((day) => (
              <article key={day.dateKey} className="feature-list-item">
                <div className="feature-list-top">
                  <div>
                    <span className="feature-kicker">{formatDayLabel(day.date)}</span>
                    <h2>{formatDateLabel(day.date)}</h2>
                  </div>
                  <CalendarDays size={18} color="#26e2eb" />
                </div>

                <div className="feature-list">
                  {day.events.map((event) => (
                    <div
                      key={event.id}
                      className="feature-list-item"
                      style={{
                        padding: '0.75rem',
                        borderRadius: '0.85rem',
                        border: '1px solid rgba(255,255,255,0.08)',
                        ...getEventStyle(event),
                      }}
                    >
                      <div className="feature-list-top">
                        <div>
                          <strong style={{ textTransform: 'capitalize' }}>{event.utility}</strong>
                          <p style={{ margin: '0.2rem 0 0', fontSize: '.78rem' }}>{event.title}</p>
                        </div>
                        <span className={`feature-badge ${event.severity}`}>{event.badgeLabel}</span>
                      </div>
                      <p>{event.timeRange}</p>
                      <p className="feature-help-text">{event.summary}</p>
                      <p className="feature-help-text">{event.municipality} • {event.meta}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {groupedDates.length === 0 ? (
            <div style={{ marginTop: '1rem' }}>
              <p>No affected dates were found in {monthLabel} for {activeMunicipality}.</p>
            </div>
          ) : null}
        </section>
      </main>

      <AppBottomNav />
    </div>
  );
}
