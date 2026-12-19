import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  TrendingDown,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  ExternalLink,
  Bell,
  Link2,
  AlertCircle,
  Search,
  PackageOpen,
  LayoutGrid,
  Target,
  Activity,
  Sparkles,
  Loader2,
  History,
  ShoppingBag,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

function ProductThumbnail({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="watch-thumb-fallback">
        <ShoppingBag size={20} />
      </div>
    );
  }

  return <img src={src} alt={alt} className="watch-thumb" onError={() => setFailed(true)} />;
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const urlInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [activeTab, setActiveTab] = useState("all"); // "all" | "alerts"
  const [searchQuery, setSearchQuery] = useState("");
  const [urlInput, setUrlInput] = useState(location.state?.prefillUrl || "");
  const [targetInput, setTargetInput] = useState("");
  const [formError, setFormError] = useState("");
  const [adding, setAdding] = useState(false);

  const [refreshingId, setRefreshingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [historyItem, setHistoryItem] = useState(null);

  useEffect(() => {
    let active = true;
    setLoadingList(true);
    setLoadError("");

    apiRequest("/products")
      .then((data) => {
        if (active) setItems(data.products || []);
      })
      .catch((err) => {
        if (active) setLoadError(err.message);
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const formatMoney = (amount, currency = "INR") => {
    if (amount === null || amount === undefined) return "—";
    if (currency === "USD") return `$${Number(amount).toLocaleString("en-US")}`;
    return `$${Number(amount).toLocaleString("en-IN")}`;
  };

  const formatTime = (iso) => {
    if (!iso) return "Just now";
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getInitials = (name = "U") =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setFormError("");

    const trimmed = urlInput.trim();
    if (!trimmed) {
      setFormError("Please paste an Amazon product URL.");
      return;
    }

    const parsedTarget = targetInput ? Number(targetInput) : undefined;
    if (parsedTarget !== undefined && (Number.isNaN(parsedTarget) || parsedTarget <= 0)) {
      setFormError("Target price must be a positive number.");
      return;
    }

    setAdding(true);
    try {
      const data = await apiRequest("/products", {
        method: "POST",
        body: JSON.stringify({
          url: trimmed,
          ...(parsedTarget !== undefined ? { targetPrice: parsedTarget } : {}),
        }),
      });
      setItems((prev) => [data.product, ...prev]);
      setUrlInput("");
      setTargetInput("");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleRefresh = async (id) => {
    setFormError("");
    setRefreshingId(id);
    try {
      const data = await apiRequest(`/products/${id}/refresh`, { method: "POST" });
      setItems((prev) => prev.map((item) => (item._id === id ? data.product : item)));
      if (historyItem?._id === id) {
        setHistoryItem(data.product);
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setRefreshingId(null);
    }
  };

  const handleDelete = async (id) => {
    setFormError("");
    setDeletingId(id);
    try {
      await apiRequest(`/products/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((item) => item._id !== id));
      if (historyItem?._id === id) {
        setHistoryItem(null);
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleFillSampleUrl = () => {
    setUrlInput("https://www.amazon.in/dp/B09XS7JWHH");
    setTargetInput("23500");
    setFormError("");
    urlInputRef.current?.focus();
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const alertsList = items.filter(
    (i) => i.targetPrice && i.currentPrice > 0 && i.currentPrice <= i.targetPrice
  );

  const visibleItems = items.filter((item) => {
    const matchesTab =
      activeTab === "all" ||
      (item.targetPrice && item.currentPrice > 0 && item.currentPrice <= item.targetPrice);

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q || item.title.toLowerCase().includes(q) || item.asin.toLowerCase().includes(q);

    return matchesTab && matchesSearch;
  });

  return (
    <div className="dash-shell">
      {/* Left Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-side-top">
          <div className="dash-side-brand">
            <Link to="/" className="brand">
              <span className="brand-badge">
                <TrendingDown size={18} />
              </span>
              PricePulse
            </Link>
          </div>

          <div>
            <div className="dash-nav-label">Workspace</div>
            <div className="dash-nav-list">
              <button
                type="button"
                className={`dash-nav-item ${activeTab === "all" ? "active" : ""}`}
                onClick={() => setActiveTab("all")}
              >
                <span className="dash-nav-left">
                  <LayoutGrid size={17} /> All Tracked
                </span>
                <span className="nav-count">{items.length}</span>
              </button>

              <button
                type="button"
                className={`dash-nav-item ${activeTab === "alerts" ? "active" : ""}`}
                onClick={() => setActiveTab("alerts")}
              >
                <span className="dash-nav-left">
                  <Bell size={17} /> Target Alerts
                </span>
                <span className="nav-count">{alertsList.length}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="dash-user-card">
          <div className="dash-user-row">
            <div className="user-avatar">{getInitials(user?.name)}</div>
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
              <div className="user-email">{user?.email}</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-outline"
            style={{ width: "100%", padding: "8px 12px", fontSize: "0.84rem" }}
            onClick={handleLogout}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="dash-content">
        <header className="dash-topbar">
          <div className="dash-topbar-title">
            <h1>{activeTab === "all" ? "Watchlist Overview" : "Target Price Alerts"}</h1>
            <span>Live Amazon.in tracking powered by Firecrawl &amp; MongoDB</span>
          </div>

          <div className="dash-search-wrap">
            <div className="dash-search">
              <Search size={15} color="#94a3b8" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or ASIN..."
              />
            </div>

            <button
              type="button"
              className="btn btn-outline mobile-only-logout"
              onClick={handleLogout}
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </header>

        <main className="dash-workspace">
          {/* KPI Strip */}
          <section className="kpi-grid">
            <div className="kpi-card">
              <div>
                <div className="stat-label">Tracked Products</div>
                <div className="kpi-val">{items.length}</div>
                <div className="kpi-sub">Saved in MongoDB</div>
              </div>
              <div className="kpi-icon orange">
                <LayoutGrid size={18} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="stat-label">Alerts Triggered</div>
                <div className="kpi-val" style={{ color: "#059669" }}>
                  {alertsList.length}
                </div>
                <div className="kpi-sub">At or below target price</div>
              </div>
              <div className="kpi-icon green">
                <Bell size={18} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="stat-label">With Target Set</div>
                <div className="kpi-val">{items.filter((i) => i.targetPrice).length}</div>
                <div className="kpi-sub">Custom INR thresholds</div>
              </div>
              <div className="kpi-icon">
                <Target size={18} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="stat-label">Scraper Engine</div>
                <div className="kpi-val" style={{ fontSize: "1.05rem", paddingTop: "4px", color: "#059669" }}>
                  Live (Firecrawl)
                </div>
                <div className="kpi-sub">Real-time Amazon fetch</div>
              </div>
              <div className="kpi-icon green">
                <Activity size={18} />
              </div>
            </div>
          </section>

          {/* Add Product Bar */}
          <section className="tracker-bar">
            <div className="tracker-bar-head">
              <h2>Track a New Amazon Product</h2>
              <span className="tracker-hint">
                Fetches live price via Firecrawl &amp; saves snapshot to MongoDB
              </span>
            </div>

            {(formError || loadError) && (
              <div className="form-error">
                <AlertCircle size={16} />
                <span>{formError || loadError}</span>
              </div>
            )}

            <form className="tracker-form" onSubmit={handleAddProduct}>
              <div className="input-box">
                <Link2 size={16} color="#94a3b8" />
                <input
                  ref={urlInputRef}
                  type="text"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="https://www.amazon.in/dp/B09XS7JWHH"
                  disabled={adding}
                />
              </div>

              <div className="input-box">
                <span style={{ color: "#64748b", fontWeight: 700 }}>$</span>
                <input
                  type="number"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  placeholder="Target price (optional)"
                  disabled={adding}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={adding}>
                {adding ? (
                  <>
                    <Loader2 size={16} className="spin" /> Fetching live price...
                  </>
                ) : (
                  <>
                    <Plus size={16} /> Track Product
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Loading / Empty / Watchlist Grid */}
          {loadingList ? (
            <section className="empty-panel">
              <Loader2 size={30} color="#ea580c" className="spin" />
              <p style={{ marginTop: "14px", marginBottom: 0 }}>Loading your tracked products...</p>
            </section>
          ) : items.length === 0 ? (
            <section className="empty-panel">
              <div className="empty-icon-wrap">
                <PackageOpen size={28} />
              </div>
              <h3>Your watchlist is empty</h3>
              <p>
                Paste any Amazon product link above to fetch its live price via Firecrawl and start
                building your price history.
              </p>
              <div className="empty-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => urlInputRef.current?.focus()}
                >
                  <Plus size={16} /> Add Your First Product
                </button>
                <button type="button" className="btn btn-outline" onClick={handleFillSampleUrl}>
                  <Sparkles size={15} color="#ea580c" /> Prefill Sample Amazon URL
                </button>
              </div>
            </section>
          ) : visibleItems.length === 0 ? (
            <section className="empty-panel">
              <div className="empty-icon-wrap">
                <Search size={26} />
              </div>
              <h3>No matching products</h3>
              <p>
                {activeTab === "alerts"
                  ? "None of your tracked items have hit their target price yet."
                  : `No tracked products matched "${searchQuery}".`}
              </p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setActiveTab("all");
                  setSearchQuery("");
                }}
              >
                Reset Filters
              </button>
            </section>
          ) : (
            <section className="watchlist-grid">
              {visibleItems.map((item) => {
                const hit =
                  item.targetPrice && item.currentPrice > 0 && item.currentPrice <= item.targetPrice;
                const isRefreshing = refreshingId === item._id;
                const isDeleting = deletingId === item._id;

                return (
                  <article className="watch-card" key={item._id}>
                    <div className="watch-card-top">
                      <div className="watch-title-wrap">
                        <ProductThumbnail src={item.image} alt={item.title} />
                        <div>
                          <div className="product-asin">
                            {item.currency || "INR"} • ASIN: {item.asin}
                          </div>
                          <div className="product-title">{item.title}</div>
                        </div>
                      </div>
                      {hit && (
                        <span className="drop-badge">
                          <Bell size={13} /> Target Hit
                        </span>
                      )}
                    </div>

                    <div className="price-stats">
                      <div className="stat-box">
                        <div className="stat-label">Current</div>
                        <div className="stat-value">
                          {formatMoney(item.currentPrice, item.currency)}
                        </div>
                      </div>
                      <div className="stat-box">
                        <div className="stat-label">Lowest</div>
                        <div className="stat-value highlight">
                          {formatMoney(item.lowestPrice, item.currency)}
                        </div>
                      </div>
                      <div className="stat-box">
                        <div className="stat-label">Target</div>
                        <div className="stat-value">
                          {item.targetPrice
                            ? formatMoney(item.targetPrice, item.currency)
                            : "Not set"}
                        </div>
                      </div>
                    </div>

                    <div className="watch-meta-row">
                      <span>Checked: {formatTime(item.lastCheckedAt)}</span>
                      <span>{item.priceHistory?.length || 1} snapshot(s)</span>
                    </div>

                    <div className="watch-actions">
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ flex: 1 }}
                        onClick={() => handleRefresh(item._id)}
                        disabled={isRefreshing || isDeleting}
                      >
                        <RefreshCw size={14} className={isRefreshing ? "spin" : ""} />
                        {isRefreshing ? "Checking..." : "Refresh"}
                      </button>

                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setHistoryItem(item)}
                        title="View Price History"
                      >
                        <History size={14} />
                      </button>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline"
                        style={{ textDecoration: "none" }}
                        title="Open on Amazon"
                      >
                        <ExternalLink size={14} />
                      </a>

                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => handleDelete(item._id)}
                        disabled={isDeleting || isRefreshing}
                        title="Remove tracking"
                      >
                        {isDeleting ? (
                          <Loader2 size={14} className="spin" />
                        ) : (
                          <Trash2 size={14} color="#dc2626" />
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </main>
      </div>

      {/* Price History Modal */}
      {historyItem && (
        <div className="modal-backdrop" onClick={() => setHistoryItem(null)}>
          <div className="modal-card" style={{ maxWidth: "480px" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="product-asin">ASIN: {historyItem.asin}</div>
                <h3 style={{ fontSize: "1.05rem" }}>Price History</h3>
              </div>
              <button className="modal-close" onClick={() => setHistoryItem(null)}>
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: "0.86rem", color: "#475569", marginBottom: "14px" }}>
              {historyItem.title}
            </p>

            <div className="price-stats">
              <div className="stat-box">
                <div className="stat-label">Lowest</div>
                <div className="stat-value highlight">
                  {formatMoney(historyItem.lowestPrice, historyItem.currency)}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Current</div>
                <div className="stat-value">
                  {formatMoney(historyItem.currentPrice, historyItem.currency)}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Highest</div>
                <div className="stat-value">
                  {formatMoney(historyItem.highestPrice, historyItem.currency)}
                </div>
              </div>
            </div>

            <div className="history-list">
              {[...(historyItem.priceHistory || [])].reverse().map((snap, idx) => (
                <div className="history-row" key={idx}>
                  <span style={{ color: "#475569" }}>{formatTime(snap.checkedAt)}</span>
                  <strong>{formatMoney(snap.price, historyItem.currency)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}