import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Users, ShieldCheck, Briefcase, CalendarClock, UserCheck, Trophy, AlertCircle, RefreshCw, Inbox,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import MissingAdminApi from "../components/MissingAdminApi";
import RecentApplications from "../components/RecentApplications";
import ActivityChart from "../components/charts/ActivityChart";
import StatusDonut from "../components/charts/StatusDonut";
import ChartLegend from "../components/charts/ChartLegend";
import CompanyChart from "../components/charts/CompanyChart";
import BarsChart from "../components/charts/BarsChart";
import useApplications from "../hooks/useApplications";
import useUsers from "../hooks/useUsers";
import { STATUS_COLORS } from "../utils/constants";
import { monthlyActivity, statusDistribution } from "../utils/analytics";
import { computePlatformStats, monthlySignups, topApplicants } from "../utils/adminAnalytics";
import { formatDate, getInitials } from "../utils/helpers";
import "./Dashboard.css";
import "./Analytics.css";
import "./Admin.css";

export default function AdminOverview() {
  const apps = useApplications();
  const usersState = useUsers();
  const { applications } = apps;
  const { users, notFound } = usersState;

  const loading = apps.loading || usersState.loading;
  const error = apps.error || usersState.error;

  const stats = useMemo(() => computePlatformStats(users, applications), [users, applications]);
  const activity = useMemo(() => monthlyActivity(applications, 6), [applications]);
  const statuses = useMemo(() => statusDistribution(applications), [applications]);
  const signups = useMemo(() => monthlySignups(users, 6), [users]);
  const applicants = useMemo(() => topApplicants(applications, 8), [applications]);
  const newestUsers = useMemo(() => users.slice(0, 5), [users]);
  const recent = useMemo(() => applications.slice(0, 5), [applications]);

  const userVal = (v) => (notFound ? "-" : v);

  const cards = [
    { label: "Total Users", value: userVal(stats.totalUsers), hint: notFound ? "Admin API missing" : "Registered accounts", icon: Users, color: "#6366f1" },
    { label: "Administrators", value: userVal(stats.admins), hint: notFound ? "Admin API missing" : "With admin access", icon: ShieldCheck, color: "#8b5cf6" },
    { label: "Total Applications", value: stats.totalApplications, hint: "Across the platform", icon: Briefcase, color: STATUS_COLORS.Applied },
    { label: "Added Last 30 Days", value: stats.last30Days, hint: "New applications", icon: CalendarClock, color: STATUS_COLORS.Interview },
    { label: "Active Applicants", value: stats.activeApplicants, hint: "Users with applications", icon: UserCheck, color: "#06b6d4" },
    { label: "Offers Made", value: stats.offers, hint: "Applications with offers", icon: Trophy, color: STATUS_COLORS.Offered },
  ];

  const retry = () => { apps.reload(); usersState.reload(); };

  return (
    <>
      <PageHeader title="Admin Overview" subtitle="Platform-wide users, applications and activity.">
        <Link to="/admin/users" className="btn btn-primary"><Users size={17} /> Manage users</Link>
      </PageHeader>

      {loading && (
        <div className="stats-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card stat-card"><div className="skeleton" style={{ height: 52, width: "100%" }} /></div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="card empty-state">
          <div className="empty-icon" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}><AlertCircle size={28} /></div>
          <h3>Couldn&apos;t load platform data</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={retry}><RefreshCw size={16} /> Try again</button>
        </div>
      )}

      {!loading && !error && (
        <>
          {notFound && <MissingAdminApi />}

          <div className="stats-grid">
            {cards.map((c) => <StatCard key={c.label} {...c} />)}
          </div>

          {applications.length === 0 ? (
            <div className="card">
              <EmptyState icon={Inbox} title="No applications on the platform yet" text="Activity charts appear once users start adding applications." />
            </div>
          ) : (
            <>
              <div className="charts-grid">
                <section className="card chart-card">
                  <header><h3>Platform activity</h3><p>Applications per month, last 6 months</p></header>
                  <ActivityChart data={activity} />
                </section>
                <section className="card chart-card">
                  <header><h3>Status distribution</h3><p>All applications on the platform</p></header>
                  <StatusDonut data={statuses} total={applications.length} />
                  <ChartLegend data={statuses} />
                </section>
              </div>

              <div className="charts-grid even">
                <section className="card chart-card">
                  <header><h3>New users</h3><p>Sign-ups per month, last 6 months</p></header>
                  {notFound
                    ? <p className="muted-note">Needs the admin users API.</p>
                    : <BarsChart data={signups} dataKey="users" name="New users" color="#8b5cf6" />}
                </section>
                <section className="card chart-card">
                  <header><h3>Most active applicants</h3><p>Users with the most applications</p></header>
                  <CompanyChart data={applicants} />
                </section>
              </div>

              <section className="card recent-card">
                <header className="recent-head">
                  <div><h3>Latest applications</h3><p>Newest entries from all users</p></div>
                  <Link to="/applications" className="link-action">Manage all applications</Link>
                </header>
                <RecentApplications applications={recent} showApplicant />
              </section>
            </>
          )}

          {!notFound && newestUsers.length > 0 && (
            <section className="card recent-card" style={{ marginTop: 20 }}>
              <header className="recent-head">
                <div><h3>Newest users</h3><p>Most recent sign-ups</p></div>
                <Link to="/admin/users" className="link-action">View all users</Link>
              </header>
              <ul className="user-list">
                {newestUsers.map((u) => (
                  <li key={u._id}>
                    <span className="avatar">{getInitials(u.name)}</span>
                    <div className="user-list-text"><strong>{u.name}</strong><span>{u.email}</span></div>
                    <span className={`badge role-${u.role}`}>{u.role}</span>
                    <span className="user-list-date">{formatDate(u.createdAt)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}