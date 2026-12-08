import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <nav className="navbar">
      <Link to={token ? '/my-parcels' : '/'} className="navbar-brand">
        <span className="brand-badge">SP</span>
        <span>SwiftParcel</span>
      </Link>

      <div className="navbar-links">
        {!token && (
          <Link to="/" className={isActive('/')}>
            Login
          </Link>
        )}
        <Link to="/hubs" className={isActive('/hubs')}>
          Hubs &amp; Rates
        </Link>
        {token && (
          <>
            <Link to="/book" className={isActive('/book')}>
              Book Parcel
            </Link>
            <Link to="/my-parcels" className={isActive('/my-parcels')}>
              My Parcels
            </Link>
            {role === 'agent' && (
              <Link to="/agent" className={isActive('/agent')}>
                Agent Panel
              </Link>
            )}
          </>
        )}
      </div>

      {token && (
        <div className="nav-user">
          <span>{customer?.name || customer?.email}</span>
          {role && <span className="role-chip">{role}</span>}
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
