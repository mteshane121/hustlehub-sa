import {
  ArrowLeft,
  BellRing,
  Droplets,
  MapPinned,
  ShieldCheck,
  Waves,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './About.css';

const platformHighlights = [
  {
    icon: MapPinned,
    title: 'Track local outages',
    description:
      'Check water conditions by area so residents can quickly see where supply is stable, reduced, or interrupted.',
  },
  {
    icon: BellRing,
    title: 'Report issues fast',
    description:
      'Submit community reports for leaks, no water, or low pressure to help build a clearer picture of what is happening on the ground.',
  },
  {
    icon: ShieldCheck,
    title: 'Get practical support',
    description:
      'Use support tools, quick lookup, and guided help so people know what to do next during water service problems.',
  },
];

const waterReasons = [
  'Water interruptions affect homes, schools, clinics, and local businesses immediately.',
  'Early reporting helps communities respond faster to leaks, outages, and low-pressure incidents.',
  'Better visibility helps people plan around disruption and reduce waste during supply problems.',
];

const workflowSteps = [
  {
    step: '1',
    title: 'Residents report what they see',
    description:
      'People can share outages, low pressure, and visible leaks from their own area using the reporting tools on the site.',
  },
  {
    step: '2',
    title: 'HydroAlert organizes the signal',
    description:
      'The platform groups reports by area and type so the community gets a cleaner, easier-to-understand picture of service conditions.',
  },
  {
    step: '3',
    title: 'Communities act with better information',
    description:
      'Users can monitor status, follow updates, and use support resources to respond more confidently to water disruptions.',
  },
];

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="about-page">
      <header className="about-topbar">
        <div className="about-topbar-inner">
          <div className="about-topbar-left">
            <button type="button" className="about-back-btn" onClick={() => navigate(-1)}>
              <ArrowLeft size={18} />
              Back
            </button>
            <button type="button" className="about-brand" onClick={() => navigate('/dashboard')}>
              <Droplets size={20} />
              <span>HydroAlert</span>
            </button>
          </div>

          <button type="button" className="about-topbar-btn" onClick={() => navigate('/report')}>
            Report Water Issue
          </button>
        </div>
      </header>

      <main className="about-shell">
        <section className="about-hero">
          <div className="about-hero-copy">
            <span className="about-eyebrow">About HydroAlert</span>
            <h1>HydroAlert helps communities understand and respond to water service problems.</h1>
            <p>
              HydroAlert is a community-focused platform for tracking water outages, reporting leaks,
              checking service conditions, and helping people make informed decisions during
              disruption. The goal is simple: make water information easier to find, easier to
              share, and easier to act on.
            </p>

            <div className="about-stat-row">
              <article className="about-stat-card">
                <strong>24/7</strong>
                <span>support and reporting access</span>
              </article>
              <article className="about-stat-card">
                <strong>Water-first</strong>
                <span>designed around real outage needs</span>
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
            <h2>One place for outage awareness, reporting, and support.</h2>
            <p>
              The site is built to give residents a clearer picture of what is happening with water
              supply in their area while also making it easier to submit reports and get help.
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

        <section className="about-water-section">
          <div className="about-water-visual">
            <img src="/assets/pipes_flow.png" alt="Water pipeline infrastructure" />
          </div>

          <div className="about-water-copy">
            <span className="about-eyebrow">Why Water Matters</span>
            <h2>The platform is centered on water because reliable water access is essential.</h2>
            <p>
              Water problems affect daily life immediately. A burst pipe, prolonged outage, or low
              pressure issue can disrupt hygiene, cooking, schooling, healthcare, and small
              businesses. HydroAlert is designed to make those issues visible sooner so people can
              prepare, respond, and share what is happening locally.
            </p>

            <ul className="about-water-list">
              {waterReasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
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
            <h2>Check local status, report water problems, and help your community stay informed.</h2>
            <p>
              HydroAlert is here to make water-related information easier to access and easier to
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
