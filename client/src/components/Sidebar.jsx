import {
  Droplet,
  LayoutDashboard,
  ClipboardList,
  ChartColumn,
  LogOut,
} from "lucide-react";

import "../styles/sidebar.css";

// Navigation items
const menuItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "readings",
    label: "Readings",
    icon: ClipboardList,
  },
  {
    id: "reports",
    label: "Reports",
    icon: ChartColumn,
  },
];

export default function Sidebar({
  activePage,
  onNavigate,
  onLogout,
  user,
}) {
  return (
    <aside className="sidebar">
      {/* Application logo */}

      <div className="sidebar-logo">
        <Droplet size={30} fill="currentColor" />
        <span>Sweety</span>
      </div>

      {/* Navigation menu */}

      <nav className="sidebar-nav" aria-label="Main navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => onNavigate(item.id)}
              aria-current={
                activePage === item.id ? "page" : undefined
              }
            >
              <Icon size={21} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User profile */}

      <div className="sidebar-footer">
        <div className="sidebar-profile">
          <div className="profile-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div className="profile-details">
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
        </div>

        {/* Sign out */}

        <button
          type="button"
          className="logout-button"
          onClick={onLogout}
        >
          <LogOut size={20} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}