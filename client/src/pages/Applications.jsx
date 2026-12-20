import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus, Search, X, Pencil, Trash2, ExternalLink, Inbox, SearchX, AlertCircle, RefreshCw,
  ChevronLeft, ChevronRight, FilterX,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";
import ApplicationModal from "../components/ApplicationModal";
import ConfirmDialog from "../components/ConfirmDialog";
import useApplications from "../hooks/useApplications";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  createApplication, updateApplication, deleteApplication,
} from "../services/applicationService";
import { STATUSES, JOB_TYPES } from "../utils/constants";
import { formatDate } from "../utils/helpers";
import { getErrorMessage } from "../utils/errors";
import "../components/ui.css";
import "./Applications.css";

const PAGE_SIZE = 10;
const EMPTY_FILTERS = { status: "", jobType: "", from: "", to: "" };
const isoDay = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

export default function Applications() {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const { applications, setApplications, loading, error, reload } = useApplications();

  // The search text lives in the URL so the top-bar search and this page stay in sync
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(() => (searchParams.get("new") === "1" ? { mode: "create" } : null));
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Remove the one-time ?new=1 flag from the URL after it opened the modal
  useEffect(() => {
    if (searchParams.get("new") === "1") {
      const next = new URLSearchParams(searchParams);
      next.delete("new");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const setSearch = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("search", value);
    else next.delete("search");
    setSearchParams(next, { replace: true });
    setPage(1);
  };

  const setFilter = (name, value) => {
    setFilters((f) => ({ ...f, [name]: value }));
    setPage(1);
  };

  const hasFilters = Boolean(search || filters.status || filters.jobType || filters.from || filters.to);

  const clearAll = () => {
    setFilters(EMPTY_FILTERS);
    setSearch("");
  };

  // ---------- Search + filters (applied to the real API data) ----------
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (q && ![a.company, a.jobTitle, a.location].some((v) => v?.toLowerCase().includes(q))) return false;
      if (filters.status && a.status !== filters.status) return false;
      if (filters.jobType && a.jobType !== filters.jobType) return false;
      const day = isoDay(a.appliedDate);
      if (filters.from && day < filters.from) return false;
      if (filters.to && day > filters.to) return false;
      return true;
    });
  }, [applications, search, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // ---------- Create / update / delete ----------
  const handleSave = async (payload) => {
    if (modal.mode === "edit") {
      const updated = await updateApplication(modal.app._id, payload);
      // The API returns the user as a plain id here, so keep the populated user we already have
      setApplications((list) =>
        list.map((a) => (a._id === updated._id ? { ...a, ...updated, user: a.user } : a))
      );
      toast.success("Application updated successfully");
    } else {
      const created = await createApplication(payload);
      setApplications((list) => [
        { ...created, user: { _id: user.id, name: user.name, email: user.email } },
        ...list,
      ]);
      toast.success("Application added successfully");
    }
    setModal(null);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteApplication(toDelete._id);
      setApplications((list) => list.filter((a) => a._id !== toDelete._id));
      toast.success("Application deleted");
      setToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const openCreate = () => setModal({ mode: "create" });

  const addButton = (
    <button className="btn btn-primary" onClick={openCreate}>
      <Plus size={17} /> Add Application
    </button>
  );

  return (
    <>
      <PageHeader
        title="Applications"
        subtitle={isAdmin ? "All applications on the platform." : "Manage and track all your job applications."}
      >
        {addButton}
      </PageHeader>

      {/* ---------- Search + filters ---------- */}
      <div className="card filter-bar">
        <div className="filter-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search by company, job title or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search applications"
          />
          {search && (
            <button className="filter-clear-x" onClick={() => setSearch("")} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>

        <select className="filter-select" value={filters.status} onChange={(e) => setFilter("status", e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <select className="filter-select" value={filters.jobType} onChange={(e) => setFilter("jobType", e.target.value)} aria-label="Filter by job type">
          <option value="">All job types</option>
          {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>

        <label className="filter-date">
          <span>From</span>
          <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilter("from", e.target.value)} />
        </label>
        <label className="filter-date">
          <span>To</span>
          <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilter("to", e.target.value)} />
        </label>

        <button className="btn btn-ghost filter-reset" onClick={clearAll} disabled={!hasFilters}>
          <FilterX size={16} /> Clear filters
        </button>
      </div>

      {/* ---------- Results ---------- */}
      <section className="card apps-card">
        {loading && (
          <div className="apps-skeleton">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 52 }} />)}
          </div>
        )}

        {!loading && error && (
          <div className="empty-state">
            <div className="empty-icon" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}><AlertCircle size={28} /></div>
            <h3>Couldn&apos;t load applications</h3>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={reload}><RefreshCw size={16} /> Try again</button>
          </div>
        )}

        {!loading && !error && applications.length === 0 && (
          <EmptyState icon={Inbox} title="No applications yet" text="Start tracking your job search by adding your first application.">
            {addButton}
          </EmptyState>
        )}

        {!loading && !error && applications.length > 0 && filtered.length === 0 && (
          <EmptyState icon={SearchX} title="No matching applications" text="Nothing matches your search or filters. Try changing or clearing them.">
            <button className="btn btn-primary" onClick={clearAll}><FilterX size={16} /> Clear all filters</button>
          </EmptyState>
        )}

        {!loading && !error && filtered.length > 0 && (
          <>
            <div className="apps-count">
              Showing <strong>{filtered.length}</strong> of <strong>{applications.length}</strong> application{applications.length === 1 ? "" : "s"}
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Job title</th>
                    {isAdmin && <th>Applicant</th>}
                    <th>Location</th>
                    <th>Applied</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((app) => (
                    <tr key={app._id}>
                      <td>
                        <div className="company-cell">
                          <span className="company-avatar">{app.company?.[0]?.toUpperCase() || "?"}</span>
                          <strong>{app.company}</strong>
                        </div>
                      </td>
                      <td>
                        <div>{app.jobTitle}</div>
                        {app.salary && <div className="cell-sub">{app.salary}</div>}
                      </td>
                      {isAdmin && <td>{app.user?.name || "-"}</td>}
                      <td className="cell-muted">{app.location || "-"}</td>
                      <td className="cell-muted">{formatDate(app.appliedDate)}</td>
                      <td><span className="badge badge-plain">{app.jobType}</span></td>
                      <td><StatusBadge status={app.status} /></td>
                      <td>
                        <div className="row-actions">
                          {app.jobLink && (
                            <a className="icon-btn" href={app.jobLink} target="_blank" rel="noopener noreferrer" title="Open job posting" aria-label="Open job posting">
                              <ExternalLink size={17} />
                            </a>
                          )}
                          <button className="icon-btn" title="Edit" aria-label={`Edit ${app.company}`} onClick={() => setModal({ mode: "edit", app })}>
                            <Pencil size={17} />
                          </button>
                          <button className="icon-btn icon-danger" title="Delete" aria-label={`Delete ${app.company}`} onClick={() => setToDelete(app)}>
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <span>Page {currentPage} of {totalPages}</span>
                <div>
                  <button className="icon-btn" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page"><ChevronLeft size={18} /></button>
                  <button className="icon-btn" onClick={() => setPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page"><ChevronRight size={18} /></button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {modal && (
        <ApplicationModal
          key={modal.app?._id || "new"}
          application={modal.mode === "edit" ? modal.app : null}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this application?"
          message={`"${toDelete.jobTitle}" at ${toDelete.company} will be permanently removed. This cannot be undone.`}
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}