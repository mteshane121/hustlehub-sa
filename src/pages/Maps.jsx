import { ArrowLeft, Droplets, Layers3, MapPinned, Zap } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import AppBottomNav from '../components/AppBottomNav';
import HydroLogo from '../components/HydroLogo';
import InterstitialAdModal from '../components/InterstitialAdModal';
import ShareStatusButton from '../components/ShareStatusButton';
import { getLocationDetails } from '../data/utilityFeatures';
import { getSavedLocations } from '../utils/featureStore';
import './FeaturePages.css';

function mapPinsForMode(mode, details) {
  return mode === 'water' ? details.nearbyWater : details.nearbyPower;
}

export default function Maps() {
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const savedLocations = getSavedLocations();
  const activeId = searchParams.get('location') || savedLocations[0]?.id || 'joburg_home';
  const mode = searchParams.get('mode') || 'water';
  const style = searchParams.get('style') || 'standard';
  const details = getLocationDetails(activeId);
  const pins = mapPinsForMode(mode, details);

  return (
    <div className="feature-page">
      {routeLocation.state?.showInterstitial && !routeLocation.state?.emergency ? (
        <InterstitialAdModal kind="maps" />
      ) : null}

      <header className="feature-topbar">
        <button type="button" className="feature-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </button>
        <span className="feature-brand"><HydroLogo size="small" /></span>
        <select
          className="feature-select"
          value={activeId}
          onChange={(event) => setSearchParams({ location: event.target.value, mode, style })}
        >
          {savedLocations.map((item) => {
            const option = getLocationDetails(item.id);
            return (
              <option key={item.id} value={item.id}>
                {option.nickname}: {option.label}
              </option>
            );
          })}
        </select>
      </header>

      <main className="feature-shell">
        <section className="feature-hero">
          <span className="feature-kicker">Nearby resources and infrastructure map</span>
          <h1>
            {mode === 'water' ? 'Find Water Near Me' : 'Find Electricity Near Me'} for {details.label}
          </h1>
          <p>
            Switch between standard and satellite-style map views and overlay outage zones, pipelines, and substations
            where available. Ads are intentionally excluded during active emergency navigation.
          </p>
          <div className="feature-actions">
            <button
              type="button"
              className="feature-primary-btn"
              onClick={() => setSearchParams({ location: activeId, mode: 'water', style })}
            >
              <Droplets size={16} />
              Water map
            </button>
            <button
              type="button"
              className="feature-secondary-btn"
              onClick={() => setSearchParams({ location: activeId, mode: 'power', style })}
            >
              <Zap size={16} />
              Power map
            </button>
            <button
              type="button"
              className="feature-secondary-btn"
              onClick={() => setSearchParams({ location: activeId, mode, style: style === 'standard' ? 'satellite' : 'standard' })}
            >
              <Layers3 size={16} />
              {style === 'standard' ? 'Satellite view' : 'Standard view'}
            </button>
          </div>
        </section>

        <section className="feature-map-panel">
          <div className="feature-map-toolbar">
            <div>
              <span className="feature-kicker">Live map intelligence</span>
              <h2>{mode === 'water' ? 'Water source map' : 'Electricity availability map'}</h2>
            </div>
            <span className="feature-badge confirmed">{style}</span>
          </div>

          <div className={`feature-map-canvas ${style === 'satellite' ? 'satellite' : ''}`}>
            <div className="feature-map-overlay">
              <div className="feature-map-line horizontal" />
              <div className="feature-map-line vertical" />
              <div className="feature-map-ring" />
            </div>

            {pins.map((pin) => (
              <div
                key={pin.id}
                className={`feature-map-pin ${pin.status}`}
                style={{ top: pin.top, left: pin.left }}
                title={`${pin.name} - ${pin.distance}`}
              >
                {mode === 'water' ? <Droplets size={16} /> : <Zap size={16} />}
              </div>
            ))}
          </div>
        </section>

        <section className="feature-grid two">
          <article className="feature-card">
            <span className="feature-kicker">Resource pins</span>
            <h2>Nearby places that still work</h2>
            <div className="feature-list">
              {pins.map((pin) => (
                <div key={pin.id} className="feature-list-item">
                  <div className="feature-list-top">
                    <strong>{pin.name}</strong>
                    <span className={`feature-badge ${pin.status}`}>{pin.status}</span>
                  </div>
                  <p>
                    {pin.type} • {pin.distance} • {pin.hours}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <article className="feature-card">
            <span className="feature-kicker">Infrastructure overlay</span>
            <h2>Zones and systems</h2>
            <div className="feature-list">
              <div className="feature-list-item">
                <div className="feature-list-top">
                  <strong>Outage zones</strong>
                  <MapPinned size={16} color="#26e2eb" />
                </div>
                <p>{details.infrastructure.outageZones.join(', ') || 'No overlay available.'}</p>
              </div>
              <div className="feature-list-item">
                <div className="feature-list-top">
                  <strong>Affected pipelines</strong>
                  <Droplets size={16} color="#26e2eb" />
                </div>
                <p>{details.infrastructure.pipelines.join(', ') || 'No pipeline overlay available.'}</p>
              </div>
              <div className="feature-list-item">
                <div className="feature-list-top">
                  <strong>Substation areas</strong>
                  <Zap size={16} color="#fbbf24" />
                </div>
                <p>{details.infrastructure.substations.join(', ') || 'No substation overlay available.'}</p>
              </div>
            </div>
            <div className="feature-inline-actions">
              <button type="button" className="feature-secondary-btn" onClick={() => navigate('/community-reports')}>
                Community reports
              </button>
              <ShareStatusButton
                text={details.shareCard}
                className="feature-share-slot"
                buttonClassName="feature-secondary-btn feature-share-cta"
              />
            </div>
          </article>
        </section>
      </main>

      <AppBottomNav />
    </div>
  );
}
