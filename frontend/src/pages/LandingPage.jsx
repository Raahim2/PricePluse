import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  TrendingDown,
  Bell,
  ShieldCheck,
  ArrowRight,
  Link2,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  Zap,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const SAMPLE_PRODUCTS = [
  {
    id: "headphones",
    tab: "Headphones",
    asin: "B09XS7JWHH",
    title: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
    current: 24990,
    lowest: 22490,
    highest: 29990,
    target: 23500,
    dropPercent: 17,
    points: [29990, 28990, 29490, 27990, 26490, 24990, 25490, 22490, 24990],
  },
  {
    id: "keyboard",
    tab: "Keyboard",
    asin: "B08B3DK5Y4",
    title: "Keychron K2 Wireless Mechanical Keyboard (Hot-Swappable)",
    current: 7499,
    lowest: 6999,
    highest: 8999,
    target: 7500,
    dropPercent: 17,
    points: [8999, 8799, 8999, 8499, 7999, 8199, 7699, 7499, 7499],
  },
  {
    id: "ssd",
    tab: "SSD 1TB",
    asin: "B08KFS6SCF",
    title: "Crucial P3 1TB PCIe NVMe M.2 Internal SSD",
    current: 4899,
    lowest: 4599,
    highest: 6200,
    target: 4700,
    dropPercent: 21,
    points: [6200, 5950, 5800, 5600, 5400, 5100, 4999, 4599, 4899],
  },
];

function PriceSparkline({ points }) {
  const width = 380;
  const height = 105;
  const pad = 10;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;

  const coords = points.map((val, idx) => {
    const x = pad + (idx / (points.length - 1)) * (width - pad * 2);
    const y = height - pad - ((val - min) / range) * (height - pad * 2);
    return { x, y };
  });

  const linePath = coords.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;
  const last = coords[coords.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "110px", display: "block" }}>
      <defs>
        <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ea580c" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ea580c" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#priceFill)" />
      <path d={linePath} fill="none" stroke="#ea580c" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r="5" fill="#ffffff" stroke="#ea580c" strokeWidth="3" />
    </svg>
  );
}

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedSample, setSelectedSample] = useState(SAMPLE_PRODUCTS[0]);
  const [amazonUrl, setAmazonUrl] = useState("");
  const [urlFeedback, setUrlFeedback] = useState(null);

  const formatINR = (num) => `$${num.toLocaleString("en-IN")}`;

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    const trimmed = amazonUrl.trim();
    if (!trimmed) {
      setUrlFeedback({ type: "err", msg: "Paste an Amazon product URL to continue." });
      return;
    }
    const asinMatch = trimmed.match(/amazon\.(in|com)\/.*?(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
    if (!asinMatch) {
      setUrlFeedback({
        type: "err",
        msg: "Enter a valid Amazon URL containing /dp/ASIN (e.g. amazon.in/dp/B09XS7JWHH).",
      });
      return;
    }

    if (user) {
      navigate("/dashboard", { state: { prefillUrl: trimmed } });
    } else {
      navigate("/signup", { state: { prefillUrl: trimmed, detectedAsin: asinMatch[2].toUpperCase() } });
    }
  };

  return (
    <div>
      {/* Navbar */}
      <header className="navbar">
        <div className="container nav-inner">
          <Link to="/" className="brand">
            <span className="brand-badge">
              <TrendingDown size={18} />
            </span>
            PricePulse
          </Link>

          <nav className="nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it Works</a>
            <a href="#preview">Live Preview</a>
          </nav>

          <div className="nav-actions">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary" style={{ textDecoration: "none" }}>
                Go to Dashboard <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" style={{ textDecoration: "none" }}>
                  Login
                </Link>
                <Link to="/signup" className="btn btn-primary" style={{ textDecoration: "none" }}>
                  Get Started <ArrowRight size={16} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero" id="preview">
        <div className="container hero-grid">
          <div>
            <div className="pill">
              <Sparkles size={14} /> Built for Amazon.in Smart Shoppers
            </div>
            <h1>
              Stop Overpaying on Amazon. <span>Track Every Price Drop.</span>
            </h1>
            <p className="hero-sub">
              Paste any Amazon product link, inspect real historical prices instead of inflated MRP tags,
              and get alerted the moment your target price hits.
            </p>

            <form className="url-form" onSubmit={handleTrackSubmit}>
              <div className="url-input-wrap">
                <Link2 size={18} color="#94a3b8" />
                <input
                  type="text"
                  value={amazonUrl}
                  onChange={(e) => {
                    setAmazonUrl(e.target.value);
                    if (urlFeedback) setUrlFeedback(null);
                  }}
                  placeholder="https://www.amazon.in/dp/B09XS7JWHH"
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Track Price <ArrowRight size={16} />
              </button>
            </form>

            {urlFeedback && (
              <div className={`url-feedback ${urlFeedback.type}`}>
                {urlFeedback.type === "ok" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{urlFeedback.msg}</span>
              </div>
            )}

            <div className="trust-row">
              <span className="trust-item">
                <CheckCircle2 size={15} color="#059669" /> Clean ASIN Tracking
              </span>
              <span className="trust-item">
                <CheckCircle2 size={15} color="#059669" /> Historical Low &amp; High
              </span>
              <span className="trust-item">
                <CheckCircle2 size={15} color="#059669" /> Instant Target Alerts
              </span>
            </div>
          </div>

          {/* Interactive Dashboard Preview Card */}
          <div className="preview-card">
            <div className="preview-topbar">
              <div className="dots">
                <span />
                <span />
                <span />
              </div>
              <div className="sample-tabs">
                {SAMPLE_PRODUCTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`sample-tab ${selectedSample.id === item.id ? "active" : ""}`}
                    onClick={() => setSelectedSample(item)}
                  >
                    {item.tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="preview-body">
              <div className="product-head">
                <div>
                  <div className="product-asin">AMAZON.IN • ASIN: {selectedSample.asin}</div>
                  <div className="product-title">{selectedSample.title}</div>
                </div>
                <span className="drop-badge">
                  <TrendingDown size={14} /> -{selectedSample.dropPercent}% vs High
                </span>
              </div>

              <div className="price-stats">
                <div className="stat-box">
                  <div className="stat-label">Current Price</div>
                  <div className="stat-value">{formatINR(selectedSample.current)}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Lowest Seen</div>
                  <div className="stat-value highlight">{formatINR(selectedSample.lowest)}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Target Price</div>
                  <div className="stat-value">{formatINR(selectedSample.target)}</div>
                </div>
              </div>

              <div className="chart-box">
                <div className="chart-header">
                  <span>30-Day Price History</span>
                  <span>Peak: {formatINR(selectedSample.highest)}</span>
                </div>
                <PriceSparkline points={selectedSample.points} />
              </div>

              <div className="alert-strip">
                <span>
                  {selectedSample.current <= selectedSample.target
                    ? "Target price reached! Ready to buy."
                    : `Drop ${formatINR(selectedSample.current - selectedSample.target)} away from your target`}
                </span>
                <Bell size={16} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" id="features">
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">Why PricePulse</div>
            <h2>Built to catch real deals, not fake sales</h2>
            <p>Everything you need to monitor Amazon prices cleanly in one fast personal dashboard.</p>
          </div>

          <div className="cards-3">
            <div className="feature-card">
              <div className="icon-box">
                <BarChart3 size={22} />
              </div>
              <h3>Historical Price Graphs</h3>
              <p>
                Spot inflated &quot;limited time&quot; discounts instantly by comparing today&apos;s price against
                past lows, highs, and averages.
              </p>
            </div>

            <div className="feature-card">
              <div className="icon-box">
                <Bell size={22} />
              </div>
              <h3>Target Price Alerts</h3>
              <p>
                Set the exact amount you are willing to pay. PricePulse highlights products the moment
                their live price drops below your target.
              </p>
            </div>

            <div className="feature-card">
              <div className="icon-box">
                <ShieldCheck size={22} />
              </div>
              <h3>Smart ASIN Deduplication</h3>
              <p>
                Messy referral parameters are stripped automatically to extract the clean Amazon ASIN so
                your watchlist stays organized.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section section-soft" id="how-it-works">
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">How It Works</div>
            <h2>Start tracking in under 30 seconds</h2>
            <p>Three simple steps from product link to automatic price monitoring.</p>
          </div>

          <div className="cards-3">
            <div className="feature-card">
              <span className="step-num">STEP 01</span>
              <h3>Create Your Account</h3>
              <p>
                Sign up in seconds to unlock your private watchlist dashboard where all your tracked
                Amazon items stay saved.
              </p>
            </div>

            <div className="feature-card">
              <span className="step-num">STEP 02</span>
              <h3>Paste an Amazon Link</h3>
              <p>
                Drop any Amazon product URL along with your ideal target price. We fetch the live price
                and start recording snapshots.
              </p>
            </div>

            <div className="feature-card">
              <span className="step-num">STEP 03</span>
              <h3>Refresh &amp; Save Money</h3>
              <p>
                Check price movements over time, refresh live prices in one click, and buy only when
                the deal is genuinely at its lowest.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container">
          <div className="cta-box">
            <h2>Ready to build your Amazon watchlist?</h2>
            <p>Stop refreshing product tabs manually. Let PricePulse track every fluctuation for you.</p>
            <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
              <Link to="/signup" className="btn btn-primary" style={{ textDecoration: "none" }}>
                <Zap size={16} /> Create Free Account
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ textDecoration: "none" }}>
                Sign In to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, color: "#0f172a" }}>
            <TrendingDown size={16} color="#ea580c" /> PricePulse
          </div>
          <div>MERN Stack Assessment Project • Amazon Price Tracker</div>
        </div>
      </footer>
    </div>
  );
}