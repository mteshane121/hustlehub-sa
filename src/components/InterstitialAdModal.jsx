import { useMemo, useState } from 'react';
import { buildAdInventory } from '../data/utilityFeatures';
import './AppMonetization.css';

export default function InterstitialAdModal({ kind = 'maps' }) {
  const [visible, setVisible] = useState(true);

  const config = useMemo(() => {
    const ads = buildAdInventory();
    return kind === 'analytics' ? ads.interstitialAnalytics : ads.interstitialMaps;
  }, [kind]);

  if (!visible) {
    return null;
  }

  return (
    <div className="app-interstitial-overlay" role="dialog" aria-modal="true" aria-label="Sponsored interstitial">
      <div className="app-interstitial-card">
        <small>Sponsored</small>
        <strong>{config.title}</strong>
        <p>{config.body}</p>
        <div className="app-interstitial-actions">
          <button type="button" className="app-interstitial-skip" onClick={() => setVisible(false)}>
            Skip
          </button>
          <button type="button" className="app-interstitial-continue" onClick={() => setVisible(false)}>
            {config.cta}
          </button>
        </div>
      </div>
    </div>
  );
}
