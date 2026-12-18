import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

// Small card with an icon, a big number and a label. Becomes a link if "to" is given.
export default function StatCard({ label, value, icon, tone = 'primary', to }) {
  const content = (
    <>
      <div className="stat-icon">
        <Icon name={icon} size={22} />
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </>
  );

  return to ? (
    <Link to={to} className={`card stat-card tone-${tone}`}>
      {content}
    </Link>
  ) : (
    <div className={`card stat-card tone-${tone}`}>{content}</div>
  );
}
