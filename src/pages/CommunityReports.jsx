import { Camera, CheckCircle2, Link2, MessageSquare, Reply, ThumbsUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppBottomNav from '../components/AppBottomNav';
import AppTopBar from '../components/AppTopBar';
import BannerAd from '../components/BannerAd';
import NativeAdCard from '../components/NativeAdCard';
import { useRealtime } from '../context/RealtimeContext';
import { getLocationDetails, getLocationLibrary } from '../data/utilityFeatures';
import {
  addStructuredReport,
  COMMUNITY_REPORTS_UPDATED_EVENT,
  getReportVotes,
  getStructuredReports,
  upvoteStructuredReport,
} from '../utils/featureStore';
import './FeaturePages.css';

const WATER_OPTIONS = ['On', 'Low pressure', 'Off'];
const POWER_OPTIONS = ['On', 'Stage 2', 'Stage 3', 'Stage 4', 'Off'];

function getReportComment(report) {
  return (
    report.comment ||
    report.description ||
    report.notes ||
    `Water is ${String(report.waterStatus || 'unknown').toLowerCase()} and power is ${String(report.electricityStatus || 'unknown').toLowerCase()} in ${report.area}.`
  );
}

function getReportResponse(report) {
  if (report.waterStatus === 'Off' || report.electricityStatus === 'Off') {
    return 'HydroAlert logged this as an active outage report. Customers nearby can follow the map, verify the report, or contact support for help.';
  }

  if (String(report.waterStatus || '').toLowerCase().includes('pressure') || String(report.electricityStatus || '').toLowerCase().includes('stage')) {
    return 'HydroAlert marked this as a watch update. The community can keep confirming changes until the service is stable.';
  }

  return 'HydroAlert recorded this update as stable community feedback for the area.';
}

export default function CommunityReports() {
  const { clientId, connectionStatus, publishCommunityReport } = useRealtime();
  const [locationId, setLocationId] = useState('joburg_home');
  const [waterStatus, setWaterStatus] = useState('Off');
  const [electricityStatus, setElectricityStatus] = useState('Stage 4');
  const [communityComment, setCommunityComment] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [votes, setVotes] = useState(getReportVotes);
  const [reports, setReports] = useState(getStructuredReports);
  const [submitStatus, setSubmitStatus] = useState('');

  const locationOptions = useMemo(() => getLocationLibrary(), []);

  useEffect(() => {
    const syncReports = () => {
      setReports(getStructuredReports());
      setVotes(getReportVotes());
    };

    window.addEventListener(COMMUNITY_REPORTS_UPDATED_EVENT, syncReports);
    return () => window.removeEventListener(COMMUNITY_REPORTS_UPDATED_EVENT, syncReports);
  }, []);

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
      comment: communityComment.trim(),
      hasPhoto: Boolean(photoPreview),
      verifiedVotes: 1,
      createdAt: now.toLocaleString(),
      createdAtIso: now.toISOString(),
      source: 'community-report',
      submittedByClientId: clientId,
    };

    addStructuredReport(report);
    const sentLive = publishCommunityReport(report);
    setReports(getStructuredReports());
    setSubmitStatus(
      sentLive
        ? 'Report submitted and broadcast to connected HydroAlert clients.'
        : 'Report submitted locally. Live sync will resume when the WebSocket server is connected.',
    );
    setCommunityComment('');
    setPhotoPreview('');
  };

  return (
    <div className="feature-page">
      <AppTopBar />

      <main className="feature-shell">
        <section className="feature-hero">
          <span className="feature-kicker">Community reports</span>
          <h1>Customer updates and responses.</h1>
          <p>View local reports, customer comments, HydroAlert responses, and follow-up links.</p>
          <div className={`feature-live-status feature-live-status--${connectionStatus}`}>
            <span className="feature-live-dot" aria-hidden="true" />
            {connectionStatus === 'connected'
              ? 'WebSocket live sync connected'
              : 'WebSocket offline - local mode still works'}
          </div>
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

            <label>
              <span className="feature-help-text">Community comment</span>
              <textarea
                className="feature-input feature-textarea"
                value={communityComment}
                onChange={(event) => setCommunityComment(event.target.value)}
                placeholder="Leave a short update for people nearby..."
              />
            </label>

            {photoPreview ? <img src={photoPreview} alt="Report preview" className="feature-photo-preview" /> : null}

            <button type="submit" className="feature-primary-btn">
              <CheckCircle2 size={16} />
              Submit structured report
            </button>
            {submitStatus ? <p className="feature-live-copy">{submitStatus}</p> : null}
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
                  <p className="feature-help-text">{getReportComment(report)}</p>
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

        <section className="feature-card">
          <div className="feature-card-head">
            <div>
              <span className="feature-kicker">Customer communications</span>
              <h2>Messages, responses, and links</h2>
            </div>
            <MessageSquare size={18} color="#26e2eb" />
          </div>

          <div className="feature-communication-list">
            {reports.map((report) => (
              <article key={`communication-${report.id}`} className="feature-communication-card">
                <div className="feature-report-head">
                  <strong>{report.area}</strong>
                  <span className="feature-meta-text">{report.createdAt}</span>
                </div>

                <div className="feature-communication-row">
                  <MessageSquare size={16} />
                  <div>
                    <span>Customer message</span>
                    <p>{getReportComment(report)}</p>
                  </div>
                </div>

                <div className="feature-communication-row response">
                  <Reply size={16} />
                  <div>
                    <span>Response</span>
                    <p>{getReportResponse(report)}</p>
                  </div>
                </div>

                <div className="feature-communication-links">
                  <Link to="/maps" className="feature-communication-link">
                    <Link2 size={14} />
                    View map
                  </Link>
                  <Link to="/support" className="feature-communication-link">
                    <Link2 size={14} />
                    Support
                  </Link>
                  <Link to="/report" className="feature-communication-link">
                    <Link2 size={14} />
                    Follow up
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <AppBottomNav />
    </div>
  );
}
