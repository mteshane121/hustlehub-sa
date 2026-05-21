import { ArrowRight, Droplets, ShieldCheck, Zap } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Intro.css';

const SLIDES = [
  {
    id: 'water',
    kicker: 'Water Intelligence',
    title: 'Know when water goes off before it disrupts your day.',
    body:
      'HydroAlert gives people planned water notices, outage timing, pressure warnings, and nearby water-source information when supply is off.',
    points: [
      'Planned and unplanned water outage notices',
      'Nearby boreholes, JoJo tanks, springs, and fill points',
      'Community-verified water availability signals',
    ],
    Icon: Droplets,
  },
  {
    id: 'power',
    kicker: 'Electricity Intelligence',
    title: 'Track load-shedding, outages, and places where power still works.',
    body:
      'See electricity status, week-view schedules, outage history, and nearby generator-backed places like petrol stations, malls, cafes, and work hubs.',
    points: [
      'Electricity stage and outage schedule visibility',
      'Nearby power-on places during outages',
      'Area analytics and cross-utility insight cards',
    ],
    Icon: Zap,
  },
];

export default function Intro() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const Icon = slide.Icon;

  const handleNext = () => {
    if (index < SLIDES.length - 1) {
      setIndex((value) => value + 1);
      return;
    }

    localStorage.setItem('hydro_onboarding_complete', 'true');
    navigate('/welcome');
  };

  return (
    <div className="intro-page">
      <div className="intro-bg" aria-hidden="true">
        <img src="/assets/pipes_flow.png" alt="" />
      </div>
      <div className="intro-overlay" aria-hidden="true" />

      <main className="intro-shell">
        <section className="intro-card">
          <div className="intro-badge">
            <ShieldCheck size={14} />
            <span>{slide.kicker}</span>
          </div>

          <div className="intro-icon">
            <Icon size={36} />
          </div>

          <h1>{slide.title}</h1>
          <p>{slide.body}</p>

          <div className="intro-points">
            {slide.points.map((point) => (
              <article key={point} className="intro-point">
                <span className="intro-point-dot" />
                <span>{point}</span>
              </article>
            ))}
          </div>

          <div className="intro-footer">
            <div className="intro-progress" aria-label={`Slide ${index + 1} of ${SLIDES.length}`}>
              {SLIDES.map((item, itemIndex) => (
                <span key={item.id} className={`intro-progress-dot ${itemIndex === index ? 'is-active' : ''}`} />
              ))}
            </div>

            <button type="button" className="intro-next-btn" onClick={handleNext}>
              Next
              <ArrowRight size={16} />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
