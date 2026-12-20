import { Sun, Moon, Check, LogOut, UserCircle } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/helpers";
import "./Settings.css";

const THEMES = [
  { id: "light", label: "Light", hint: "White surfaces, dark text", icon: Sun },
  { id: "dark", label: "Dark", hint: "Dark navy, easy on the eyes", icon: Moon },
];

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();

  return (
    <>
      <PageHeader title="Settings" subtitle="Appearance and account." />

      <section className="card settings-card">
        <header><h3>Appearance</h3><p>Your choice is saved on this device.</p></header>
        <div className="theme-options" role="radiogroup" aria-label="Theme">
          {THEMES.map(({ id, label, hint, icon: Icon }) => (
            <button
              key={id}
              role="radio"
              aria-checked={theme === id}
              className={`theme-option ${theme === id ? "selected" : ""}`}
              onClick={() => setTheme(id)}
            >
              <span className={`theme-preview preview-${id}`}>
                <i /><i /><i />
              </span>
              <span className="theme-meta">
                <strong><Icon size={15} /> {label}</strong>
                <small>{hint}</small>
              </span>
              {theme === id && <span className="theme-check"><Check size={14} /></span>}
            </button>
          ))}
        </div>
      </section>

      <section className="card settings-card">
        <header><h3>Account</h3><p>Your sign-in details. Editing them isn&apos;t available yet.</p></header>
        <div className="account-row">
          <div className="avatar big">{getInitials(user?.name)}</div>
          <div>
            <strong>{user?.name}</strong>
            <p>{user?.email}</p>
          </div>
          <span className="badge badge-plain account-role"><UserCircle size={14} /> {user?.role}</span>
        </div>
        <button className="btn btn-ghost" onClick={logout}><LogOut size={16} /> Log out</button>
      </section>
    </>
  );
}