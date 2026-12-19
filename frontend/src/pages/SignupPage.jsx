import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  TrendingDown,
  User,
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

export default function SignupPage() {
  const { signup, loginDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefillUrl = location.state?.prefillUrl || "";
  const detectedAsin = location.state?.detectedAsin || "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await signup({ name, email, password });
      navigate("/dashboard", { state: { prefillUrl } });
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
      navigate("/dashboard", { state: { prefillUrl } });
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
            Build your personal <span>Amazon price watchlist.</span>
          </h2>
          <p>Create a free account to track products, compare historical lows, and catch real drops.</p>
          <div className="auth-perk-list">
            <div className="auth-perk">
              <CheckCircle2 size={18} color="#059669" /> Automatic ASIN extraction from URLs
            </div>
            <div className="auth-perk">
              <CheckCircle2 size={18} color="#059669" /> Track unlimited Amazon products
            </div>
            <div className="auth-perk">
              <CheckCircle2 size={18} color="#059669" /> Set custom INR target alerts
            </div>
          </div>
        </div>

        <div style={{ fontSize: "0.84rem", color: "#64748b" }}>
          Takes less than 20 seconds • Free forever for MVP
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-box">
          <Link to="/" className="back-link">
            <ArrowLeft size={15} /> Back to home
          </Link>

          <h1>Create your account</h1>
          <p className="auth-subtitle">
            {detectedAsin
              ? `Sign up to start tracking ASIN ${detectedAsin} right away.`
              : "Start monitoring Amazon price drops in seconds."}
          </p>

          {error && (
            <div className="form-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full name</label>
              <div className="input-box">
                <User size={17} color="#94a3b8" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rohan Verma"
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email address</label>
              <div className="input-box">
                <Mail size={17} color="#94a3b8" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rohan@example.com"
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
                  placeholder="Minimum 6 characters"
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
              {submitting ? "Creating account..." : "Create Account"} <ArrowRight size={16} />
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
            <Zap size={16} color="#ea580c" /> Skip &amp; Use Demo Account
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}