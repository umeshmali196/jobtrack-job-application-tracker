import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Search, Bell, Sun, Moon, Calendar, ChevronDown, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import useClickOutside from "../hooks/useClickOutside";
import { getFirstName, getInitials, formatToday } from "../utils/helpers";

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [openMenu, setOpenMenu] = useState(null); // "bell" | "user" | null

  const bellRef = useRef(null);
  const userRef = useRef(null);
  const closeMenu = () => setOpenMenu(null);
  useClickOutside(bellRef, () => openMenu === "bell" && closeMenu(), openMenu === "bell");
  useClickOutside(userRef, () => openMenu === "user" && closeMenu(), openMenu === "user");

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/applications?search=${encodeURIComponent(q)}` : "/applications");
  };

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={22} />
      </button>

      <div className="topbar-welcome">
        <h2>Welcome back, {getFirstName(user?.name)}</h2>
        <p className="topbar-date"><Calendar size={13} /> {formatToday()}</p>
      </div>

      <form className="topbar-search" onSubmit={handleSearch} role="search">
        <Search size={17} />
        <input
          type="search"
          placeholder="Search company, job title..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search applications"
        />
      </form>

      <div className="topbar-actions">
        <button
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Light mode" : "Dark mode"}
        >
          {isDark ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <div className="dropdown-wrap" ref={bellRef}>
          <button
            className="icon-btn"
            onClick={() => setOpenMenu(openMenu === "bell" ? null : "bell")}
            aria-label="Notifications"
          >
            <Bell size={19} />
          </button>
          {openMenu === "bell" && (
            <div className="dropdown notif-dropdown">
              <div className="dropdown-title">Notifications</div>
              <div className="notif-empty">
                <Bell size={26} />
                <p>You&apos;re all caught up</p>
                <span>No new notifications.</span>
              </div>
            </div>
          )}
        </div>

        <div className="dropdown-wrap" ref={userRef}>
          <button
            className="user-btn"
            onClick={() => setOpenMenu(openMenu === "user" ? null : "user")}
            aria-label="Account menu"
          >
            <span className="avatar">{getInitials(user?.name)}</span>
            <ChevronDown size={15} className="user-chevron" />
          </button>
          {openMenu === "user" && (
            <div className="dropdown user-dropdown">
              <div className="dropdown-user-info">
                <strong>{user?.name}</strong>
                <span>{user?.email}</span>
              </div>
              <button className="dropdown-item" onClick={() => { closeMenu(); navigate("/profile"); }}>
                <User size={16} /> Profile
              </button>
              <button className="dropdown-item danger" onClick={logout}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}