import { ArrowLeft, Bell, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BannerAd from '../components/BannerAd';
import NativeAdCard from '../components/NativeAdCard';
import AppBottomNav from '../components/AppBottomNav';
import HydroLogo from '../components/HydroLogo';
import { getNationalNotices } from '../data/utilityFeatures';
import { getNoticeSubscriptions, toggleNoticeSubscription } from '../utils/featureStore';
import './FeaturePages.css';

export default function Notices() {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState(getNoticeSubscriptions);

  const notices = useMemo(() => getNationalNotices(), []);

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
          <span className="feature-kicker">National planned outage notices</span>
          <h1>Planned electricity and water notices across metros and municipalities.</h1>
          <p>
            Subscribe locally from this free notice board. Every notice includes a start time, estimated duration, and
            overrun probability so the app stays useful before the outage begins.
          </p>
          <div className="feature-actions">
            <button type="button" className="feature-primary-btn" onClick={() => navigate('/dashboard')}>
              Home → Alerts → Notices
            </button>
            <button type="button" className="feature-secondary-btn" onClick={() => navigate('/calendar')}>
              Open week schedule
            </button>
          </div>
        </section>

        <BannerAd />

        <section className="feature-list">
          {notices.map((notice, index) => (
            <article key={notice.id} className="feature-list-item">
              <div className="feature-list-top">
                <div>
                  <span className="feature-kicker">{notice.utility} notice</span>
                  <h2>{notice.area}</h2>
                </div>
                <span className={`feature-badge ${notice.overrun.toLowerCase()}`}>{notice.overrun} overrun risk</span>
              </div>

              <p>{notice.summary}</p>

              <div className="feature-notice-meta">
                <span className="feature-meta-text">Start: {notice.start}</span>
                <span className="feature-meta-text">Duration: {notice.duration}</span>
                <span className="feature-meta-text">
                  <MapPin size={14} style={{ verticalAlign: 'text-bottom' }} /> {notice.area}
                </span>
              </div>

              <div className="feature-inline-actions">
                <button
                  type="button"
                  className="feature-primary-btn"
                  onClick={() => setSubscriptions(toggleNoticeSubscription(notice.area))}
                >
                  <Bell size={15} />
                  {subscriptions[notice.area] ? 'Subscribed to alerts' : 'Subscribe to alerts'}
                </button>
                <button type="button" className="feature-secondary-btn" onClick={() => navigate('/maps')}>
                  View map context
                </button>
              </div>

              {index === 2 && <NativeAdCard />}
            </article>
          ))}
        </section>
      </main>

      <AppBottomNav />
    </div>
  );
}
