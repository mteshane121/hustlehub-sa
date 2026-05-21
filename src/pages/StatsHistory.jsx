import { ArrowLeft, BarChart3, TrendingUp } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import AppBottomNav from '../components/AppBottomNav';
import BannerAd from '../components/BannerAd';
import HydroLogo from '../components/HydroLogo';
import InterstitialAdModal from '../components/InterstitialAdModal';
import NativeAdCard from '../components/NativeAdCard';
import ShareStatusButton from '../components/ShareStatusButton';
import { getLocationDetails } from '../data/utilityFeatures';
import { getSavedLocations } from '../utils/featureStore';
import './FeaturePages.css';

export default function StatsHistory() {
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const savedLocations = getSavedLocations();
  const activeId = searchParams.get('location') || savedLocations[0]?.id || 'joburg_home';
  const details = getLocationDetails(activeId);
  const stats = details.stats;

  return (
    <div className="feature-page">
      {routeLocation.state?.showInterstitial ? <InterstitialAdModal kind="analytics" /> : null}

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
          <span className="feature-kicker">Outage analytics and history</span>
          <h1>Year-at-a-glance reliability for {details.label}</h1>
          <p>
            Compare suburb performance with the metro average, review total hours lost, and surface trends that explain
            where the worst months are hitting.
          </p>
          <div className="feature-actions">
            <button type="button" className="feature-primary-btn" onClick={() => navigate('/insights')}>
              Open correlation insights
            </button>
            <ShareStatusButton text={details.shareCard} />
          </div>
        </section>

        <BannerAd />

        <section className="feature-stats-grid">
          <article className="feature-stats-card">
            <span className="feature-kicker">Total hours lost</span>
            <strong>{stats.totalHoursLost}h</strong>
            <p>Combined electricity and water disruption across the last 12 months.</p>
          </article>
          <article className="feature-stats-card">
            <span className="feature-kicker">Metro average</span>
            <strong>{stats.metroAverageHours}h</strong>
            <p>Your suburb versus metro average difference: {stats.totalHoursLost - stats.metroAverageHours}h.</p>
          </article>
          <article className="feature-stats-card">
            <span className="feature-kicker">Worst months</span>
            <strong>{stats.worstMonths[0]}</strong>
            <p>{stats.worstMonths.join(', ')}</p>
          </article>
        </section>

        <section className="feature-grid two">
          <article className="feature-card">
            <div className="feature-card-head">
              <div>
                <span className="feature-kicker">Weekly trends</span>
                <h2>Recent weekly outage intensity</h2>
              </div>
              <TrendingUp size={18} color="#26e2eb" />
            </div>
            <div className="feature-bar-chart">
              {stats.weeklyTrend.map((value, index) => (
                <div key={`${value}-${index}`} className="feature-bar-col">
                  <div className="feature-bar" style={{ height: `${value * 8}px` }} />
                  <span>W{index + 1}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="feature-card">
            <div className="feature-card-head">
              <div>
                <span className="feature-kicker">Utility split</span>
                <h2>Water vs electricity</h2>
              </div>
              <BarChart3 size={18} color="#26e2eb" />
            </div>
            <div className="feature-grid two">
              <div className="feature-mini-stat">
                <strong>{stats.waterHours}h</strong>
                <p>Water outage hours</p>
              </div>
              <div className="feature-mini-stat">
                <strong>{stats.powerHours}h</strong>
                <p>Electricity outage hours</p>
              </div>
            </div>
            <NativeAdCard />
          </article>
        </section>

        <section className="feature-widget-preview">
          <span className="feature-kicker">Android widget concept</span>
          <h2>2x1 glance widget preview</h2>
          <p>
            Real Android widgets need a native build, but the app preview below defines the exact glance state you
            asked for.
          </p>
          <div className="feature-grid two">
            <div className="feature-mini-stat">
              <strong>{details.electricity.stage}</strong>
              <p>OFF until {details.electricity.eta}</p>
            </div>
            <div className="feature-mini-stat">
              <strong>{details.water.status}</strong>
              <p>Water status</p>
            </div>
          </div>
        </section>
      </main>

      <AppBottomNav />
    </div>
  );
}
