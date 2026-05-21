import { AlertTriangle, House, LifeBuoy, MapPin } from 'lucide-react';
import './AppBottomNav.css';
import { goTo } from '../utils/navigation';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', path: '/dashboard', Icon: House },
  { id: 'location', label: 'Lookup', path: '/location', Icon: MapPin },
  { id: 'report', label: 'Report', path: '/report', Icon: AlertTriangle },
  { id: 'support', label: 'Support', path: '/support', Icon: LifeBuoy },
];

export default function AppBottomNav({ active = '' }) {
  return (
    <nav className="dash-bottom-nav">
      {NAV_ITEMS.map((item) => {
        const NavIcon = item.Icon;

        return (
          <button
            key={item.id}
            type="button"
            className={`dash-nav-item ${active === item.id ? 'dash-nav-active' : ''}`}
            onClick={() => goTo(item.path)}
          >
            <span className="dash-nav-icon">
              <NavIcon size={18} />
            </span>
            <span className="dash-nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
