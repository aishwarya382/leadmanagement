import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const MENU_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: '📊', roles: ['ADMIN', 'MANAGER', 'COUNSELLOR'] },
  { label: 'Leads', path: '/leads', icon: '👥', roles: ['ADMIN', 'MANAGER', 'COUNSELLOR'] },
  { label: 'Pipeline', path: '/pipeline', icon: '🗂️', roles: ['ADMIN', 'MANAGER', 'COUNSELLOR'] },
  { label: 'Counselors', path: '/users', icon: '🎓', roles: ['ADMIN', 'MANAGER'] },
  { label: 'Follow-ups', path: '/follow-ups', icon: '📞', roles: ['ADMIN', 'MANAGER', 'COUNSELLOR'] },
  { label: 'Appointments', path: '/appointments', icon: '📅', roles: ['ADMIN', 'MANAGER', 'COUNSELLOR'] },
  { label: 'Activity History', path: '/activity', icon: '🕒', roles: ['ADMIN', 'MANAGER', 'COUNSELLOR'] },
  { label: 'Notifications', path: '/notifications', icon: '🔔', roles: ['ADMIN', 'MANAGER', 'COUNSELLOR'] },
];

export default function Sidebar({ collapsed }) {
  const { user } = useAuth();
  const role = user?.role || 'COUNSELLOR';

  const visibleItems = MENU_ITEMS.filter(item => item.roles.includes(role));

  return (
    <aside className={`crm-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="crm-sidebar-brand">
        <span>🎓</span>
        {!collapsed && <span>Admission CRM</span>}
      </div>
      <nav className="crm-sidebar-nav">
        {visibleItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) => `crm-nav-item ${isActive ? 'active' : ''}`}
            title={item.label}
          >
            <span>{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
