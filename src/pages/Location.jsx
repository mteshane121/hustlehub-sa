import React, { useMemo, useState, useEffect } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, TriangleAlert, Navigation, Loader, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAllProvinces, getMunicipalities, getAreas, getStreets } from '../data/locationData';
import HydroLogo from '../components/HydroLogo';

const OUTAGE_DATA = [
  { id: 'WW-2041', street: 'Paul Kruger Street',      area: 'Pretoria Central',  municipality: 'City of Tshwane',                    province: 'Gauteng',         reportType: 'Total Outage', durationBucket: '1-24 Hours', outageStart: '16 Apr 2026, 08:00', expectedRestore: '16 Apr 2026, 18:30', status: 'Scheduled' },
  { id: 'WW-2087', street: 'Vilakazi Street',          area: 'Soweto East',       municipality: 'City of Johannesburg',               province: 'Gauteng',         reportType: 'Low Pressure', durationBucket: '2+ Days',    outageStart: '13 Apr 2026, 16:40', expectedRestore: '16 Apr 2026, 11:00', status: 'In Progress' },
  { id: 'WW-2110', street: 'Kensington Drive (Ward 36)',area: 'Durban North',     municipality: 'eThekwini Metropolitan Municipality', province: 'KwaZulu-Natal',   reportType: 'Total Outage', durationBucket: 'Scheduled',  outageStart: '15 Apr 2026, 09:00', expectedRestore: '15 Apr 2026, 17:00', status: 'Planned Maintenance' },
  { id: 'WW-2142', street: 'Thabo Mbeki Street',       area: 'Polokwane CBD',    municipality: 'Polokwane Local Municipality',       province: 'Limpopo',         reportType: 'Leak',         durationBucket: '1-24 Hours', outageStart: '14 Apr 2026, 06:10', expectedRestore: '14 Apr 2026, 14:30', status: 'Repair Underway' },
  { id: 'WW-2168', street: 'Nelson Mandela Drive',     area: 'Mthatha Central',  municipality: 'King Sabata Dalindyebo Municipality', province: 'Eastern Cape',    reportType: 'Low Pressure', durationBucket: '1-24 Hours', outageStart: '15 Apr 2026, 07:45', expectedRestore: '15 Apr 2026, 21:00', status: 'In Progress' },
  { id: 'WW-2203', street: 'Nelson Mandela Drive',     area: 'Bloemfontein West', municipality: 'Mangaung Metropolitan Municipality', province: 'Free State',     reportType: 'Total Outage', durationBucket: '2+ Days',    outageStart: '14 Apr 2026, 03:10', expectedRestore: '16 Apr 2026, 13:00', status: 'Repair Underway' },
  { id: 'WW-2311', street: 'Long Street',              area: 'Cape Town Metro',   municipality: 'City of Cape Town',                  province: 'Western Cape',    reportType: 'Leak',         durationBucket: 'Scheduled',  outageStart: '17 Apr 2026, 09:00', expectedRestore: '17 Apr 2026, 16:00', status: 'Planned Maintenance' },
];

const STATUS_COLORS = {
  'Scheduled':          { bg: 'rgba(59,130,246,0.15)', color: '#93c5fd', border: 'rgba(59,130,246,0.3)' },
  'In Progress':        { bg: 'rgba(249,115,22,0.15)', color: '#fdba74', border: 'rgba(249,115,22,0.3)' },
  'Planned Maintenance':{ bg: 'rgba(168,85,247,0.15)', color: '#d8b4fe', border: 'rgba(168,85,247,0.3)' },
  'Repair Underway':    { bg: 'rgba(234,179,8,0.15)',  color: '#fde047', border: 'rgba(234,179,8,0.3)'  },
  'Escalated':          { bg: 'rgba(239,68,68,0.15)',  color: '#fca5a5', border: 'rgba(239,68,68,0.3)'  },
};

const typeOptions = ['All', 'Total Outage', 'Low Pressure', 'Leak'];

// Free-text search across all outage fields
function fuzzyMatch(item, query) {
  if (!query.trim()) return true;
  const normalizedQuery = query.toLowerCase().replace(/[^\w\s]/g, ' ');
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const haystack = [item.street, item.area, item.municipality, item.province].join(' ').toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

export default function Location() {
  const navigate = useNavigate();

  // ── GPS location ──
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsLabel, setGpsLabel]     = useState(null);
  const [gpsError, setGpsError]     = useState(null);

  // ── Cascading dropdowns ──
  const [province,     setProvince]     = useState('All');
  const [municipality, setMunicipality] = useState('All');
  const [area,         setArea]         = useState('All');
  const [street,       setStreet]       = useState('All');
  const [reportType,   setReportType]   = useState('All');

  const [availableMunis,   setAvailableMunis]   = useState([]);
  const [availableAreas,   setAvailableAreas]   = useState([]);
  const [availableStreets, setAvailableStreets] = useState([]);

  // ── Free-text search ──
  const [searchQuery, setSearchQuery] = useState('');
  useEffect(() => {
    if (province === 'All') { setAvailableMunis([]); setMunicipality('All'); return; }
    setAvailableMunis(['All', ...getMunicipalities(province)]);
    setMunicipality('All');
  }, [province]);

  useEffect(() => {
    if (municipality === 'All') { setAvailableAreas([]); setArea('All'); return; }
    setAvailableAreas(['All', ...getAreas(province, municipality)]);
    setArea('All');
  }, [municipality, province]);

  useEffect(() => {
    if (area === 'All') { setAvailableStreets([]); setStreet('All'); return; }
    setAvailableStreets(['All', ...getStreets(province, municipality, area)]);
    setStreet('All');
  }, [area, municipality, province]);

  // ── GPS handler ──
  const handleDetectLocation = () => {
    setGpsLoading(true);
    setGpsError(null);
    if (!('geolocation' in navigator)) {
      setGpsError('Geolocation not supported by this browser.');
      setGpsLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        // Reverse-geocode using OpenStreetMap Nominatim (free, no key required)
        fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`)
          .then(r => r.json())
          .then(data => {
            const addr = data.address || {};
            const parts = [addr.road, addr.suburb, addr.city || addr.town, addr.state].filter(Boolean);
            setGpsLabel(parts.join(', ') || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
            // Try to auto-fill province dropdown
            const detectedProvince = addr.state;
            if (detectedProvince) {
              const provinces = getAllProvinces();
              const match = provinces.find(p => detectedProvince.toLowerCase().includes(p.toLowerCase()));
              if (match) setProvince(match);
            }
          })
          .catch(() => setGpsLabel(`${latitude.toFixed(4)}°S, ${longitude.toFixed(4)}°E`))
          .finally(() => setGpsLoading(false));
      },
      () => {
        setGpsError('Could not get your location. Please allow location access.');
        setGpsLoading(false);
      }
    );
  };

  const results = useMemo(() => {
    return OUTAGE_DATA.filter(item => {
      const matchProvince = province === 'All' || item.province === province;
      const matchMuni     = municipality === 'All' || item.municipality === municipality;
      const matchArea     = area === 'All' || item.area === area;
      const matchStreet   = street === 'All' || item.street === street;
      const matchType     = reportType === 'All' || item.reportType === reportType;
      const matchSearch   = fuzzyMatch(item, searchQuery);
      return matchProvince && matchMuni && matchArea && matchStreet && matchType && matchSearch;
    });
  }, [province, municipality, area, street, reportType, searchQuery]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontFamily: "'Inter', sans-serif", position: 'relative' }}>

      {/* Ambient glows */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '500px', background: 'linear-gradient(to bottom, rgba(6,182,212,0.08), transparent)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', top: '20%', right: '10%', width: '600px', height: '600px', background: 'rgba(37,99,235,0.07)', borderRadius: '50%', filter: 'blur(120px)', pointerEvents: 'none' }} />

      {/* ── NAV ── */}
      <nav style={{ padding: '1.1rem 1.5rem', position: 'sticky', top: 0, zIndex: 50, background: 'rgba(5,8,10,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, fontFamily: 'inherit' }}>
          <ArrowLeft size={16} /> Back
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <HydroLogo size="small" />
        </div>
        <button onClick={() => navigate('/login')} style={{ background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.2)', color: '#22d3ee', padding: '0.45rem 1.2rem', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
          Sign In
        </button>
      </nav>

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>

        {/* ── PAGE HEADING ── */}
        <Motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, letterSpacing: '-0.03em', margin: '0 0 0.75rem' }}>
            Check Supply Status by Location
          </h1>
          <p style={{ color: '#64748b', fontSize: '1rem', margin: 0 }}>
            Detect your location automatically or search any area across South Africa.
          </p>
        </Motion.div>

        {/* ── GPS LOCATION BANNER ── */}
        <Motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ background: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.18)', borderRadius: '1rem', padding: '1rem 1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '38px', height: '38px', background: 'rgba(34,211,238,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Navigation size={18} color="#22d3ee" />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '0.7rem', fontWeight: 700, color: '#22d3ee', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Your Current Location</p>
              {gpsLoading && <p style={{ margin: '0.1rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>Detecting location…</p>}
              {gpsError   && <p style={{ margin: '0.1rem 0 0', fontSize: '0.85rem', color: '#f87171' }}>{gpsError}</p>}
              {gpsLabel && !gpsLoading && (
                <p style={{ margin: '0.1rem 0 0', fontSize: '0.88rem', color: '#e2e8f0', fontWeight: 600 }}>
                  📍 {gpsLabel}
                </p>
              )}
              {!gpsLabel && !gpsLoading && !gpsError && (
                <p style={{ margin: '0.1rem 0 0', fontSize: '0.85rem', color: '#475569' }}>Tap "Detect My Location" to auto-fill</p>
              )}
            </div>
          </div>
          <button
            onClick={handleDetectLocation}
            disabled={gpsLoading}
            style={{ background: 'linear-gradient(90deg,#0891b2,#22d3ee)', color: '#001a22', fontWeight: 800, fontSize: '0.78rem', border: 'none', borderRadius: '0.6rem', padding: '0.6rem 1.2rem', cursor: gpsLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'inherit', opacity: gpsLoading ? 0.7 : 1 }}>
            {gpsLoading ? <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Navigation size={14} />}
            Detect My Location
          </button>
        </Motion.div>

        {/* ── FREE-TEXT SEARCH ── */}
        <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
          <Search size={17} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
          <input
            type="text"
            placeholder="Search any area, street, municipality or province…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '0.85rem', padding: '0.9rem 2.75rem 0.9rem 2.85rem', color: '#fff', fontSize: '0.92rem', outline: 'none', fontFamily: 'inherit' }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#475569', cursor: 'pointer', padding: 0 }}>
              <X size={16} />
            </button>
          )}
        </div>

        {/* ── CASCADING FILTER FORM ── */}
        <Motion.form
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          onSubmit={e => { e.preventDefault(); }}
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1.25rem', padding: '1.5rem', marginBottom: '2rem' }}
        >
          <p style={{ margin: '0 0 1rem', fontSize: '0.68rem', fontWeight: 700, color: '#475569', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Or filter by location cascade</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: '0.85rem', marginBottom: '0.85rem' }}>
            {[
              { label: 'Province',     value: province,     setter: setProvince,     options: ['All', ...getAllProvinces()], disabled: false },
              { label: 'Municipality', value: municipality, setter: setMunicipality, options: availableMunis.length ? availableMunis : ['All'], disabled: province === 'All' },
              { label: 'Area',         value: area,         setter: setArea,         options: availableAreas.length ? availableAreas : ['All'], disabled: municipality === 'All' },
              { label: 'Street/Ward',  value: street,       setter: setStreet,       options: availableStreets.length ? availableStreets : ['All'], disabled: area === 'All' },
              { label: 'Issue Type',   value: reportType,   setter: setReportType,   options: typeOptions,                  disabled: false },
            ].map(({ label, value, setter, options, disabled }) => (
              <div key={label} style={{ background: '#fff', borderRadius: '0.75rem', padding: '0.65rem 0.9rem', opacity: disabled ? 0.45 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
                <p style={{ margin: '0 0 0.2rem', fontSize: '0.58rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</p>
                <select value={value} onChange={e => setter(e.target.value)} style={{ background: 'transparent', border: 'none', color: '#1e293b', fontWeight: 700, fontSize: '0.88rem', width: '100%', outline: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                  {options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
          <button type="submit" style={{ background: 'linear-gradient(90deg,#0891b2,#22d3ee)', color: '#001a22', fontWeight: 800, fontSize: '0.85rem', border: 'none', borderRadius: '0.75rem', padding: '0.8rem 2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'inherit' }}>
            <Search size={15} /> Search Outages
          </button>
        </Motion.form>

        {/* ── RESULTS ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900 }}>Supply &amp; Outage Status</h2>
          <span style={{ fontSize: '0.78rem', color: '#475569', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '9999px', padding: '0.25rem 0.8rem' }}>
            {results.length} result{results.length !== 1 ? 's' : ''}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {results.length === 0 ? (
            <Motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ textAlign: 'center', padding: '4rem 1rem', color: '#475569', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
              <Search size={32} style={{ marginBottom: '1rem', opacity: 0.4 }} />
              <p style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>No disruptions found for this location.</p>
              <p style={{ margin: '0.4rem 0 0', fontSize: '0.85rem' }}>Your supply should be stable — or try a broader search.</p>
            </Motion.div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {results.map((item, i) => {
                const sc = STATUS_COLORS[item.status] || { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8', border: 'rgba(100,116,139,0.3)' };
                return (
                  <Motion.article key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1rem', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap' }}>
                    {/* Left */}
                    <div style={{ flex: '1 1 280px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#475569', letterSpacing: '0.08em' }}>{item.id}</span>
                        <span style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.color, borderRadius: '0.35rem', fontSize: '0.6rem', fontWeight: 900, padding: '0.15rem 0.55rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {item.status}
                        </span>
                      </div>
                      <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.05rem', fontWeight: 800, color: '#fef2f2' }}>{item.street}</h3>
                      <p style={{ margin: '0 0 0.15rem', fontSize: '0.85rem', color: '#94a3b8' }}>{item.area}, {item.municipality}</p>
                      <p style={{ margin: '0 0 0.75rem', fontSize: '0.75rem', color: '#475569' }}>Province: {item.province}</p>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(71,85,105,0.5)', borderRadius: '9999px', padding: '0.25rem 0.65rem' }}>
                        <TriangleAlert size={12} color="#fb923c" />
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fed7aa' }}>Issue: {item.reportType}</span>
                      </span>
                    </div>
                    {/* Right */}
                    <div style={{ flex: '0 0 auto', background: 'rgba(0,0,0,0.25)', borderRadius: '0.75rem', padding: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem 1.5rem', alignSelf: 'flex-start' }}>
                      {[
                        { label: 'Alert Registered', val: item.outageStart,      color: '#e2e8f0' },
                        { label: 'Expected Resolution', val: item.expectedRestore, color: '#67e8f9' },
                        { label: 'Municipal Status',    val: item.status,         color: '#e2e8f0' },
                        { label: 'Duration',            val: item.durationBucket, color: '#94a3b8' },
                      ].map(({ label, val, color }) => (
                        <div key={label}>
                          <p style={{ margin: '0 0 0.15rem', fontSize: '0.58rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
                          <p style={{ margin: 0, fontWeight: 700, color, fontSize: '0.82rem' }}>{val}</p>
                        </div>
                      ))}
                    </div>
                  </Motion.article>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
