import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, User, Loader2, AlertCircle } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, getFieldErrors } from "../utils/errors";
import "./Auth.css";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError("");
  };

  // Mirrors the backend rules (name 2-50, password min 8) plus a stronger password check
  const validate = () => {
    const next = {};
    const name = form.name.trim();

    if (!name) next.name = "Full name is required";
    else if (name.length < 2 || name.length > 50) next.name = "Name must be between 2 and 50 characters";

    if (!form.email.trim()) next.email = "Email is required";
    else if (!EMAIL_REGEX.test(form.email.trim())) next.email = "Enter a valid email address";

    if (!form.password) next.password = "Password is required";
    else if (form.password.length < 8) next.password = "Password must contain at least 8 characters";
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      next.password = "Use at least one letter and one number";

    if (!form.confirmPassword) next.confirmPassword = "Please confirm your password";
    else if (form.confirmPassword !== form.password) next.confirmPassword = "Passwords do not match";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setApiError("");
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setApiError(getErrorMessage(error));
      setErrors((prev) => ({ ...prev, ...getFieldErrors(error) }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start tracking your job applications in minutes."
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      {apiError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} /> <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        <div className="field">
          <label htmlFor="name">Full name</label>
          <div className={`input-wrap ${errors.name ? "has-error" : ""}`}>
            <User size={18} className="input-icon" />
            <input
              id="name"
              name="name"
              type="text"
              className="input"
              placeholder="Umesh Mahajan"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
            />
          </div>
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="email">Email address</label>
          <div className={`input-wrap ${errors.email ? "has-error" : ""}`}>
            <Mail size={18} className="input-icon" />
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput
            id="password"
            name="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            hasError={Boolean(errors.password)}
          />
          {errors.password
            ? <span className="field-error">{errors.password}</span>
            : <span className="field-hint">Minimum 8 characters with a letter and a number.</span>}
        </div>

        <div className="field">
          <label htmlFor="confirmPassword">Confirm password</label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            hasError={Boolean(errors.confirmPassword)}
          />
          {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? <><Loader2 size={16} className="spin" /> Creating account...</> : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}