import { ArrowLeft, CalendarDays, MapPin } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppBottomNav from '../components/AppBottomNav';
import BannerAd from '../components/BannerAd';
import HydroLogo from '../components/HydroLogo';
import ShareStatusButton from '../components/ShareStatusButton';
import { getLocationDetails } from '../data/utilityFeatures';
import { getSavedLocations } from '../utils/featureStore';
import './FeaturePages.css';

function getBlockStyle(outage) {
  if (outage.utility === 'water') {
    return { background: 'linear-gradient(90deg, rgba(38,226,235,0.22), rgba(38,226,235,0.08))', borderColor: 'rgba(38,226,235,0.3)' };
  }

  return { background: 'linear-gradient(90deg, rgba(251,191,36,0.22), rgba(251,191,36,0.08))', borderColor: 'rgba(251,191,36,0.3)' };
}

export default function Calendar() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const savedLocations = getSavedLocations();
  const activeId = searchParams.get('location') || savedLocations[0]?.id || 'joburg_home';
  const location = getLocationDetails(activeId);

  return (
    <div className="feature-page">
      <header className="feature-topbar">
        <button type="button" className="feature-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </button>
        <span className="feature-brand"><HydroLogo size="small" /></span>
        <select className="feature-select" value={activeId} onChange={(event) => setSearchParams({ location: event.target.value })}>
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
          <span className="feature-kicker">7-day unified outage calendar</span>
          <h1>Week view for {location.nickname}: {location.label}</h1>
          <p>
            Electricity and water outage blocks are overlaid in a single seven-day timeline so a saved location can be
            understood at a glance on mobile and laptop.
          </p>
          <div className="feature-actions">
            <button type="button" className="feature-primary-btn" onClick={() => navigate('/maps', { state: { showInterstitial: false } })}>
              Open outage maps
            </button>
            <ShareStatusButton text={location.shareCard} />
          </div>
        </section>

        <BannerAd />

        <section className="feature-card">
          <div className="feature-card-head">
            <div>
              <span className="feature-kicker">Location schedule</span>
              <h2>Weekly blocks</h2>
            </div>
            <span className="feature-meta-text">
              <MapPin size={14} style={{ verticalAlign: 'text-bottom' }} /> {location.metro}
            </span>
          </div>

          <div className="feature-grid three">
            {location.weekView.map((day) => (
              <article key={`${day.day}-${day.date}`} className="feature-list-item">
                <div className="feature-list-top">
                  <div>
                    <span className="feature-kicker">{day.day}</span>
                    <h2>{day.date}</h2>
                  </div>
                  <CalendarDays size={18} color="#26e2eb" />
                </div>

                {day.outages.length === 0 ? (
                  <p>No planned outage blocks for this day.</p>
                ) : (
                  <div className="feature-list">
                    {day.outages.map((outage) => (
                      <div
                        key={`${outage.utility}-${outage.start}-${outage.end}`}
                        className="feature-list-item"
                        style={{
                          padding: '0.75rem',
                          borderRadius: '0.85rem',
                          border: '1px solid rgba(255,255,255,0.08)',
                          ...getBlockStyle(outage),
                        }}
                      >
                        <div className="feature-list-top">
                          <strong style={{ textTransform: 'capitalize' }}>{outage.utility}</strong>
                          <span className={`feature-badge ${outage.severity}`}>{outage.severity}</span>
                        </div>
                        <p>
                          {outage.start} - {outage.end}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>

      <AppBottomNav />
    </div>
  );
}
