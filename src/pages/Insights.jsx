import { BrainCircuit, Sparkles } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppBottomNav from '../components/AppBottomNav';
import AppTopBar from '../components/AppTopBar';
import BannerAd from '../components/BannerAd';
import { getLocationDetails } from '../data/utilityFeatures';
import { getSavedLocations } from '../utils/featureStore';
import './FeaturePages.css';

export default function Insights() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const savedLocations = getSavedLocations();
  const activeId = searchParams.get('location') || savedLocations[0]?.id || 'joburg_home';
  const details = getLocationDetails(activeId);

  return (
    <div className="feature-page">
      <AppTopBar />

      <main className="feature-shell">
        <section className="feature-hero">
          <span className="feature-kicker">Cross-utility correlation engine</span>
          <h1>Patterns between water and electricity for {details.label}</h1>
          <p>
            These insight cards surface repeating utility relationships in each area, including how often water
            disruptions trail electricity outages and how restoration timing differs by corridor.
          </p>
          <label>
            <span className="feature-kicker" style={{ display: 'block', marginBottom: '.45rem' }}>Tracked location</span>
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
          </label>
        </section>

        <BannerAd />

        <section className="feature-list">
          {details.insights.map((insight) => (
            <article key={insight.id} className="feature-list-item">
              <div className="feature-list-top">
                <div>
                  <span className="feature-kicker">Insight card</span>
                  <h2>{insight.title}</h2>
                </div>
                <BrainCircuit size={18} color="#26e2eb" />
              </div>
              <p>{insight.body}</p>
              <div className="feature-inline-actions">
                <span className={`feature-badge ${insight.confidence.toLowerCase()}`}>{insight.confidence} confidence</span>
                <button type="button" className="feature-secondary-btn" onClick={() => navigate('/stats')}>
                  <Sparkles size={15} />
                  Back to stats
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>

      <AppBottomNav />
    </div>
  );
}
