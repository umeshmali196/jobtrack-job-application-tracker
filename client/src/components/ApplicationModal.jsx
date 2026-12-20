import { useEffect, useState } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";
import { STATUSES, JOB_TYPES } from "../utils/constants";
import { getErrorMessage } from "../utils/errors";
import "./Modal.css";

const todayLocal = () => new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd

const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : todayLocal());

const buildInitial = (app) => ({
  company: app?.company || "",
  jobTitle: app?.jobTitle || "",
  location: app?.location || "",
  jobType: app?.jobType || "Full-time",
  salary: app?.salary || "",
  jobLink: app?.jobLink || "",
  appliedDate: toInputDate(app?.appliedDate),
  status: app?.status || "Applied",
  notes: app?.notes || "",
});

// Add + Edit form. Mount it only while open (parent uses a `key`), so state starts fresh each time.
export default function ApplicationModal({ application, onClose, onSave }) {
  const isEdit = Boolean(application);
  const [form, setForm] = useState(() => buildInitial(application));
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !saving && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [saving, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError("");
  };

  const validate = () => {
    const next = {};
    if (!form.company.trim()) next.company = "Company name is required";
    if (!form.jobTitle.trim()) next.jobTitle = "Job title is required";
    if (!form.appliedDate) next.appliedDate = "Applied date is required";
    if (form.jobLink.trim() && !/^https?:\/\/\S+\.\S+/i.test(form.jobLink.trim()))
      next.jobLink = "Enter a valid URL starting with http:// or https://";
    if (form.notes.length > 2000) next.notes = "Notes can be at most 2000 characters";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setApiError("");
    try {
      await onSave({
        company: form.company.trim(),
        jobTitle: form.jobTitle.trim(),
        location: form.location.trim(),
        jobType: form.jobType,
        salary: form.salary.trim(),
        jobLink: form.jobLink.trim(),
        appliedDate: form.appliedDate,
        status: form.status,
        notes: form.notes.trim(),
      });
    } catch (error) {
      setApiError(getErrorMessage(error));
      setSaving(false);
    }
  };

  const text = (name, label, placeholder, { full = false, type = "text", required = false } = {}) => (
    <div className={`field ${full ? "full" : ""}`}>
      <label htmlFor={name}>{label}{required && <span style={{ color: "var(--danger)" }}> *</span>}</label>
      <input
        id={name}
        name={name}
        type={type}
        className={`input plain ${errors[name] ? "invalid" : ""}`}
        placeholder={placeholder}
        value={form[name]}
        onChange={handleChange}
      />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  const select = (name, label, options) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} className="input plain" value={form[name]} onChange={handleChange}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <form className="modal" role="dialog" aria-modal="true" aria-labelledby="app-modal-title" onSubmit={handleSubmit} noValidate>
        <div className="modal-head">
          <div>
            <h2 id="app-modal-title">{isEdit ? "Edit application" : "Add application"}</h2>
            <p>{isEdit ? "Update the details of this application." : "Add a job you have applied for."}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} disabled={saving} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {apiError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} /> <span>{apiError}</span>
            </div>
          )}

          <div className="form-grid">
            {text("company", "Company name", "e.g. Infosys", { required: true })}
            {text("jobTitle", "Job title", "e.g. Software Engineer", { required: true })}
            {text("location", "Location", "e.g. Pune, Maharashtra")}
            {select("jobType", "Job type", JOB_TYPES)}
            {text("salary", "Salary / package", "e.g. 6 LPA")}
            {text("appliedDate", "Applied date", "", { type: "date", required: true })}
            {select("status", "Status", STATUSES)}
            {text("jobLink", "Job posting URL", "https://company.com/careers/123")}

            <div className="field full">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                className={`input plain ${errors.notes ? "invalid" : ""}`}
                placeholder="Recruiter name, interview rounds, follow-up reminders..."
                value={form.notes}
                onChange={handleChange}
              />
              <span className="field-counter">{form.notes.length}/2000</span>
              {errors.notes && <span className="field-error">{errors.notes}</span>}
            </div>
          </div>
        </div>

        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving
              ? <><Loader2 size={16} className="spin" /> Saving...</>
              : isEdit ? "Save changes" : "Add application"}
          </button>
        </div>
      </form>
    </div>
  );
}