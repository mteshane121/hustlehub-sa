import { useState } from 'react';
import { ArrowRight, Globe2 } from 'lucide-react';
import HydroLogo from '../components/HydroLogo';
import { goTo } from '../utils/navigation';
import './Home.css';

const HOME_COPY = {
  en: {
    localeLabel: 'EN',
    tagline: 'Predict. Protect. Provide.',
    titleIntro: 'Integrated Vigilance for',
    titleAccent: 'Water & Power',
    summary:
      "Monitor real-time utility status, track municipal maintenance, and secure your community's vital resources with precision data.",
    getStarted: 'Get Started',
    signIn: 'Sign In',
    footer: 'A community intelligence initiative',
    localeAria: 'Switch language to isiZulu',
  },
  zu: {
    localeLabel: 'ZU',
    tagline: 'Qagela. Vikela. Nikeza.',
    titleIntro: 'Ukuqapha Okuhlakaniphile kwe',
    titleAccent: 'Manzi nogesi',
    summary:
      'Landela isimo sezinsiza ngesikhathi sangempela, ubheke ukulungiswa kukamasipala, futhi uvikele izinsiza zomphakathi wakho ngedatha enembayo.',
    getStarted: 'Qala Manje',
    signIn: 'Ngena',
    footer: 'Uhlelo lobuhlakani bomphakathi',
    localeAria: 'Shintshela esiNgisini',
  },
};

export default function Home() {
  const [locale, setLocale] = useState('en');
  const copy = HOME_COPY[locale];

  const toggleLocale = () => {
    setLocale((current) => (current === 'en' ? 'zu' : 'en'));
  };

  return (
    <div className="hydro-home">
      <div className="hydro-home__backdrop" aria-hidden="true">
        <img src="/assets/pipes_flow.png" alt="" />
      </div>
      <div className="hydro-home__overlay" aria-hidden="true" />
      <div className="hydro-home__glow hydro-home__glow--top" aria-hidden="true" />
      <div className="hydro-home__glow hydro-home__glow--bottom" aria-hidden="true" />

      <main className="hydro-home__content">
        <header className="hydro-home__topbar">
          <button
            type="button"
            className="hydro-home__brand"
            onClick={() => goTo('/')}
          >
            <HydroLogo size="small" />
            <span className="hydro-home__brand-tagline">{copy.tagline}</span>
          </button>

          <button
            type="button"
            className="hydro-home__locale"
            aria-label={copy.localeAria}
            onClick={toggleLocale}
          >
            <Globe2 size={20} strokeWidth={2} />
            <span className="hydro-home__locale-label">{copy.localeLabel}</span>
          </button>
        </header>

        <section className="hydro-home__hero" aria-label="Authentication actions">
          <div className="hydro-home__centerpiece">
            <div className="hydro-home__logo-stack" aria-hidden="true">
              <HydroLogo size="large" />
            </div>

            <div className="hydro-home__message">
              <h1 className="hydro-home__title">
                <span>{copy.titleIntro}</span>
                <span className="hydro-home__title-accent">{copy.titleAccent}</span>
              </h1>
              <p className="hydro-home__summary">{copy.summary}</p>
            </div>
          </div>

          <div className="hydro-home__actions">
            <button
              type="button"
              className="hydro-home__cta hydro-home__cta--primary"
              onClick={() => goTo('/signup')}
            >
              <span>{copy.getStarted}</span>
              <ArrowRight size={24} strokeWidth={2.4} />
            </button>
            <button
              type="button"
              className="hydro-home__cta hydro-home__cta--secondary"
              onClick={() => goTo('/login')}
            >
              <span>{copy.signIn}</span>
            </button>
          </div>
        </section>

        <footer className="hydro-home__footer">
          <p className="hydro-home__footer-copy">{copy.footer}</p>
        </footer>
      </main>
    </div>
  );
}
