import { useMemo, useState } from "react";
import {
  Search, X, ShieldCheck, ShieldOff, Trash2, AlertCircle, RefreshCw, UserX, Users as UsersIcon,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";
import MissingAdminApi from "../components/MissingAdminApi";
import useUsers from "../hooks/useUsers";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { updateUserRole, deleteUser } from "../services/adminService";
import { getErrorMessage } from "../utils/errors";
import { formatDate, getInitials } from "../utils/helpers";
import "../components/ui.css";
import "./Dashboard.css";
import "./Admin.css";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const { users, setUsers, loading, error, notFound, reload } = useUsers();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [confirm, setConfirm] = useState(null); // { type: "role" | "delete", user }
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [users, search, roleFilter]);

  const adminCount = users.filter((u) => u.role === "admin").length;
  const isMe = (u) => String(u._id) === String(me?.id);

  const runConfirm = async () => {
    const { type, user } = confirm;
    setBusy(true);
    try {
      if (type === "role") {
        const next = user.role === "admin" ? "user" : "admin";
        const updated = await updateUserRole(user._id, next);
        setUsers((list) => list.map((u) => (u._id === user._id ? { ...u, role: updated.role } : u)));
        toast.success(`${user.name} is now ${next === "admin" ? "an administrator" : "a regular user"}`);
      } else {
        const result = await deleteUser(user._id);
        setUsers((list) => list.filter((u) => u._id !== user._id));
        toast.success(`${user.name} deleted${result.deletedApplications ? ` with ${result.deletedApplications} application${result.deletedApplications === 1 ? "" : "s"}` : ""}`);
      }
      setConfirm(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const dialog = () => {
    if (!confirm) return null;
    const { type, user } = confirm;

    if (type === "delete") {
      return (
        <ConfirmDialog
          title={`Delete ${user.name}?`}
          message={`This permanently deletes the account and ${user.applicationCount} application${user.applicationCount === 1 ? "" : "s"}. This cannot be undone.`}
          confirmLabel="Delete user"
          loadingLabel="Deleting..."
          loading={busy}
          onConfirm={runConfirm}
          onCancel={() => setConfirm(null)}
        />
      );
    }

    const promoting = user.role !== "admin";
    return (
      <ConfirmDialog
        variant="primary"
        icon={promoting ? ShieldCheck : ShieldOff}
        title={promoting ? `Make ${user.name} an admin?` : `Remove admin access for ${user.name}?`}
        message={promoting
          ? "Administrators can see every user and every application, and manage users."
          : "They will become a regular user and lose access to the admin pages."}
        confirmLabel={promoting ? "Make admin" : "Remove admin"}
        loadingLabel="Saving..."
        loading={busy}
        onConfirm={runConfirm}
        onCancel={() => setConfirm(null)}
      />
    );
  };

  return (
    <>
      <PageHeader
        title="Users"
        subtitle={loading || notFound ? "Manage accounts and roles." : `${users.length} user${users.length === 1 ? "" : "s"}, ${adminCount} administrator${adminCount === 1 ? "" : "s"}.`}
      />

      {notFound && <MissingAdminApi />}

      {!notFound && (
        <>
          <div className="card filter-bar">
            <div className="filter-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search users"
              />
              {search && (
                <button className="filter-clear-x" onClick={() => setSearch("")} aria-label="Clear search"><X size={15} /></button>
              )}
            </div>
            <select className="filter-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role">
              <option value="">All roles</option>
              <option value="admin">Administrators</option>
              <option value="user">Regular users</option>
            </select>
          </div>

          <section className="card apps-card">
            {loading && (
              <div className="apps-skeleton">
                {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 52 }} />)}
              </div>
            )}

            {!loading && error && (
              <div className="empty-state">
                <div className="empty-icon" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}><AlertCircle size={28} /></div>
                <h3>Couldn&apos;t load users</h3>
                <p>{error}</p>
                <button className="btn btn-primary" onClick={reload}><RefreshCw size={16} /> Try again</button>
              </div>
            )}

            {!loading && !error && users.length === 0 && (
              <EmptyState icon={UsersIcon} title="No users yet" text="Registered users will appear here." />
            )}

            {!loading && !error && users.length > 0 && filtered.length === 0 && (
              <EmptyState icon={UserX} title="No matching users" text="Try a different name, email or role filter." />
            )}

            {!loading && !error && filtered.length > 0 && (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Joined</th>
                      <th>Applications</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <div className="company-cell">
                            <span className="avatar">{getInitials(u.name)}</span>
                            <div className="user-cell-text">
                              <strong>{u.name}{isMe(u) && <span className="you-tag">You</span>}</strong>
                              <span>{u.email}</span>
                            </div>
                          </div>
                        </td>
                        <td><span className={`badge role-${u.role}`}>{u.role}</span></td>
                        <td className="cell-muted">{formatDate(u.createdAt)}</td>
                        <td>{u.applicationCount}</td>
                        <td>
                          <div className="row-actions">
                            {isMe(u) ? (
                              <span className="cell-muted">-</span>
                            ) : (
                              <>
                                <button
                                  className="icon-btn"
                                  title={u.role === "admin" ? "Remove admin access" : "Make admin"}
                                  aria-label={`${u.role === "admin" ? "Remove admin access for" : "Make admin"} ${u.name}`}
                                  onClick={() => setConfirm({ type: "role", user: u })}
                                >
                                  {u.role === "admin" ? <ShieldOff size={17} /> : <ShieldCheck size={17} />}
                                </button>
                                <button
                                  className="icon-btn icon-danger"
                                  title={u.role === "admin" ? "Remove admin access before deleting" : "Delete user"}
                                  aria-label={`Delete ${u.name}`}
                                  disabled={u.role === "admin"}
                                  onClick={() => setConfirm({ type: "delete", user: u })}
                                >
                                  <Trash2 size={17} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {dialog()}
    </>
  );
}