import { buildAdInventory } from '../data/utilityFeatures';
import { useNavigate } from 'react-router-dom';
import './AppMonetization.css';

export default function BannerAd() {
  const navigate = useNavigate();
  const banner = buildAdInventory().banner;

  return (
    <section className="app-banner-ad" aria-label="Sponsored banner">
      <div className="app-ad-copy">
        <small>Sponsored</small>
        <strong>{banner.title}</strong>
        <p>{banner.body}</p>
      </div>
      <button
        type="button"
        className="app-ad-cta"
        onClick={() => navigate('/support#contact')}
      >
        {banner.cta}
      </button>
    </section>
  );
}
