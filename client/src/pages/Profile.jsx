import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Mail, ShieldCheck, UserRound, Plus, BarChart3, Settings as SettingsIcon, LogOut, CalendarDays, Clock,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import StatusSummary from "../components/charts/StatusSummary";
import useApplications from "../hooks/useApplications";
import { useAuth } from "../context/AuthContext";
import { computeStats, statusDistribution } from "../utils/analytics";
import { formatDate, getInitials } from "../utils/helpers";
import "../components/ui.css";
import "./Dashboard.css";
import "./Profile.css";

export default function Profile() {
  const { user, isAdmin, logout } = useAuth();
  const { applications, loading } = useApplications();

  // Admins receive everyone's applications from the API, so keep only this account's own.
  const mine = useMemo(
    () => applications.filter((a) => String(a.user?._id) === String(user?.id)),
    [applications, user]
  );
  const stats = useMemo(() => computeStats(mine), [mine]);
  const distribution = useMemo(() => statusDistribution(mine), [mine]);

  const sinceDate = useMemo(() => {
    if (mine.length === 0) return null;
    return mine.reduce((min, a) => {
      const d = new Date(a.appliedDate || a.createdAt);
      return d < min ? d : min;
    }, new Date(8.64e15));
  }, [mine]);
  const latest = mine[0];

  const summary = [
    { label: "Applications", value: stats.total },
    { label: "Interviews", value: stats.interviews },
    { label: "Offers", value: stats.offers },
    { label: "Rejected", value: stats.rejected },
  ];

  return (
    <>
      <PageHeader title="Profile" subtitle="Your account and job search summary." />

      <section className="card profile-hero">
        <div className="avatar profile-avatar">{getInitials(user?.name)}</div>
        <div className="profile-id">
          <h2>{user?.name}</h2>
          <p><Mail size={15} /> {user?.email}</p>
          <span className={`badge role-${user?.role}`}>
            {isAdmin ? <ShieldCheck size={13} /> : <UserRound size={13} />} {isAdmin ? "Administrator" : "Job seeker"}
          </span>
        </div>
        <button className="btn btn-ghost profile-logout" onClick={logout}>
          <LogOut size={16} /> Log out
        </button>
      </section>

      <div className="profile-grid">
        <section className="card profile-card">
          <header><h3>Account details</h3><p>Your sign-in information.</p></header>
          <dl className="detail-list">
            <div><dt>Full name</dt><dd>{user?.name}</dd></div>
            <div><dt>Email</dt><dd>{user?.email}</dd></div>
            <div><dt>Role</dt><dd style={{ textTransform: "capitalize" }}>{user?.role}</dd></div>
            <div>
              <dt>Access</dt>
              <dd>{isAdmin ? "Manage users and see all applications" : "Manage your own applications"}</dd>
            </div>
          </dl>
          <p className="profile-note">Changing your name, email or password isn&apos;t available yet.</p>
        </section>

        <section className="card profile-card">
          <header><h3>My job search</h3><p>Based on applications you added.</p></header>

          {loading ? (
            <div className="skeleton" style={{ height: 160 }} />
          ) : mine.length === 0 ? (
            <div className="profile-empty">
              <p>You haven&apos;t added any applications yet.</p>
              <Link to="/applications?new=1" className="btn btn-primary"><Plus size={16} /> Add your first application</Link>
            </div>
          ) : (
            <>
              <div className="mini-stats">
                {summary.map((s) => (
                  <div key={s.label}><strong>{s.value}</strong><span>{s.label}</span></div>
                ))}
              </div>

              <StatusSummary data={distribution} />

              <ul className="profile-facts">
                <li><CalendarDays size={16} /> Tracking since <strong>{formatDate(sinceDate)}</strong></li>
                <li>
                  <Clock size={16} /> Latest: <strong>{latest.company}</strong> <StatusBadge status={latest.status} />
                </li>
              </ul>
            </>
          )}
        </section>
      </div>

      <section className="card profile-card quick-actions">
        <Link to="/applications?new=1" className="quick-link"><Plus size={18} /> Add application</Link>
        <Link to="/analytics" className="quick-link"><BarChart3 size={18} /> View analytics</Link>
        <Link to="/settings" className="quick-link"><SettingsIcon size={18} /> Appearance settings</Link>
      </section>
    </>
  );
}