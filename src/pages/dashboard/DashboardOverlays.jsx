import { AnimatePresence, motion as Motion } from 'framer-motion';
import { LogOut, Navigation, ShieldCheck, SunMoon, X } from 'lucide-react';
import HydroLogo from '../../components/HydroLogo';

const PROFILE_FIELDS = [
  { key: 'firstName', label: 'First Name', type: 'text' },
  { key: 'lastName', label: 'Last Name', type: 'text' },
  { key: 'district', label: 'District', type: 'text' },
  { key: 'cellNumber', label: 'Cell Number', type: 'text' },
];

export function DashboardMenuDrawer({ open, items, onClose, onNavigate }) {
  return (
    <AnimatePresence>
      {open ? (
        <div className="dash-drawer-overlay" onClick={onClose}>
          <Motion.aside
            initial={{ x: -22, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -22, opacity: 0 }}
            className="dash-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dash-drawer-head">
              <div className="dash-brand">
                <HydroLogo size="small" />
              </div>
              <button type="button" className="dash-close-btn" onClick={onClose}>
                <X size={16} />
              </button>
            </div>

            <div className="dash-drawer-links">
              {items.map((item) => {
                const ItemIcon = item.Icon;

                return (
                  <button
                    key={item.label}
                    type="button"
                    className="dash-drawer-link"
                    onClick={() => onNavigate(item.path, item.state)}
                  >
                    <ItemIcon size={17} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </Motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

export function DashboardAccountDrawer({
  open,
  profileDetails,
  profileForm,
  profileEditOpen,
  profileSaved,
  profileError,
  isDark,
  onClose,
  onToggleEdit,
  onFieldChange,
  onSave,
  onToggleTheme,
  onSupport,
  onSignOut,
}) {
  return (
    <AnimatePresence>
      {open ? (
        <div className="dash-drawer-overlay" onClick={onClose}>
          <Motion.aside
            initial={{ x: 22, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 22, opacity: 0 }}
            className="dash-drawer dash-account-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dash-drawer-head">
              <div>
                <p className="dash-location-kicker">Account</p>
                <h2 className="dash-drawer-title">{profileDetails.fullName}</h2>
              </div>
              <button type="button" className="dash-close-btn" onClick={onClose}>
                <X size={16} />
              </button>
            </div>

            <div className="dash-account-card">
              <p>{profileDetails.accountType}</p>
              <strong>{profileDetails.cellNumber}</strong>
              <small>District: {profileDetails.district}</small>
              <small>Last login: {profileDetails.lastLogin}</small>
              <small>Joined: {profileDetails.registeredAt}</small>
            </div>

            <div className="dash-account-panel">
              <div className="dash-account-panel-head">
                <div>
                  <p className="dash-account-label">Profile</p>
                  <strong>{profileDetails.fullName}</strong>
                  <small className="dash-account-subline">{profileDetails.district}</small>
                </div>
                <button type="button" className="dash-account-edit-toggle" onClick={onToggleEdit}>
                  {profileEditOpen ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              {profileSaved ? <p className="dash-account-status is-success">{profileSaved}</p> : null}
              {profileError ? <p className="dash-account-status is-error">{profileError}</p> : null}

              {profileEditOpen ? (
                <form className="dash-account-form" onSubmit={onSave}>
                  {PROFILE_FIELDS.map((field) => (
                    <label key={field.key} className="dash-account-field">
                      <span>{field.label}</span>
                      <input
                        type={field.type}
                        value={profileForm[field.key]}
                        onChange={(event) => onFieldChange(field.key, event.target.value)}
                      />
                    </label>
                  ))}

                  <div className="dash-account-actions">
                    <button type="submit" className="dash-account-save-btn">
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : null}
            </div>

            <div className="dash-drawer-links">
              <button type="button" className="dash-drawer-link" onClick={onToggleTheme}>
                <SunMoon size={17} />
                <span>{isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
              </button>
              <button type="button" className="dash-drawer-link" onClick={onSupport}>
                <ShieldCheck size={17} />
                <span>Support & Help</span>
              </button>
              <button type="button" className="dash-drawer-link is-danger" onClick={onSignOut}>
                <LogOut size={17} />
                <span>Sign Out</span>
              </button>
            </div>
          </Motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

export function DashboardLocationModal({ open, onAllow, onDismiss }) {
  return (
    <AnimatePresence>
      {open ? (
        <div className="dash-modal-overlay">
          <Motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="dash-modal-card"
          >
            <div className="dash-modal-icon">
              <Navigation size={24} />
            </div>
            <h2>Enable Exact Location</h2>
            <p>We use high-accuracy location to match your exact area with outages, maintenance, and alerts.</p>
            <div className="dash-modal-actions">
              <button type="button" onClick={onAllow} className="dash-modal-primary">
                Allow Exact Location
              </button>
              <button type="button" onClick={onDismiss} className="dash-modal-secondary">
                Not Now
              </button>
            </div>
          </Motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

export function DashboardDetailModal({
  detailType,
  utilityDetails,
  utilityAffectedPlaces,
  onClose,
}) {
  return (
    <AnimatePresence>
      {detailType ? (
        <div className="dash-modal-overlay">
          <Motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="dash-modal-card detail-card"
          >
            <button type="button" className="dash-close-btn" onClick={onClose}>
              <X size={16} />
            </button>
            <h2>{detailType === 'water' ? 'Water Utility Details' : 'Electricity Utility Details'}</h2>
            <p className="dash-detail-summary">{utilityDetails.summary}</p>
            <ul className="dash-detail-list">
              {utilityDetails.details.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <h3>Nearby Affected Places</h3>
              <div className="dash-detail-places">
                {utilityAffectedPlaces.map((row) => (
                  <article key={`${row.place}-${row.service}`}>
                    <p>{row.place}</p>
                    <span>{row.status}</span>
                    <small>{row.timeLabel || `Reported ${row.updated}`}</small>
                    <small>{row.durationLabel || 'Duration pending confirmation'}</small>
                  </article>
                ))}
              </div>
          </Motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
