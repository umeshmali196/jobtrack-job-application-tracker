import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Briefcase, BarChart3, User, Settings, LogOut, X, ShieldCheck, Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/helpers";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/applications", label: "Applications", icon: Briefcase },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

// Only rendered for administrators
const ADMIN_ITEMS = [
  { to: "/admin", label: "Admin Overview", icon: ShieldCheck },
  { to: "/admin/users", label: "Users", icon: Users },
];

export default function Sidebar({ open, onClose }) {
  const { user, isAdmin, logout } = useAuth();

  const renderLinks = (items) =>
    items.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        end
        onClick={onClose}
        className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
      >
        <Icon size={19} />
        <span>{label}</span>
      </NavLink>
    ));

  return (
    <>
      <div className={`sidebar-overlay ${open ? "show" : ""}`} onClick={onClose} aria-hidden="true" />

      <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Main navigation">
        <div className="sidebar-head">
          <div className="sidebar-brand">
            <div className="sidebar-logo"><Briefcase size={20} /></div>
            <span>JobTrack</span>
          </div>
          <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <p className="sidebar-label">Menu</p>
        <nav className="sidebar-nav">{renderLinks(NAV_ITEMS)}</nav>

        {isAdmin && (
          <>
            <p className="sidebar-label" style={{ marginTop: 18 }}>Administration</p>
            <nav className="sidebar-nav">{renderLinks(ADMIN_ITEMS)}</nav>
          </>
        )}

        <div className="sidebar-foot">
          <div className="sidebar-user">
            <div className="avatar">{getInitials(user?.name)}</div>
            <div className="sidebar-user-text">
              <strong>{user?.name}</strong>
              <span>{isAdmin ? "Administrator" : "Job seeker"}</span>
            </div>
          </div>
          <button className="nav-link nav-logout" onClick={logout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}