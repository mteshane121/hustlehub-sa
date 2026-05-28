import { Menu, User, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DRAWER_ITEMS } from '../pages/dashboard/constants';
import HydroLogo from './HydroLogo';
import './AppTopBar.css';

export default function AppTopBar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleNavigate(path, state) {
    setMenuOpen(false);
    navigate(path, { state });
  }

  return (
    <>
      <nav className="app-topbar">
        <div className="app-topbar-left">
          <button
            type="button"
            className="app-topbar-icon-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
          <button
            type="button"
            className="app-topbar-brand"
            onClick={() => navigate('/dashboard')}
            aria-label="Go to dashboard"
          >
            <HydroLogo size="small" />
          </button>
        </div>

        <button
          type="button"
          className="app-topbar-avatar"
          onClick={() => navigate('/dashboard')}
          aria-label="Open account"
        >
          <User size={17} />
        </button>
      </nav>

      {menuOpen ? (
        <div className="app-menu-overlay" onClick={() => setMenuOpen(false)}>
          <aside className="app-menu-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="app-menu-head">
              <HydroLogo size="small" />
              <button
                type="button"
                className="app-menu-close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>

            <div className="app-menu-links">
              {DRAWER_ITEMS.map((item) => {
                const ItemIcon = item.Icon;

                return (
                  <button
                    key={item.label}
                    type="button"
                    className="app-menu-link"
                    onClick={() => handleNavigate(item.path, item.state)}
                  >
                    <ItemIcon size={20} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
