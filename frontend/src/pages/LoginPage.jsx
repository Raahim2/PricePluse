import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  TrendingDown,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError("");
    setSubmitting(true);
    try {
      await loginDemo();
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <Link to="/" className="brand">
          <span className="brand-badge">
            <TrendingDown size={18} />
          </span>
          PricePulse
        </Link>

        <div className="auth-left-body">
          <h2>
            Welcome back to <span>smarter Amazon shopping.</span>
          </h2>
          <p>Sign in to view your tracked products, historical lows, and live target alerts.</p>
          <div className="auth-perk-list">
            <div className="auth-perk">
              <CheckCircle2 size={18} color="#059669" /> Private watchlist per account
            </div>
            <div className="auth-perk">
              <CheckCircle2 size={18} color="#059669" /> 1-click live Amazon price refresh
            </div>
            <div className="auth-perk">
              <CheckCircle2 size={18} color="#059669" /> Instant badge when target price hits
            </div>
          </div>
        </div>

        <div style={{ fontSize: "0.84rem", color: "#64748b" }}>
          Demo credentials: <strong>demo@pricepulse.in</strong> / <strong>Password123</strong>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-box">
          <Link to="/" className="back-link">
            <ArrowLeft size={15} /> Back to home
          </Link>

          <h1>Log in to your account</h1>
          <p className="auth-subtitle">Enter your details below to access your dashboard.</p>

          {error && (
            <div className="form-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email address</label>
              <div className="input-box">
                <Mail size={17} color="#94a3b8" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-box">
                <Lock size={17} color="#94a3b8" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "6px" }}
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign In"} <ArrowRight size={16} />
            </button>
          </form>

          <div className="divider">or</div>

          <button
            type="button"
            className="btn btn-outline"
            style={{ width: "100%" }}
            onClick={handleDemo}
            disabled={submitting}
          >
            <Zap size={16} color="#ea580c" /> Try Demo Account (1-Click)
          </button>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}