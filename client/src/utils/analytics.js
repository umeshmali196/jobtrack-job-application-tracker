import { STATUSES, STATUS_COLORS, JOB_TYPES, JOB_TYPE_COLORS } from "./constants";

// All numbers shown on the dashboard and analytics pages come from these functions,
// using the real application records returned by GET /api/applications.

const getDate = (app) => new Date(app.appliedDate || app.createdAt);

export const countByStatus = (apps) => {
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  apps.forEach((a) => {
    if (counts[a.status] !== undefined) counts[a.status] += 1;
  });
  return counts;
};

export const computeStats = (apps) => {
  const c = countByStatus(apps);
  return {
    total: apps.length,
    applied: c.Applied,
    shortlisted: c.Shortlisted,
    interviews: c.Interview,
    offers: c.Offered,
    rejected: c.Rejected,
  };
};

export const statusDistribution = (apps) => {
  const c = countByStatus(apps);
  const total = apps.length;
  return STATUSES.map((s) => ({
    name: s,
    value: c[s],
    color: STATUS_COLORS[s],
    percent: total ? Math.round((c[s] / total) * 100) : 0,
  }));
};

// Applications per month for the last N months (by applied date)
export const monthlyActivity = (apps, months = 6) => {
  const now = new Date();
  const buckets = [];

  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: d.toLocaleDateString("en-GB", { month: "short" }),
      applications: 0,
    });
  }

  const lookup = Object.fromEntries(buckets.map((b) => [b.key, b]));
  apps.forEach((a) => {
    const d = getDate(a);
    if (Number.isNaN(d.getTime())) return;
    const bucket = lookup[`${d.getFullYear()}-${d.getMonth()}`];
    if (bucket) bucket.applications += 1;
  });

  return buckets;
};

// Number of applications currently sitting at each hiring stage
export const pipelineData = (apps) => {
  const c = countByStatus(apps);
  return ["Applied", "Shortlisted", "Interview", "Offered"].map((s) => ({
    name: s,
    value: c[s],
    color: STATUS_COLORS[s],
  }));
};

export const jobTypeDistribution = (apps) =>
  JOB_TYPES.map((t) => ({
    name: t,
    value: apps.filter((a) => a.jobType === t).length,
    color: JOB_TYPE_COLORS[t],
  }));

// Companies with the most applications ("Infosys" and "infosys " count as one)
export const topCompanies = (apps, limit = 8) => {
  const map = new Map();
  apps.forEach((a) => {
    const key = (a.company || "").trim().toLowerCase();
    if (!key) return;
    const entry = map.get(key) || { name: a.company.trim(), value: 0 };
    entry.value += 1;
    map.set(key, entry);
  });
  return [...map.values()]
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
    .slice(0, limit);
};

// Rates are calculated from each application's CURRENT status.
export const computeRates = (apps) => {
  const total = apps.length;
  const c = countByStatus(apps);
  const pct = (n) => (total ? Math.round((n / total) * 1000) / 10 : 0);
  return {
    interview: pct(c.Interview + c.Offered), // reached the interview stage or beyond
    offer: pct(c.Offered),
    rejection: pct(c.Rejected),
  };
};