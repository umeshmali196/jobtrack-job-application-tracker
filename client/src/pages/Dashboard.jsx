import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase, Send, Star, CalendarCheck, Trophy, XCircle, Plus, AlertCircle, RefreshCw, Inbox,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import RecentApplications from "../components/RecentApplications";
import ActivityChart from "../components/charts/ActivityChart";
import StatusDonut from "../components/charts/StatusDonut";
import PipelineChart from "../components/charts/PipelineChart";
import StatusSummary from "../components/charts/StatusSummary";
import useApplications from "../hooks/useApplications";
import { useAuth } from "../context/AuthContext";
import { STATUS_COLORS } from "../utils/constants";
import {
  computeStats, monthlyActivity, statusDistribution, pipelineData,
} from "../utils/analytics";
import "./Dashboard.css";

function DashboardSkeleton() {
  return (
    <>
      <div className="stats-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div className="card stat-card" key={i}>
            <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 12 }} />
            <div style={{ flex: 1, display: "grid", gap: 8 }}>
              <div className="skeleton" style={{ height: 12, width: "60%" }} />
              <div className="skeleton" style={{ height: 26, width: "40%" }} />
            </div>
          </div>
        ))}
      </div>
      <div className="charts-grid">
        <div className="card chart-card wide"><div className="skeleton" style={{ height: 280 }} /></div>
        <div className="card chart-card"><div className="skeleton" style={{ height: 280 }} /></div>
      </div>
    </>
  );
}

export default function Dashboard() {
  const { applications, loading, error, reload } = useApplications();
  const { isAdmin } = useAuth();

  const stats = useMemo(() => computeStats(applications), [applications]);
  const distribution = useMemo(() => statusDistribution(applications), [applications]);
  const activity = useMemo(() => monthlyActivity(applications, 6), [applications]);
  const pipeline = useMemo(() => pipelineData(applications), [applications]);
  const recent = useMemo(() => applications.slice(0, 5), [applications]);

  const pct = (n) => (stats.total ? `${Math.round((n / stats.total) * 100)}% of total` : "No data yet");

  const cards = [
    { label: "Total Applications", value: stats.total, hint: isAdmin ? "Across all users" : "All time", icon: Briefcase, color: "#6366f1" },
    { label: "Applied", value: stats.applied, hint: pct(stats.applied), icon: Send, color: STATUS_COLORS.Applied },
    { label: "Shortlisted", value: stats.shortlisted, hint: pct(stats.shortlisted), icon: Star, color: STATUS_COLORS.Shortlisted },
    { label: "Interviews", value: stats.interviews, hint: pct(stats.interviews), icon: CalendarCheck, color: STATUS_COLORS.Interview },
    { label: "Offers Received", value: stats.offers, hint: pct(stats.offers), icon: Trophy, color: STATUS_COLORS.Offered },
    { label: "Rejected", value: stats.rejected, hint: pct(stats.rejected), icon: XCircle, color: STATUS_COLORS.Rejected },
  ];

  const addButton = (
        <Link to="/applications?new=1" className="btn btn-primary">
      <Plus size={17} /> Add Application
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={isAdmin ? "Platform-wide overview of all applications." : "Your job search at a glance."}
      >
        {addButton}
      </PageHeader>

      {loading && <DashboardSkeleton />}

      {!loading && error && (
        <div className="card empty-state">
          <div className="empty-icon" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>
            <AlertCircle size={28} />
          </div>
          <h3>Couldn&apos;t load your applications</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={reload}>
            <RefreshCw size={16} /> Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="stats-grid">
            {cards.map((c) => <StatCard key={c.label} {...c} />)}
          </div>

          {stats.total === 0 ? (
            <div className="card">
              <EmptyState
                icon={Inbox}
                title="No applications yet"
                text="Add your first job application and your charts and statistics will appear here."
              >
                {addButton}
              </EmptyState>
            </div>
          ) : (
            <>
              <div className="charts-grid">
                <section className="card chart-card wide">
                  <header><h3>Application activity</h3><p>Applications per month, last 6 months</p></header>
                  <ActivityChart data={activity} />
                </section>

                <section className="card chart-card">
                  <header><h3>Status overview</h3><p>Share of applications by status</p></header>
                  <StatusDonut data={distribution} total={stats.total} />
                </section>
              </div>

              <div className="charts-grid even">
                <section className="card chart-card">
                  <header><h3>Application pipeline</h3><p>Where your applications are right now</p></header>
                  <PipelineChart data={pipeline} />
                </section>

                <section className="card chart-card">
                  <header><h3>Status distribution</h3><p>Breakdown of all {stats.total} applications</p></header>
                  <StatusSummary data={distribution} />
                </section>
              </div>

              <section className="card recent-card">
                <header className="recent-head">
                  <div><h3>Recent applications</h3><p>Your latest {recent.length} entries</p></div>
                  <Link to="/applications" className="link-action">View all applications</Link>
                </header>
                <RecentApplications applications={recent} showApplicant={isAdmin} />
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}