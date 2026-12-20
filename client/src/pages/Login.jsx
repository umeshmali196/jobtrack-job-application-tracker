import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, Loader2, AlertCircle } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, getFieldErrors } from "../utils/errors";
import "./Auth.css";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [form, setForm] = useState({ email: "", password: "", remember: true });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError("");
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = "Email is required";
    else if (!EMAIL_REGEX.test(form.email.trim())) next.email = "Enter a valid email address";
    if (!form.password) next.password = "Password is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setApiError("");
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
        remember: form.remember,
      });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setApiError(getErrorMessage(error));
      setErrors((prev) => ({ ...prev, ...getFieldErrors(error) }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue managing your job applications."
      footer={<>Don&apos;t have an account? <Link to="/register">Create one</Link></>}
    >
      {apiError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} /> <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="auth-form">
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
            placeholder="Enter your password"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            hasError={Boolean(errors.password)}
          />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        <label className="checkbox">
          <input type="checkbox" name="remember" checked={form.remember} onChange={handleChange} />
          <span>Remember me</span>
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? <><Loader2 size={16} className="spin" /> Logging in...</> : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}