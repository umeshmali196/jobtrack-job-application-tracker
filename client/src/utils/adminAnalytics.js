// Platform-wide numbers for the admin pages (real data from the API only).

const DAY = 24 * 60 * 60 * 1000;

export const computePlatformStats = (users, apps) => {
  const now = Date.now();
  const activeApplicants = new Set(apps.map((a) => a.user?._id).filter(Boolean)).size;
  return {
    totalUsers: users.length,
    admins: users.filter((u) => u.role === "admin").length,
    totalApplications: apps.length,
    last30Days: apps.filter((a) => now - new Date(a.createdAt).getTime() <= 30 * DAY).length,
    activeApplicants,
    offers: apps.filter((a) => a.status === "Offered").length,
  };
};

// New sign-ups per month for the last N months
export const monthlySignups = (users, months = 6) => {
  const now = new Date();
  const buckets = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: d.toLocaleDateString("en-GB", { month: "short" }),
      users: 0,
    });
  }
  const lookup = Object.fromEntries(buckets.map((b) => [b.key, b]));
  users.forEach((u) => {
    const d = new Date(u.createdAt);
    const b = lookup[`${d.getFullYear()}-${d.getMonth()}`];
    if (b) b.users += 1;
  });
  return buckets;
};

// Users with the most applications (works from the applications list alone)
export const topApplicants = (apps, limit = 8) => {
  const map = new Map();
  apps.forEach((a) => {
    const id = a.user?._id;
    if (!id) return;
    const entry = map.get(id) || { name: a.user.name || "Unknown", value: 0 };
    entry.value += 1;
    map.set(id, entry);
  });
  return [...map.values()].sort((x, y) => y.value - x.value || x.name.localeCompare(y.name)).slice(0, limit);
};