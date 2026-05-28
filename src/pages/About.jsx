import {
  BellRing,
  MapPinned,
  ShieldCheck,
  Zap,
  Waves,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppTopBar from '../components/AppTopBar';
import './About.css';

const platformHighlights = [
  {
    icon: MapPinned,
    title: 'Track local issues',
    description:
      'See water and electricity problems by area so residents can quickly spot what is stable, reduced, or interrupted.',
  },
  {
    icon: BellRing,
    title: 'Report issues fast',
    description:
      'Submit community reports for leaks, no water, low pressure, power cuts, or flickers to build a clearer picture.',
  },
  {
    icon: ShieldCheck,
    title: 'Get practical support',
    description:
      'Use simple guidance and updates so people know what to do next during service problems.',
  },
];

const movingWords = [
  'water outages',
  'electricity faults',
  'leaks',
  'power cuts',
  'low pressure',
  'community reports',
];

const serviceCards = [
  {
    icon: Waves,
    title: 'Water service reports',
    description:
      'Share leaks, no water, and low-pressure issues quickly from the area where they happen.',
    image: '/assets/pipes_flow.png',
    points: ['Track outages by area', 'Spot leaks sooner', 'Help local response'],
  },
  {
    icon: Zap,
    title: 'Electricity service reports',
    description:
      'Log power cuts, flickers, and faulty lines in the same simple reporting flow.',
    image: '/assets/power_lines.png',
    points: ['Log power issues fast', 'Show repeated faults', 'Keep neighbors informed'],
  },
];

const workflowSteps = [
  {
    step: '1',
    title: 'Residents share what they see',
    description:
      'People report water and electricity issues from their own area using a short form.',
  },
  {
    step: '2',
    title: 'HydroAlert groups the reports',
    description:
      'The platform groups reports by area and issue type so the signal stays easy to read.',
  },
  {
    step: '3',
    title: 'Communities act with better info',
    description:
      'Users can follow updates, check status, and respond more confidently to disruptions.',
  },
];

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="about-page">
      <AppTopBar />

      <main className="about-shell">
        <section className="about-hero">
          <div className="about-hero-copy">
            <span className="about-eyebrow">About HydroAlert</span>
            <h1>HydroAlert helps communities understand and respond to water and electricity service problems.</h1>
            <p>
              HydroAlert is a community-focused platform for tracking outages, reporting faults,
              checking service conditions, and helping people make informed decisions during
              disruption. The goal is simple: make local service information easier to find, easier
              to share, and easier to act on.
            </p>

            <div className="about-floating-words" aria-label="Service topics">
              {movingWords.map((word, index) => (
                <span
                  key={word}
                  className="about-floating-word"
                  style={{ '--delay': `${index * 0.25}s` }}
                >
                  {word}
                </span>
              ))}
            </div>

            <div className="about-stat-row">
              <article className="about-stat-card">
                <strong>24/7</strong>
                <span>support and reporting access</span>
              </article>
              <article className="about-stat-card">
                <strong>Water + Power</strong>
                <span>designed around service disruptions</span>
              </article>
              <article className="about-stat-card">
                <strong>Community</strong>
                <span>powered by local reporting</span>
              </article>
            </div>
          </div>

          <div className="about-hero-visual">
            <img src="/assets/faucet_hero.png" alt="Water flowing from a tap" />
            <div className="about-hero-badge">
              <Waves size={18} />
              <span>Water awareness for every area</span>
            </div>
          </div>
        </section>

        <section className="about-section">
          <div className="about-section-head">
            <span className="about-eyebrow">What The Site Does</span>
            <h2>One place for water and electricity awareness, reporting, and support.</h2>
            <p>
              The site gives residents a clearer picture of what is happening in their area while
              making it easier to submit reports and get help.
            </p>
          </div>

          <div className="about-feature-grid">
            {platformHighlights.map((item) => {
              const Icon = item.icon;

              return (
                <article key={item.title} className="about-feature-card">
                  <div className="about-feature-icon">
                    <Icon size={20} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="about-services-section">
          <div className="about-section-head">
            <span className="about-eyebrow">Service Focus</span>
            <h2>We keep the reports simple, useful, and local.</h2>
            <p>Water and electricity issues are shown in a way that is quick to scan and easy to share.</p>
          </div>

          <div className="about-service-grid">
            {serviceCards.map((item) => {
              const Icon = item.icon;

              return (
                <article key={item.title} className="about-service-card">
                  <div className="about-service-media">
                    <img src={item.image} alt={item.title} />
                  </div>
                  <div className="about-service-copy">
                    <div className="about-feature-icon">
                      <Icon size={20} />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <ul className="about-service-list">
                      {item.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="about-section">
          <div className="about-section-head">
            <span className="about-eyebrow">How It Works</span>
            <h2>HydroAlert turns local reports into useful public awareness.</h2>
          </div>

          <div className="about-workflow-grid">
            {workflowSteps.map((item) => (
              <article key={item.step} className="about-workflow-card">
                <span className="about-workflow-step">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-cta">
          <div className="about-cta-card">
            <span className="about-eyebrow">Use The Platform</span>
            <h2>Check local status, report water and power problems, and help your community stay informed.</h2>
            <p>
              HydroAlert is here to make local service information easier to access and easier to
              share when it matters most.
            </p>
            <div className="about-cta-actions">
              <button type="button" className="about-primary-btn" onClick={() => navigate('/report')}>
                Report An Issue
              </button>
              <button
                type="button"
                className="about-secondary-btn"
                onClick={() => navigate('/support')}
              >
                Contact Support
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
