import { Link } from "react-router-dom";
import { ExternalLink, ArrowRight } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDate } from "../utils/helpers";
import "./ui.css";

export default function RecentApplications({ applications, showApplicant = false }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Job title</th>
            {showApplicant && <th>Applicant</th>}
            <th>Location</th>
            <th>Applied</th>
            <th>Type</th>
            <th>Status</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app._id}>
              <td>
                <div className="company-cell">
                  <span className="company-avatar">{app.company?.[0]?.toUpperCase() || "?"}</span>
                  <strong>{app.company}</strong>
                </div>
              </td>
              <td>{app.jobTitle}</td>
              {showApplicant && <td>{app.user?.name || "-"}</td>}
              <td className="cell-muted">{app.location || "-"}</td>
              <td className="cell-muted">{formatDate(app.appliedDate)}</td>
              <td><span className="badge badge-plain">{app.jobType}</span></td>
              <td><StatusBadge status={app.status} /></td>
              <td>
                <div className="row-actions">
                  {app.jobLink && (
                    <a
                      className="icon-btn"
                      href={app.jobLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open job posting"
                      aria-label="Open job posting"
                    >
                      <ExternalLink size={17} />
                    </a>
                  )}
                  <Link
                    className="icon-btn"
                    to={`/applications?search=${encodeURIComponent(app.company)}`}
                    title="View in Applications"
                    aria-label="View in Applications"
                  >
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}