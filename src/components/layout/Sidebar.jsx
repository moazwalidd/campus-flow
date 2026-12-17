import { NavLink } from 'react-router-dom';
import Icon from '../common/Icon.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

const links = [
  { to: '/', label: 'Dashboard', icon: 'grid', end: true },
  { to: '/courses', label: 'Courses', icon: 'book' },
  { to: '/tasks', label: 'Tasks', icon: 'check-square' },
  { to: '/profile', label: 'Profile & Settings', icon: 'user' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="brand">
          <span className="brand-logo">CF</span>
          <span className="brand-name">Campus Flow</span>
        </div>
        <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
          <Icon name="x" />
        </button>
      </div>

      <nav className="nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon name={link.icon} />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <button className="theme-toggle" onClick={toggleTheme}>
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        {theme === 'dark' ? 'Light mode' : 'Dark mode'}
      </button>
    </aside>
  );
}
