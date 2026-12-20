// These values match your backend Mongoose enums exactly.
export const STATUSES = ["Applied", "Shortlisted", "Interview", "Offered", "Rejected"];
export const JOB_TYPES = ["Full-time", "Part-time", "Internship", "Contract"];

// One colour per status, used by badges, stat cards and charts
export const STATUS_COLORS = {
  Applied: "#3b82f6",
  Shortlisted: "#8b5cf6",
  Interview: "#f59e0b",
  Offered: "#10b981",
  Rejected: "#ef4444",
};

export const JOB_TYPE_COLORS = {
  "Full-time": "#6366f1",
  "Part-time": "#06b6d4",
  Internship: "#f59e0b",
  Contract: "#ec4899",
};