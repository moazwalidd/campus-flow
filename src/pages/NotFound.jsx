import { Link, useLocation } from 'react-router-dom';

export default function NotFound() {
  const location = useLocation();

  return (
    <div className="card state-box">
      <div className="notfound-code">404</div>
      <h3>Page not found</h3>
      <p>
        The page <code>{location.pathname}</code> doesn't exist.
      </p>
      <div className="quick-links">
        <Link to="/" className="btn btn-primary">
          Go to dashboard
        </Link>
        <Link to="/tasks" className="btn btn-secondary">
          View tasks
        </Link>
      </div>
    </div>
  );
}
