import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="crm-topbar">
      <div className="crm-topbar-left">
        <button className="crm-toggle-btn" onClick={onToggleSidebar} title="Toggle Sidebar">
          ☰
        </button>
        <Link to="/leads/new" className="crm-btn-primary">
          + New Lead
        </Link>
      </div>
      <div className="crm-topbar-right">
        <span className="crm-user-badge">
          {user?.fullName || user?.username} ({user?.role})
        </span>
        <button onClick={handleLogout} className="crm-btn-logout">
          Logout
        </button>
      </div>
    </header>
  );
}
