import { STATUS_COLORS } from "../utils/constants";
import "./ui.css";

export default function StatusBadge({ status }) {
  return (
    <span className="badge" style={{ "--tone": STATUS_COLORS[status] || "#6b7280" }}>
      {status}
    </span>
  );
}