import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase, CalendarCheck, Trophy, XCircle, Inbox, AlertCircle, RefreshCw, Info, Plus,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import ActivityChart from "../components/charts/ActivityChart";
import StatusDonut from "../components/charts/StatusDonut";
import ChartLegend from "../components/charts/ChartLegend";
import CompanyChart from "../components/charts/CompanyChart";
import useApplications from "../hooks/useApplications";
import { STATUS_COLORS } from "../utils/constants";
import {
  computeStats, computeRates, monthlyActivity, statusDistribution, jobTypeDistribution, topCompanies,
} from "../utils/analytics";
import "./Dashboard.css";
import "./Analytics.css";

export default function Analytics() {
  const { applications, loading, error, reload } = useApplications();
  const [months, setMonths] = useState(6);

  const stats = useMemo(() => computeStats(applications), [applications]);
  const rates = useMemo(() => computeRates(applications), [applications]);
  const activity = useMemo(() => monthlyActivity(applications, months), [applications, months]);
  const statuses = useMemo(() => statusDistribution(applications), [applications]);
  const jobTypes = useMemo(() => jobTypeDistribution(applications), [applications]);
  const companies = useMemo(() => topCompanies(applications, 8), [applications]);

  const hasData = stats.total > 0;
  const rate = (v) => (hasData ? `${v}%` : "-");

  const cards = [
    { label: "Total Applications", value: stats.total, hint: "All time", icon: Briefcase, color: "#6366f1" },
    { label: "Interview Conversion", value: rate(rates.interview), hint: `${stats.interviews + stats.offers} of ${stats.total} reached interview`, icon: CalendarCheck, color: STATUS_COLORS.Interview },
    { label: "Offer Rate", value: rate(rates.offer), hint: `${stats.offers} offer${stats.offers === 1 ? "" : "s"} received`, icon: Trophy, color: STATUS_COLORS.Offered },
    { label: "Rejection Rate", value: rate(rates.rejection), hint: `${stats.rejected} rejected`, icon: XCircle, color: STATUS_COLORS.Rejected },
  ];

  const rangeToggle = (
    <div className="segmented" role="group" aria-label="Time range">
      {[6, 12].map((m) => (
        <button key={m} className={months === m ? "active" : ""} onClick={() => setMonths(m)}>
          {m} months
        </button>
      ))}
    </div>
  );

  return (
    <>
      <PageHeader title="Analytics" subtitle="Insights calculated from your application data.">
        {hasData && rangeToggle}
      </PageHeader>

      {loading && (
        <>
          <div className="stats-grid four">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card stat-card"><div className="skeleton" style={{ height: 60, width: "100%" }} /></div>
            ))}
          </div>
          <div className="charts-grid">
            <div className="card chart-card"><div className="skeleton" style={{ height: 280 }} /></div>
            <div className="card chart-card"><div className="skeleton" style={{ height: 280 }} /></div>
          </div>
        </>
      )}

      {!loading && error && (
        <div className="card empty-state">
          <div className="empty-icon" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}><AlertCircle size={28} /></div>
          <h3>Couldn&apos;t load analytics</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={reload}><RefreshCw size={16} /> Try again</button>
        </div>
      )}

      {!loading && !error && !hasData && (
        <div className="card">
          <EmptyState
            icon={Inbox}
            title="No data to analyse yet"
            text="Analytics appear as soon as you add job applications. Add your first one to get started."
          >
            <Link to="/applications?new=1" className="btn btn-primary"><Plus size={17} /> Add Application</Link>
          </EmptyState>
        </div>
      )}

      {!loading && !error && hasData && (
        <>
          <div className="stats-grid four">
            {cards.map((c) => <StatCard key={c.label} {...c} />)}
          </div>

          <div className="charts-grid">
            <section className="card chart-card">
              <header><h3>Application activity</h3><p>Applications per month, last {months} months</p></header>
              <ActivityChart data={activity} />
            </section>

            <section className="card chart-card">
              <header><h3>Status distribution</h3><p>Current status of all applications</p></header>
              <StatusDonut data={statuses} total={stats.total} />
              <ChartLegend data={statuses} />
            </section>
          </div>

          <div className="charts-grid even">
            <section className="card chart-card">
              <header><h3>Job type distribution</h3><p>Full-time, part-time, internship and contract</p></header>
              <StatusDonut data={jobTypes} total={stats.total} />
              <ChartLegend data={jobTypes} />
            </section>

            <section className="card chart-card">
              <header><h3>Company-wise applications</h3><p>Top {companies.length} compan{companies.length === 1 ? "y" : "ies"} by number of applications</p></header>
              <CompanyChart data={companies} />
            </section>
          </div>

          <div className="card note-card">
            <Info size={18} />
            <p>
              Rates use each application&apos;s <strong>current</strong> status. <strong>Interview conversion</strong> counts
              applications now at Interview or Offered; <strong>offer</strong> and <strong>rejection</strong> rates are the share
              of all applications that are Offered or Rejected.
            </p>
          </div>
        </>
      )}
    </>
  );
}