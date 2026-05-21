import { useNavigate } from 'react-router-dom';

/* ── inline styles so nothing depends on the CSS file loading correctly ── */

const S = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    fontFamily: "'Inter', system-ui, sans-serif",
    overflowX: 'hidden',
    paddingBottom: '5rem',
  },
  header: {
    position: 'sticky', top: 0, zIndex: 50,
    background: 'var(--bg-primary)',
    boxShadow: '0 16px 32px rgba(0,229,255,0.06)',
    padding: '1rem 1.5rem',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '1rem' },
  backBtn: {
    background: 'none', border: 'none', color: '#3b494c',
    cursor: 'pointer', fontSize: '1.4rem', lineHeight: 1,
  },
  logo: {
    fontSize: '1.15rem', fontWeight: 800,
    letterSpacing: '-0.02em', color: '#00e5ff',
    textTransform: 'uppercase',
  },
  navLink: {
    color: '#3b494c', fontWeight: 600, fontSize: '0.82rem',
    textTransform: 'uppercase', letterSpacing: '0.05em',
    textDecoration: 'none', marginLeft: '2rem',
  },
  navLinkActive: {
    color: '#00e5ff', fontWeight: 700, fontSize: '0.82rem',
    textTransform: 'uppercase', letterSpacing: '0.05em',
    textDecoration: 'none', marginLeft: '2rem',
  },

  /* ─ hero ─ */
  hero: {
    position: 'relative', height: '560px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
    background: 'radial-gradient(circle at center, #1c2026 0%, #10141a 100%)',
  },
  heroBgImg: {
    position: 'absolute', inset: 0, width: '100%', height: '100%',
    objectFit: 'cover', opacity: 0.4,
  },
  heroContent: {
    position: 'relative', zIndex: 1,
    textAlign: 'center', padding: '0 1.5rem', maxWidth: '860px',
  },
  heroBadge: {
    display: 'inline-block',
    padding: '0.35rem 1.1rem', marginBottom: '1.5rem',
    borderRadius: '9999px',
    background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.2)',
    color: '#00e5ff', fontSize: '0.65rem', fontWeight: 700,
    letterSpacing: '0.2em', textTransform: 'uppercase',
  },
  heroTitle: {
    fontSize: 'clamp(2.2rem,7vw,4.5rem)', fontWeight: 900,
    letterSpacing: '-0.03em', margin: '0 0 1.25rem',
    textShadow: '0 0 12px rgba(0,229,255,0.3)', lineHeight: 1.05,
    color: '#fff',
  },
  heroAccent: {
    background: 'linear-gradient(135deg, #c3f5ff 0%, #00e5ff 100%)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  heroSub: {
    fontSize: '1.05rem', color: '#bac9cc',
    maxWidth: '640px', margin: '0 auto', lineHeight: 1.65,
  },

  /* ─ section label ─ */
  label: {
    display: 'block', fontSize: '0.7rem', fontWeight: 700,
    letterSpacing: '0.2em', textTransform: 'uppercase',
    color: '#c3f5ff', marginBottom: '1rem',
  },

  /* ─ bento ─ */
  bento: {
    display: 'grid', gridTemplateColumns: '2fr 1fr',
    gap: '1.5rem', maxWidth: '1100px',
    margin: '-5rem auto 0', padding: '0 1.5rem',
    position: 'relative', zIndex: 10,
  },
  missionCard: {
    background: 'rgba(49,53,60,0.7)',
    backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
    borderRadius: '1.5rem', padding: '2.5rem',
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    minHeight: '360px', border: '1px solid rgba(59,73,76,0.3)',
  },
  missionTitle: {
    fontSize: 'clamp(1.5rem,2.5vw,2.15rem)', fontWeight: 700,
    lineHeight: 1.25, margin: '0 0 1.1rem', color: '#fff', maxWidth: '520px',
  },
  missionBody: {
    color: '#bac9cc', fontSize: '1rem', lineHeight: 1.65,
    margin: '0 0 1.5rem', flex: 1,
  },
  chipRow: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap' },
  chip: {
    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.45rem 1rem', borderRadius: '9999px',
    background: '#1c2026', color: '#dfe2eb',
    fontSize: '0.78rem', fontWeight: 600,
    textTransform: 'uppercase', letterSpacing: '0.05em',
    border: '1px solid rgba(59,73,76,0.4)',
  },
  visualCard: {
    background: '#181c22', borderRadius: '1.5rem',
    overflow: 'hidden', position: 'relative', minHeight: '300px',
  },
  visualImg: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  visualOverlay: {
    position: 'absolute', inset: 0,
    background: 'linear-gradient(to top, #10141a 0%, transparent 60%)',
    opacity: 0.7,
  },
  visualLabel: {
    position: 'absolute', bottom: '2rem', left: '2rem',
    fontSize: '1.2rem', fontWeight: 700, color: '#fff',
  },

  /* ─ impact ─ */
  impactSection: {
    display: 'flex', gap: '4rem', alignItems: 'center',
    maxWidth: '1100px', margin: '6rem auto 0', padding: '0 1.5rem',
  },
  impactImgWrap: { flex: 1, position: 'relative' },
  impactImg: {
    width: '100%', borderRadius: '1.5rem',
    display: 'block', boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
  },
  statCard: {
    position: 'absolute', bottom: '-2rem', right: '-1rem',
    background: '#262a31', borderRadius: '1rem', padding: '1.25rem',
    boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
    border: '1px solid rgba(59,73,76,0.2)', minWidth: '170px',
  },
  statIcon: {
    width: '42px', height: '42px', background: '#00e5ff', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '1.1rem', marginBottom: '0.6rem',
  },
  statNum: {
    fontSize: '1.75rem', fontWeight: 900, color: '#00e5ff',
    letterSpacing: '-0.03em', lineHeight: 1, marginBottom: '0.1rem',
  },
  statLbl: {
    fontSize: '0.58rem', letterSpacing: '0.15em', textTransform: 'uppercase',
    color: '#bac9cc', fontWeight: 700, marginBottom: '0.6rem',
  },
  statNote: { fontSize: '0.72rem', color: '#bac9cc', lineHeight: 1.45, margin: 0 },
  impactText: { flex: 1 },
  impactTitle: {
    fontSize: 'clamp(2rem,3.5vw,3rem)', fontWeight: 700,
    letterSpacing: '-0.03em', lineHeight: 1.05, margin: '0 0 1.1rem', color: '#fff',
  },
  impactBody: { fontSize: '1rem', color: '#bac9cc', lineHeight: 1.65, margin: '0 0 1.5rem' },
  checkList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  checkItem: { display: 'flex', gap: '0.75rem', alignItems: 'flex-start', fontSize: '0.95rem', lineHeight: 1.5 },
  checkDot: {
    marginTop: '0.15rem', flexShrink: 0,
    width: '22px', height: '22px', borderRadius: '50%',
    background: 'rgba(195,245,255,0.12)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.75rem', color: '#c3f5ff',
  },

  /* ─ tech ─ */
  techSection: {
    marginTop: '6rem', padding: '4rem 1.5rem',
    background: '#181c22',
  },
  techInner: { maxWidth: '1100px', margin: '0 auto' },
  techHeader: { textAlign: 'center', marginBottom: '3.5rem' },
  techTitle: {
    fontSize: 'clamp(1.75rem,3vw,2.5rem)', fontWeight: 700,
    letterSpacing: '-0.02em', margin: 0, color: '#fff',
  },
  techGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr',
    gap: '3rem', alignItems: 'center',
  },
  features: { display: 'flex', flexDirection: 'column', gap: '2.5rem' },
  feature: { display: 'flex', gap: '1.25rem', alignItems: 'flex-start' },
  featureIcon: {
    background: '#31353c', padding: '0.9rem', borderRadius: '0.9rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, fontSize: '1.5rem',
  },
  featureTitle: { fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.5rem', color: '#fff' },
  featureBody: { fontSize: '0.88rem', color: '#bac9cc', lineHeight: 1.65, margin: 0 },
  techImgWrap: {
    background: '#1c2026', borderRadius: '1.5rem',
    padding: '0.5rem', overflow: 'hidden', position: 'relative',
  },
  techImg: { width: '100%', borderRadius: '1.25rem', display: 'block' },
  techGlow: {
    position: 'absolute', inset: 0, pointerEvents: 'none',
    background: 'linear-gradient(135deg, rgba(0,229,255,0.12), transparent)',
  },

  /* ─ CTA ─ */
  ctaSection: { margin: '6rem 1.5rem 0' },
  ctaInner: {
    maxWidth: '900px', margin: '0 auto',
    padding: '5rem 3rem', borderRadius: '2rem',
    background: 'linear-gradient(135deg, #262a31 0%, #181c22 100%)',
    textAlign: 'center', position: 'relative', overflow: 'hidden',
  },
  ctaTitle: {
    fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 900,
    letterSpacing: '-0.02em', margin: '0 0 1.25rem',
    lineHeight: 1.1, color: '#fff', position: 'relative',
  },
  ctaAccent: { color: '#00e5ff' },
  ctaBody: {
    fontSize: '1.05rem', color: '#bac9cc',
    margin: '0 auto 2.5rem', maxWidth: '500px',
    lineHeight: 1.65, position: 'relative',
  },
  ctaBtn: {
    background: 'linear-gradient(135deg, #c3f5ff 0%, #00e5ff 100%)',
    color: '#00363d', fontWeight: 700, fontSize: '0.95rem',
    padding: '1.1rem 3rem', borderRadius: '9999px',
    border: 'none', cursor: 'pointer',
    letterSpacing: '0.1em', textTransform: 'uppercase',
    boxShadow: '0 0 24px rgba(0,229,255,0.3)',
    fontFamily: 'inherit', transition: 'transform 0.2s, box-shadow 0.2s',
    position: 'relative',
  },

  /* ─ bottom nav ─ */
  bottomNav: {
    position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
    background: 'rgba(24,28,34,0.94)',
    backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
    display: 'flex', justifyContent: 'space-around', alignItems: 'center',
    padding: '0.75rem 1rem 0.75rem',
    borderRadius: '1.5rem 1.5rem 0 0',
    boxShadow: '0 -8px 24px rgba(0,0,0,0.4)',
  },
  navItem: (active) => ({
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
    background: active ? 'rgba(0,229,255,0.1)' : 'none',
    border: 'none',
    color: active ? '#00e5ff' : '#3b494c',
    cursor: 'pointer', padding: '0.4rem 1.1rem',
    borderRadius: '0.75rem', fontFamily: 'inherit',
    boxShadow: active ? '0 0 12px rgba(0,229,255,0.15)' : 'none',
  }),
  navIcon: { fontSize: '1.2rem' },
  navLabel: {
    fontSize: '0.55rem', fontWeight: 600,
    letterSpacing: '0.08em', textTransform: 'uppercase',
  },
};

export default function About() {
  const navigate = useNavigate();

  return (
    <div style={S.page}>

      {/* ── HEADER ── */}
      <header style={S.header}>
        <div style={S.headerLeft}>
          <button style={S.backBtn} onClick={() => navigate(-1)}>←</button>
          <span style={S.logo}>HYDROALERT</span>
        </div>
        <div>
          <a href="#mission" style={S.navLink}>Mission</a>
          <a href="#impact"  style={S.navLink}>Impact</a>
          <a href="#tech"    style={S.navLink}>Technology</a>
          <a href="#"        style={S.navLinkActive}>About</a>
        </div>
      </header>

      {/* ── HERO ── */}
      <section style={S.hero}>
        <img src="/assets/satellite_hero.png" alt="" style={S.heroBgImg} />
        <div style={S.heroContent}>
          <div style={S.heroBadge}>The Luminescent Guardian</div>
          <h1 style={S.heroTitle}>
            Securing the <span style={S.heroAccent}>Pulse</span> of Progress.
          </h1>
          <p style={S.heroSub}>
            At HYDROALERT, we transcend simple tracking. We are the digital shield for the vital
            resources that power your life and sustain your community.
          </p>
        </div>
      </section>

      {/* ── BENTO: MISSION + VISUAL ── */}
      <section style={S.bento} id="mission">
        <div style={S.missionCard}>
          <div>
            <span style={S.label}>Our Mission</span>
            <h2 style={S.missionTitle}>
              Securing the pulse of the community through dual-utility monitoring.
            </h2>
            <p style={S.missionBody}>
              We act as the digital guardian of infrastructure, ensuring that water and
              electricity—the lifeblood of modern society—remain stable, accessible, and
              optimized for every citizen.
            </p>
          </div>
          <div style={S.chipRow}>
            <span style={S.chip}>💧 Water Safety</span>
            <span style={S.chip}>⚡ Grid Stability</span>
          </div>
        </div>

        <div style={S.visualCard}>
          <img src="/assets/power_lines.png" alt="High voltage power lines" style={S.visualImg} />
          <div style={S.visualOverlay} />
          <span style={S.visualLabel}>24/7 Resilience</span>
        </div>
      </section>

      {/* ── COMMUNITY IMPACT ── */}
      <section style={S.impactSection} id="impact">
        <div style={S.impactImgWrap}>
          <img src="/assets/power_lines.png" alt="Community" style={S.impactImg} />
          <div style={S.statCard}>
            <div style={S.statIcon}>👥</div>
            <div style={S.statNum}>12.4M</div>
            <div style={S.statLbl}>Liters Saved</div>
            <p style={S.statNote}>Every report stabilizes<br />the local electrical grid.</p>
          </div>
        </div>

        <div style={S.impactText}>
          <span style={S.label}>Community Impact</span>
          <h2 style={S.impactTitle}>The eyes and ears of the city.</h2>
          <p style={S.impactBody}>
            We empower citizens to be the frontline of defense. Every report from a user helps
            save thousands of liters of water and provides crucial data points to prevent
            cascading electrical failures.
          </p>
          <ul style={S.checkList}>
            <li style={S.checkItem}>
              <span style={S.checkDot}>✓</span>
              Real-time validation of local maintenance reports.
            </li>
            <li style={S.checkItem}>
              <span style={S.checkDot}>✓</span>
              Hyper-local alerts tailored to your street and block.
            </li>
          </ul>
        </div>
      </section>

      {/* ── TECHNOLOGY ── */}
      <section style={S.techSection} id="tech">
        <div style={S.techInner}>
          <div style={S.techHeader}>
            <span style={S.label}>Our Technology</span>
            <h2 style={S.techTitle}>Intelligence Beyond Sensing</h2>
          </div>
          <div style={S.techGrid}>
            <div style={S.features}>
              <div style={S.feature}>
                <div style={S.featureIcon}>🧠</div>
                <div>
                  <h3 style={S.featureTitle}>Predictive AI Intelligence</h3>
                  <p style={S.featureBody}>
                    Using machine learning to analyze historical outage patterns and
                    environmental factors to stay ahead of the next crisis.
                  </p>
                </div>
              </div>
              <div style={S.feature}>
                <div style={S.featureIcon}>🛰️</div>
                <div>
                  <h3 style={S.featureTitle}>Satellite Leak Detection</h3>
                  <p style={S.featureBody}>
                    Advanced orbital imaging combined with ground-level acoustics to pinpoint
                    infrastructure failures before they become visible.
                  </p>
                </div>
              </div>
            </div>

            <div style={S.techImgWrap}>
              <img src="/assets/tech_dashboard.png" alt="Data dashboard" style={S.techImg} />
              <div style={S.techGlow} />
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={S.ctaSection}>
        <div style={S.ctaInner}>
          <h2 style={S.ctaTitle}>
            Become a <span style={S.ctaAccent}>Guardian</span>.
          </h2>
          <p style={S.ctaBody}>
            Join the community of thousands who are securing their cities today. Report your
            first incident and help us build a more resilient future.
          </p>
          <button
            style={S.ctaBtn}
            onClick={() => navigate('/report')}
            onMouseEnter={e => { e.target.style.transform = 'scale(1.05)'; e.target.style.boxShadow = '0 0 36px rgba(0,229,255,0.45)'; }}
            onMouseLeave={e => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 0 24px rgba(0,229,255,0.3)'; }}
          >
            Report Incident
          </button>
        </div>
      </section>

      {/* ── BOTTOM NAV ── */}
      <nav style={S.bottomNav}>
        {[
          { label: 'Status',  icon: '📊', path: '/dashboard' },
          { label: 'Water',   icon: '💧', path: '/dashboard' },
          { label: 'Grid',    icon: '⚡', path: '/dashboard' },
          { label: 'About',   icon: 'ℹ️', path: '/about', active: true },
        ].map(item => (
          <button key={item.label} style={S.navItem(item.active)} onClick={() => navigate(item.path)}>
            <span style={S.navIcon}>{item.icon}</span>
            <span style={S.navLabel}>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
