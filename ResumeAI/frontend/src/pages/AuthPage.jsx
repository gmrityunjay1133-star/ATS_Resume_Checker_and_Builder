import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FileText, Loader2, LogIn, UserPlus, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/authContext";

function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    targetRole: ""
  });
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isRegister && form.name.trim().length < 2) {
      toast.error("Please enter your full name (at least 2 characters).");
      return;
    }

    if (!form.email.trim() || !form.password) {
      toast.error("Email and password are required.");
      return;
    }

    if (isRegister && form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);

    try {
      if (isRegister) {
        await register(form);
        toast.success("Account created! Welcome to ResumeAI.");
      } else {
        await login({ email: form.email, password: form.password });
        toast.success("Welcome back!");
      }
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Authentication failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand-icon auth-icon">
            <FileText size={24} />
          </div>
          <h1>{isRegister ? "Create Your Account" : "Welcome Back"}</h1>
          <p>
            {isRegister
              ? "Save resumes, track ATS scan history, and use AI rewriting."
              : "Log in to access your dashboard, saved resumes, and ATS history."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <div className="form-group">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                placeholder="e.g., Mrityunjay Gupta"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              placeholder={isRegister ? "Minimum 6 characters" : "Enter password"}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label htmlFor="auth-role">Target Role (optional)</label>
              <input
                id="auth-role"
                type="text"
                placeholder="e.g., Full Stack Developer"
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
              />
            </div>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="spin" size={18} />
                {isRegister ? "Creating Account..." : "Signing In..."}
              </>
            ) : isRegister ? (
              <>
                <UserPlus size={18} />
                Create Account
              </>
            ) : (
              <>
                <LogIn size={18} />
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="auth-security-note">
          <ShieldCheck size={15} />
          <span>Protected with JWT authentication &amp; bcrypt hashing</span>
        </div>

        <p className="auth-switch">
          {isRegister ? (
            <>
              Already have an account? <Link to="/login">Sign in</Link>
            </>
          ) : (
            <>
              Don&apos;t have an account? <Link to="/register">Create one</Link>
            </>
          )}
        </p>
      </div>
    </main>
  );
}

export default AuthPage;
