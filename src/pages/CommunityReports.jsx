import { ArrowLeft, Camera, CheckCircle2, ThumbsUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBottomNav from '../components/AppBottomNav';
import BannerAd from '../components/BannerAd';
import HydroLogo from '../components/HydroLogo';
import NativeAdCard from '../components/NativeAdCard';
import { getLocationDetails, getLocationLibrary } from '../data/utilityFeatures';
import { addStructuredReport, getReportVotes, getStructuredReports, upvoteStructuredReport } from '../utils/featureStore';
import './FeaturePages.css';

const WATER_OPTIONS = ['On', 'Low pressure', 'Off'];
const POWER_OPTIONS = ['On', 'Stage 2', 'Stage 3', 'Stage 4', 'Off'];

export default function CommunityReports() {
  const navigate = useNavigate();
  const [locationId, setLocationId] = useState('joburg_home');
  const [waterStatus, setWaterStatus] = useState('Off');
  const [electricityStatus, setElectricityStatus] = useState('Stage 4');
  const [photoPreview, setPhotoPreview] = useState('');
  const [votes, setVotes] = useState(getReportVotes);
  const [reports, setReports] = useState(getStructuredReports);

  const locationOptions = useMemo(() => getLocationLibrary(), []);

  const handleSubmit = (event) => {
    event.preventDefault();
    const location = getLocationDetails(locationId);
    const now = new Date();
    const report = {
      id: `cr-${Date.now()}`,
      locationId,
      area: location.label,
      waterStatus,
      electricityStatus,
      hasPhoto: Boolean(photoPreview),
      verifiedVotes: 1,
      createdAt: now.toLocaleString(),
      createdAtIso: now.toISOString(),
      source: 'community-report',
    };

    addStructuredReport(report);
    setReports(getStructuredReports());
    setPhotoPreview('');
  };

  return (
    <div className="feature-page">
      <header className="feature-topbar">
        <button type="button" className="feature-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </button>
        <span className="feature-brand"><HydroLogo size="small" /></span>
        <button type="button" className="feature-back" onClick={() => navigate('/maps')}>
          Maps
        </button>
      </header>

      <main className="feature-shell">
        <section className="feature-hero">
          <span className="feature-kicker">Structured community verification</span>
          <h1>Reports stay clean, structured, and easy to verify.</h1>
          <p>
            No open chat feed. Users submit only utility status, optional photo support, and the community verifies
            reports with upvotes.
          </p>
        </section>

        <BannerAd />

        <section className="feature-grid two">
          <form className="feature-report-card" onSubmit={handleSubmit}>
            <span className="feature-kicker">Submit structured report</span>
            <h2>Utility status update</h2>

            <div className="feature-form-grid">
              <select className="feature-select" value={locationId} onChange={(event) => setLocationId(event.target.value)}>
                {locationOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>

              <label className="feature-secondary-btn" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <Camera size={15} />
                Optional photo
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      setPhotoPreview(URL.createObjectURL(file));
                    }
                  }}
                />
              </label>
            </div>

            <div>
              <p className="feature-help-text">Water status</p>
              <div className="feature-pill-row">
                {WATER_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`feature-tag-btn ${waterStatus === option ? 'is-active' : ''}`}
                    onClick={() => setWaterStatus(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="feature-help-text">Electricity status</p>
              <div className="feature-pill-row">
                {POWER_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`feature-tag-btn ${electricityStatus === option ? 'is-active' : ''}`}
                    onClick={() => setElectricityStatus(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {photoPreview ? <img src={photoPreview} alt="Report preview" className="feature-photo-preview" /> : null}

            <button type="submit" className="feature-primary-btn">
              <CheckCircle2 size={16} />
              Submit structured report
            </button>
          </form>

          <section className="feature-card">
            <span className="feature-kicker">Verification feed</span>
            <h2>Community reports</h2>
            <div className="feature-list">
              {reports.map((report, index) => (
                <article key={report.id} className="feature-list-item">
                  <div className="feature-report-head">
                    <strong>{report.area}</strong>
                    <span className="feature-meta-text">{report.createdAt}</span>
                  </div>
                  <div className="feature-report-meta">
                    <span className={`feature-badge ${report.waterStatus === 'Off' ? 'critical' : report.waterStatus === 'Low pressure' ? 'watch' : 'stable'}`}>
                      Water: {report.waterStatus}
                    </span>
                    <span className={`feature-badge ${report.electricityStatus === 'On' ? 'stable' : report.electricityStatus === 'Off' ? 'critical' : 'watch'}`}>
                      Power: {report.electricityStatus}
                    </span>
                    <span className="feature-meta-text">{report.hasPhoto ? 'Photo attached' : 'No photo'}</span>
                  </div>
                  <button
                    type="button"
                    className="feature-secondary-btn"
                    onClick={() => setVotes(upvoteStructuredReport(report.id))}
                  >
                    <ThumbsUp size={15} />
                    Verify report ({report.verifiedVotes + (votes[report.id] || 0)})
                  </button>
                  {index === 1 ? <NativeAdCard /> : null}
                </article>
              ))}
            </div>
          </section>
        </section>
      </main>

      <AppBottomNav />
    </div>
  );
}
