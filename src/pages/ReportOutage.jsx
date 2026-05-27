import { useEffect, useState } from 'react';
import { ArrowLeft, Clock, Info, MapPin, Send, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppBottomNav from '../components/AppBottomNav';
import { useRealtime } from '../context/RealtimeContext';
import { getAllProvinces, getMunicipalities } from '../data/locationData';
import {
  addOutageTrackerReport,
  addStructuredReport,
  getOutageTrackerReports,
  OUTAGE_TRACKER_UPDATED_EVENT,
} from '../utils/featureStore';
import './ReportOutage.css';

const STATUS_STYLES = {
  Escalated: { label: 'ESCALATED', cls: 'status-red' },
  'Municipality Alerted': { label: 'MUNICIPALITY ALERTED', cls: 'status-cyan' },
  Dispatching: { label: 'DISPATCHING', cls: 'status-cyan' },
  'Awaiting Crew': { label: 'AWAITING CREW', cls: 'status-yellow' },
  Resolved: { label: 'RESOLVED', cls: 'status-green' },
};

export default function ReportOutage() {
  const navigate = useNavigate();
  const { clientId, connectionStatus, publishOutageReport } = useRealtime();
  const provinces = getAllProvinces();

  const [availableMunis, setAvailableMunis] = useState([]);
  const [isFetchingMunis, setIsFetchingMunis] = useState(false);

  const [province, setProvince] = useState('');
  const [municipality, setMunicipality] = useState('');
  const [utilityType, setUtilityType] = useState('Electricity');
  const [area, setArea] = useState('');
  const [street, setStreet] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');
  const [reports, setReports] = useState(getOutageTrackerReports);

  useEffect(() => {
    if (!province) {
      setAvailableMunis([]);
      setMunicipality('');
      return;
    }

    setIsFetchingMunis(true);
    setMunicipality('');
    const timer = setTimeout(() => {
      setAvailableMunis(getMunicipalities(province));
      setIsFetchingMunis(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [province]);

  useEffect(() => {
    const syncReports = () => setReports(getOutageTrackerReports());
    window.addEventListener(OUTAGE_TRACKER_UPDATED_EVENT, syncReports);
    return () => window.removeEventListener(OUTAGE_TRACKER_UPDATED_EVENT, syncReports);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('');

    setTimeout(() => {
      const now = new Date();
      const newId = `HA-${Math.floor(Math.random() * 90000) + 10000}-WO`;
      const reportArea = [area, municipality || province].filter(Boolean).join(', ');
      const communityReport = {
        id: `cr-${Date.now()}`,
        area: reportArea || area,
        waterStatus: utilityType === 'Water' || utilityType === 'Both' ? 'Off' : 'On',
        electricityStatus: utilityType === 'Electricity' || utilityType === 'Both' ? 'Off' : 'On',
        hasPhoto: false,
        verifiedVotes: 1,
        createdAt: now.toLocaleString(),
        createdAtIso: now.toISOString(),
        source: 'outage-report',
        submittedByClientId: clientId,
      };
      const trackerReport = {
        id: newId,
        title: `${utilityType} Outage - ${area}`,
        location: `${area}${street ? `, ${street}` : ''}`,
        status: 'Municipality Alerted',
        communityTag: 'JUST REPORTED',
        timeInfo: 'Logged: just now',
        lastUpdatedIso: now.toISOString(),
        submittedByClientId: clientId,
      };

      addStructuredReport(communityReport);
      addOutageTrackerReport(trackerReport);
      const sentLive = publishOutageReport({
        communityReport,
        trackerReport,
      });

      setReports(getOutageTrackerReports());
      setSubmitStatus(
        sentLive
          ? 'Outage submitted and synced to connected HydroAlert clients.'
          : 'Outage submitted locally. Start the WebSocket server to broadcast updates live.',
      );

      setProvince('');
      setMunicipality('');
      setUtilityType('Electricity');
      setArea('');
      setStreet('');
      setDescription('');
      setIsSubmitting(false);
    }, 1200);
  };

  return (
    <div className="ro-page">
      <div className="ro-bg" aria-hidden="true">
        <img src="/assets/faucet_hero.png" alt="" />
      </div>
      <div className="ro-bg-overlay" aria-hidden="true" />

      <div className="ro-content">
        <button type="button" className="ro-back-btn" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={16} /> Back
        </button>

        <h1 className="ro-title">Outage Reporting Center</h1>
        <p className="ro-subtitle">Submit precise data so municipal teams can dispatch and restore faster.</p>
        <div className={`ro-live-status ro-live-status--${connectionStatus}`}>
          <span className="ro-live-dot" aria-hidden="true" />
          {connectionStatus === 'connected'
            ? 'WebSocket live sync connected'
            : 'WebSocket offline - reports still save locally'}
        </div>

        <form onSubmit={handleSubmit} className="ro-form">
          <div className="ro-row">
            <div className="ro-field">
              <label className="ro-label">Province</label>
              <div className="ro-select-wrap">
                <select className="ro-input ro-select" value={province} onChange={(event) => setProvince(event.target.value)} required>
                  <option value="">Select province...</option>
                  {provinces.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="ro-field">
              <label className="ro-label">Municipality</label>
              <div className="ro-select-wrap">
                <select
                  className="ro-input ro-select"
                  value={municipality}
                  onChange={(event) => setMunicipality(event.target.value)}
                  required
                  disabled={!province || isFetchingMunis}
                >
                  <option value="">{isFetchingMunis ? 'Loading...' : 'Select municipality...'}</option>
                  {availableMunis.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="ro-field">
            <label className="ro-label">Affected Service</label>
            <div className="ro-select-wrap">
              <select
                className="ro-input ro-select"
                value={utilityType}
                onChange={(event) => setUtilityType(event.target.value)}
                required
              >
                <option value="Electricity">Electricity</option>
                <option value="Water">Water</option>
                <option value="Both">Both</option>
              </select>
            </div>
          </div>

          <div className="ro-field">
            <label className="ro-label">Area</label>
            <div className="ro-input-icon">
              <input
                className="ro-input"
                type="text"
                placeholder="e.g. Sundowner"
                value={area}
                onChange={(event) => setArea(event.target.value)}
                required
              />
              <MapPin size={16} className="ro-icon" />
            </div>
          </div>

          <div className="ro-field">
            <label className="ro-label">Street / Ward</label>
            <div className="ro-input-icon">
              <input
                className="ro-input"
                type="text"
                placeholder="e.g. Main Road, Ward 42"
                value={street}
                onChange={(event) => setStreet(event.target.value)}
                required
              />
              <MapPin size={16} className="ro-icon" />
            </div>
          </div>

          <div className="ro-field">
            <label className="ro-label">Issue Description</label>
            <textarea
              className="ro-input ro-textarea"
              placeholder="Describe what happened, how long it has been out, and any visible hazards."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </div>

          <button type="submit" className="ro-submit" disabled={isSubmitting}>
            {isSubmitting ? 'SENDING ALERT...' : 'SUBMIT REPORT'}
            {!isSubmitting && <Send size={18} />}
          </button>
          {submitStatus ? <p className="ro-submit-status">{submitStatus}</p> : null}
        </form>

        <div className="ro-info-card">
          <div className="ro-info-icon">
            <Info size={18} color="#26e2eb" />
          </div>
          <div>
            <h4 className="ro-info-title">Why Full Details Matter</h4>
            <p className="ro-info-text">
              Accurate location, issue type, and notes help dispatch teams prioritize the right response path.
            </p>
          </div>
        </div>

        <div className="ro-tracker">
          <h2 className="ro-tracker-heading">Your Report Tracker</h2>

          {reports.map((report) => {
            const statusMeta = STATUS_STYLES[report.status] || { label: report.status.toUpperCase(), cls: 'status-cyan' };
            return (
              <div key={report.id} className="ro-report-card">
                <div className="ro-card-top">
                  <span className="ro-card-id">{report.id}</span>
                  <span className="ro-card-community">
                    <Users size={12} /> {report.communityTag}
                  </span>
                </div>

                <p className="ro-card-title">{report.title}</p>
                <span className={`ro-status-badge ${statusMeta.cls}`}>{statusMeta.label}</span>
                <div className="ro-card-divider" />

                <div className="ro-card-time">
                  <Clock size={13} />
                  <span>{report.timeInfo}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AppBottomNav active="report" />
    </div>
  );
}
