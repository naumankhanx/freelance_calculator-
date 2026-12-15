import React, { useState, useEffect, useCallback } from "react";
import "./App.css";

const API = "http://localhost:8000";

const PROJECT_ICONS = {
  website: "🌐", ai: "🤖", automation: "⚙️", mobile_app: "📱", ecommerce: "🛒",
};
const FEATURE_ICONS = {
  admin_panel: "🔧", payment: "💳", seo: "🔍", authentication: "🔐",
  api_integration: "🔗", database: "🗄️", cloud_deploy: "☁️", analytics: "📊",
};
const CURR_SYMBOL = { USD: "$", PKR: "₨", EUR: "€", GBP: "£", INR: "₹" };
const DEFAULT_FORM = {
  project_type: "website", features: [], complexity: "medium",
  currency: "USD", client_name: "", project_name: "", experience_years: 2,
};
const formatMoney = value => new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format(Number(value || 0));

// ── SVG Meter Logo ────────────────────────────────────────────────────────────
function MeterLogo() {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="22" stroke="rgba(79,70,229,0.18)" strokeWidth="2" />
      <path d="M 10 34 A 16 16 0 1 1 38 34" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" fill="none"
        strokeDasharray="5 3" />
      <path d="M 10 34 A 16 16 0 0 1 34 12" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="24" cy="24" r="3" fill="#4f46e5" />
      <line x1="24" y1="24" x2="33" y2="14" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="24" r="1.5" fill="white" />
    </svg>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3200);
    return () => clearTimeout(t);
  }, [onClose]);
  const icons = { success: "✅", error: "❌", info: "💡" };
  return (
    <div className={`toast toast-${type}`}>
      <span>{icons[type]}</span>
      <span>{msg}</span>
    </div>
  );
}

// ── Animated Counter ──────────────────────────────────────────────────────────
function AnimNum({ value, pre = "", suf = "", decimals = 0 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let cur = 0;
    const step = value / 45;
    const t = setInterval(() => {
      cur += step;
      if (cur >= value) { setN(value); clearInterval(t); }
      else setN(Math.round(cur));
    }, 18);
    return () => clearInterval(t);
  }, [value]);
  return (
    <span>
      {pre}
      {new Intl.NumberFormat(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(n)}
      {suf}
    </span>
  );
}

// ── Progress Bar ──────────────────────────────────────────────────────────────
function Prog({ label, value, max }) {
  return (
    <div className="prog-row">
      <span className="prog-label">{label}</span>
      <progress className="prog-progress" value={value} max={max} aria-label={`${label}: ${value}`} />
      <span className="prog-count">{value}</span>
    </div>
  );
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "calculator", label: "Calculator",  icon: "🎯" },
  { id: "compare",    label: "Compare",     icon: "⚖️" },
  { id: "history",    label: "History",     icon: "📋" },
  { id: "analytics",  label: "Analytics",   icon: "📊" },
  { id: "model",      label: "AI Model",    icon: "🧠" },
];

// ═════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [activeTab, setActiveTab]           = useState("calculator");
  const [theme, setTheme]                   = useState("light");
  const [loading, setLoading]               = useState(false);
  const [toast, setToast]                   = useState(null);
  const [catalog, setCatalog]               = useState({});
  const [currencies, setCurrencies]         = useState({});

  // Calculator
  const [form, setForm] = useState(() => ({ ...DEFAULT_FORM, features: [] }));
  const [result,      setResult]      = useState(null);
  const [history,     setHistory]     = useState([]);
  const [analytics,   setAnalytics]   = useState(null);
  const [modelInfo,   setModelInfo]   = useState(null);

  // Compare
  const [ca, setCa] = useState({ project_type:"website", features:[], complexity:"low",  currency:"USD", project_name:"Option A" });
  const [cb, setCb] = useState({ project_type:"ai",      features:[], complexity:"high", currency:"USD", project_name:"Option B" });
  const [cmpResult, setCmpResult] = useState(null);

  const toast$ = (msg, type = "success") => setToast({ msg, type });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);

  useEffect(() => {
    fetch(`${API}/features`).then(r => r.json()).then(setCatalog).catch(() => {});
    fetch(`${API}/currencies`).then(r => r.json()).then(d => setCurrencies(d.rates || {})).catch(() => {});
  }, []);

  const fetchHistory   = useCallback(() => fetch(`${API}/history`).then(r=>r.json()).then(setHistory).catch(()=>{}), []);
  const fetchAnalytics = useCallback(() => fetch(`${API}/analytics`).then(r=>r.json()).then(setAnalytics).catch(()=>{}), []);
  const fetchModel     = useCallback(() => fetch(`${API}/model-info`).then(r=>r.json()).then(setModelInfo).catch(()=>{}), []);

  useEffect(() => {
    if (activeTab === "history")   fetchHistory();
    if (activeTab === "analytics") fetchAnalytics();
    if (activeTab === "model")     fetchModel();
  }, [activeTab, fetchHistory, fetchAnalytics, fetchModel]);

  const toggleFeature = (key, setFn) =>
    setFn(p => ({
      ...p,
      features: p.features.includes(key) ? p.features.filter(f => f !== key) : [...p.features, key],
    }));

  const calculate = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/calculate-price`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setResult(await r.json());
      toast$("Earnings estimated! 💰");
    } catch {
      toast$("Backend not running. Start FastAPI first!", "error");
    } finally { setLoading(false); }
  };

  const compare = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/compare`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projects: [ca, cb] }),
      });
      const d = await r.json();
      setCmpResult(d.comparison);
      toast$("Comparison done!");
    } catch {
      toast$("Backend not running!", "error");
    } finally { setLoading(false); }
  };

  const clearHistory = async () => {
    await fetch(`${API}/history`, { method: "DELETE" });
    setHistory([]);
    toast$("History cleared", "info");
  };

  const resetCalculator = () => {
    setForm({ ...DEFAULT_FORM, features: [] });
    setResult(null);
  };

  const pTypes   = catalog.project_types || {};
  const pFeats   = catalog.features      || {};
  const currKeys = Object.keys(currencies);
  const sym      = CURR_SYMBOL[form.currency] || "$";

  // ════════════════════════════════════════════════════════════════════════════
  return (
    <div className="app">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-meter"><MeterLogo /></div>
            <div className="logo-text">
              <span className="logo-the">The</span>
              <span className="logo-title">Earn-O-METER</span>
            </div>
          </div>
          <div className="header-right">
            <div className="badge-ai">
              <div className="badge-dot" />
              AI-assisted estimates
            </div>
            <button
              className="theme-toggle"
              type="button"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                </svg>
              )}
            </button>
            <span className="badge-version">v2.0</span>
          </div>
        </div>

        {/* ── Tabs ─────────────────────────────────────────────────────── */}
        <nav className="tab-bar" aria-label="Main navigation">
          {TABS.map(t => (
            <button
              key={t.id}
              type="button"
              className={`tab-btn ${activeTab === t.id ? "tab-active" : ""}`}
              onClick={() => setActiveTab(t.id)}
              aria-current={activeTab === t.id ? "page" : undefined}
            >
              <span className="tab-icon" aria-hidden="true">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {/* ── Main ───────────────────────────────────────────────────────── */}
      <main className="main">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Freelance pricing workspace</p>
            <h1>Price your next project with confidence.</h1>
            <p className="hero-description">
              Build a clear, data-informed estimate that reflects the value of your work.
            </p>
          </div>
          <div className="hero-note">
            <span className="hero-note-icon" aria-hidden="true">✦</span>
            <span><strong>Thoughtful estimates.</strong><br />Better client conversations.</span>
          </div>
        </section>

        {/* ═══════ CALCULATOR ═══════════════════════════════════════════ */}
        {activeTab === "calculator" && (
          <div className="two-col">

            {/* LEFT — Form */}
            <div className="card form-card">
              <div className="card-heading">
                <div>
                  <p className="section-kicker">01 / Configure</p>
                  <h2 className="card-title">Project details</h2>
                </div>
                <span className="card-heading-icon" aria-hidden="true">✎</span>
              </div>

              {/* Names */}
              <div className="form-text-row">
                <div className="field">
                  <label className="field-label" htmlFor="client-name">Client name</label>
                  <input
                    id="client-name"
                    placeholder="e.g. Ali Khan"
                    value={form.client_name}
                    onChange={e => setForm({ ...form, client_name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="project-name">Project name</label>
                  <input
                    id="project-name"
                    placeholder="e.g. Portfolio Site"
                    value={form.project_name}
                    onChange={e => setForm({ ...form, project_name: e.target.value })}
                  />
                </div>
              </div>

              {/* Project Type */}
              <div className="field">
                <div className="field-label">Project type</div>
                <div className="type-grid">
                  {Object.entries(pTypes).map(([k, v]) => (
                    <button
                      key={k}
                      type="button"
                      className={`type-card ${form.project_type === k ? "type-active" : ""}`}
                      onClick={() => setForm({ ...form, project_type: k })}
                      aria-pressed={form.project_type === k}
                    >
                      <span className="type-emoji">{v.icon || PROJECT_ICONS[k] || "💼"}</span>
                      <span className="type-name">{v.label || k}</span>
                      <span className="type-base">${v.price}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div className="field">
                <div className="field-label">
                  Features
                  <span className="badge-count">{form.features.length} selected</span>
                </div>
                <div className="feature-grid">
                  {Object.entries(pFeats).map(([k, v]) => {
                    const on = form.features.includes(k);
                    return (
                      <label key={k} className={`feature-chip ${on ? "chip-active" : ""}`}>
                        <input className="sr-only" type="checkbox" checked={on}
                          onChange={() => toggleFeature(k, setForm)} />
                        <span className="chip-icon">{FEATURE_ICONS[k] || "🔹"}</span>
                        <span className="chip-name">{v.label || k}</span>
                        <span className="chip-plus">+${v.price}</span>
                        {on && <span className="chip-check">✓</span>}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Complexity + Experience + Currency */}
              <div className="field">
                <div className="field-label">Complexity level</div>
                <div className="complexity-seg">
                  {[
                    { id:"low",    emoji:"🟢", label:"Low" },
                    { id:"medium", emoji:"🟡", label:"Medium" },
                    { id:"high",   emoji:"🔴", label:"High" },
                  ].map(c => (
                    <button
                      key={c.id}
                      type="button"
                      className={`seg-btn seg-${c.id} ${form.complexity === c.id ? "seg-active" : ""}`}
                      onClick={() => setForm({ ...form, complexity: c.id })}
                      aria-pressed={form.complexity === c.id}
                    >
                      {c.emoji} {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-bottom-row">
                <div className="field experience-field">
                  <label className="field-label" htmlFor="experience-years">Years of experience</label>
                  <div className="range-wrap">
                    <div className="range-val">
                      {form.experience_years} <span>yrs &nbsp;(+{Math.min(form.experience_years * 8, 60)}% bonus)</span>
                    </div>
                    <input
                      id="experience-years"
                      type="range" min="0" max="15" value={form.experience_years}
                      onChange={e => setForm({ ...form, experience_years: +e.target.value })}
                      aria-valuetext={`${form.experience_years} years`}
                    />
                    <div className="range-labels"><span>0</span><span>15 yrs</span></div>
                  </div>
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="currency">Currency</label>
                  <select id="currency" value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}>
                    {currKeys.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button className="btn-calc" type="button" onClick={calculate} disabled={loading}>
                  {loading
                    ? <><span className="spinner" /> Calculating…</>
                    : <>Calculate estimate <span aria-hidden="true">→</span></>
                  }
                </button>
                <button className="btn-secondary" type="button" onClick={resetCalculator}>
                  Reset
                </button>
              </div>
            </div>

            {/* RIGHT — Result */}
            <div className="card">
              {!result ? (
                <div className="result-placeholder">
                  <div className="placeholder-art" aria-hidden="true">✦</div>
                  <div className="placeholder-text">
                    <p className="section-kicker">Your estimate</p>
                    <h2>Ready when you are</h2>
                    <p>Complete your project details and calculate an estimate to see your pricing summary.</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="card-heading">
                    <div>
                      <p className="section-kicker">02 / Your results</p>
                      <h2 className="card-title">Pricing summary</h2>
                    </div>
                    <span className="result-status"><span /> Estimate ready</span>
                  </div>

                  {/* 4 price boxes */}
                  <div className="price-grid">
                    <div className="price-box price-est">
                      <div className="price-tag">Rule-based estimate</div>
                      <div className="price-val">
                        <span className="currency-sup">{sym}</span>
                        <AnimNum value={result.estimated_price} decimals={2} />
                      </div>
                    </div>
                    <div className="price-box price-rec">
                      <div className="price-tag">Recommended rate</div>
                      <div className="price-val">
                        <span className="currency-sup">{sym}</span>
                        <AnimNum value={result.recommended_price} decimals={2} />
                      </div>
                    </div>
                    <div className="price-box price-ai">
                      <div className="price-tag">AI prediction</div>
                      <div className="price-val">
                        <span className="currency-sup">{sym}</span>
                        <AnimNum value={result.ai_price} decimals={2} />
                      </div>
                    </div>
                    <div className="price-box price-time">
                      <div className="price-tag">Project timeline</div>
                      <div className="price-val">
                        <AnimNum value={result.timeline_days} suf=" days" />
                      </div>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="breakdown">
                    <div className="breakdown-title">Cost breakdown</div>
                    {Object.entries(result.breakdown || {}).map(([k, v]) => (
                      <div className="breakdown-row" key={k}>
                        <span className="breakdown-key">
                          {k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
                        </span>
                        <span className="breakdown-val">{sym}{formatMoney(v)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Features */}
                  {result.features_selected?.length > 0 && (
                    <div>
                      <div className="feat-result-title">Selected features</div>
                      <div className="feature-tags">
                        {result.features_selected.map(f => (
                          <span key={f} className="ftag">
                            {FEATURE_ICONS[f] || "🔹"} {f.replace(/_/g, " ")}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ═══════ COMPARE ══════════════════════════════════════════════ */}
        {activeTab === "compare" && (
          <div className="card">
            <div className="card-heading">
              <div>
                <p className="section-kicker">Compare scenarios</p>
                <h2 className="card-title">Find the right project price</h2>
              </div>
            </div>
            <div className="compare-grid">
              {[
                { label: "Option A", state: ca, setFn: setCa, cls: "col-a" },
                { label: "Option B", state: cb, setFn: setCb, cls: "col-b" },
              ].map(({ label, state, setFn, cls }) => {
                const optionId = label.toLowerCase().replace(/\s+/g, "-");
                return (
                  <div key={label} className={`compare-col ${cls}`}>
                    <div className="compare-col-heading">{label}</div>
                    <div className="field">
                      <label className="field-label" htmlFor={`${optionId}-name`}>Project name</label>
                      <input id={`${optionId}-name`} value={state.project_name}
                        onChange={e => setFn({ ...state, project_name: e.target.value })} />
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor={`${optionId}-type`}>Project type</label>
                      <select id={`${optionId}-type`} value={state.project_type}
                        onChange={e => setFn({ ...state, project_type: e.target.value })}>
                        {Object.entries(pTypes).map(([k, v]) => (
                          <option key={k} value={k}>{v.icon || PROJECT_ICONS[k]} {v.label || k}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor={`${optionId}-complexity`}>Complexity</label>
                      <select id={`${optionId}-complexity`} value={state.complexity}
                        onChange={e => setFn({ ...state, complexity: e.target.value })}>
                        {["low", "medium", "high"].map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="field">
                      <div className="field-label">Features</div>
                      <div className="feature-grid compare-feature-grid">
                        {Object.entries(pFeats).map(([k, v]) => {
                          const on = state.features.includes(k);
                          return (
                            <label key={k} className={`feature-chip ${on ? "chip-active" : ""}`}>
                              <input className="sr-only" type="checkbox" checked={on}
                                onChange={() => toggleFeature(k, setFn)} />
                              <span className="chip-icon" aria-hidden="true">{FEATURE_ICONS[k] || "🔹"}</span>
                              <span className="chip-name">{v.label || k}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button className="btn-calc compare-action" type="button"
              onClick={compare} disabled={loading}>
              {loading ? <><span className="spinner" /> Comparing…</> : <>Compare projects <span aria-hidden="true">→</span></>}
            </button>

            {cmpResult && cmpResult.length >= 2 && (
              <div className="compare-results">
                {cmpResult.map((r, i) => (
                  <div key={i} className={`cmp-box cmp-box-${i === 0 ? "a" : "b"}`}>
                    <div className="cmp-label">{r.project_name}</div>
                    <div className="cmp-price">${formatMoney(r.estimated_price)}</div>
                    <div className="cmp-meta">
                      🧠 AI: ${r.ai_price?.toLocaleString()}<br />
                      ⏱ {r.timeline_days} days &nbsp;·&nbsp;
                      🔧 {r.features_selected?.length || 0} features
                    </div>
                  </div>
                ))}
                <div className="cmp-winner">
                  <span className="cmp-winner-icon">🏆</span>
                  {(() => {
                    const diff = Math.abs(cmpResult[0].estimated_price - cmpResult[1].estimated_price);
                    const pct  = Math.round((diff / Math.max(cmpResult[0].estimated_price, cmpResult[1].estimated_price)) * 100);
                    const cheaper = cmpResult[0].estimated_price < cmpResult[1].estimated_price
                      ? cmpResult[0].project_name : cmpResult[1].project_name;
                    return `${cheaper} is ${pct}% more affordable`;
                  })()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══════ HISTORY ══════════════════════════════════════════════ */}
        {activeTab === "history" && (
          <div className="card">
            <div className="card-title-row">
              <div>
                <p className="section-kicker">Your recent work</p>
                <h2 className="card-title">Calculation history</h2>
              </div>
              {history.length > 0 && (
                <button className="btn-danger" type="button" onClick={clearHistory}>Clear history</button>
              )}
            </div>
            {history.length === 0 ? (
              <div className="empty-state">
                <div className="e-icon">📭</div>
                <p>No history yet. Calculate your first project to see records here!</p>
              </div>
            ) : (
              <div className="history-list">
                {[...history].reverse().map((h, i) => (
                  <div key={i} className="history-item">
                    <span className="history-emoji">{PROJECT_ICONS[h.project_type] || "💼"}</span>
                    <div className="history-body">
                      <div className="history-title">{h.project_name || "Unnamed Project"}</div>
                      <div className="history-sub">
                        {h.client || "Anonymous"}
                        <span className="history-sep">·</span>
                        {h.project_type}
                        <span className="history-sep">·</span>
                        {h.complexity} complexity
                        <span className="history-sep">·</span>
                        {new Date(h.timestamp).toLocaleString()}
                      </div>
                    </div>
                    <div className="history-right">
                      <span className="history-price">
                        {CURR_SYMBOL[h.currency] || "$"}{formatMoney(h.estimated_price)}
                      </span>
                      <span className="history-days">{h.timeline_days} days</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══════ ANALYTICS ════════════════════════════════════════════ */}
        {activeTab === "analytics" && (
          <div className="card">
            <div className="card-title-row">
              <div>
                <p className="section-kicker">Portfolio insights</p>
                <h2 className="card-title">Analytics overview</h2>
              </div>
            </div>
            {!analytics || analytics.message ? (
              <div className="empty-state">
                <div className="e-icon">📊</div>
                <p>Calculate a few projects first to generate analytics insights.</p>
              </div>
            ) : (
              <>
                <div className="stats-grid">
                  {[
                    { cls: "stat-box-1", icon: "💼", val: analytics.total_projects, label: "Total Projects" },
                    { cls: "stat-box-2", icon: "💵", val: `$${formatMoney(analytics.average_price)}`, label: "Avg Price" },
                    { cls: "stat-box-3", icon: "🔺", val: `$${formatMoney(analytics.max_price)}`, label: "Highest" },
                    { cls: "stat-box-4", icon: "🔻", val: `$${formatMoney(analytics.min_price)}`, label: "Lowest" },
                  ].map((s, i) => (
                    <div key={i} className={`stat-box ${s.cls}`}>
                      <div className="stat-icon">{s.icon}</div>
                      <span className="stat-num">{s.val}</span>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="analytics-row">
                  <div className="analytics-col">
                    <h3>Project Types</h3>
                    {Object.entries(analytics.type_distribution || {}).map(([t, c]) => (
                      <Prog key={t} label={`${PROJECT_ICONS[t] || "💼"} ${t}`}
                      value={c} max={analytics.total_projects} />
                    ))}
                  </div>
                  <div className="analytics-col">
                    <h3>Feature Popularity</h3>
                    {Object.entries(analytics.feature_popularity || {})
                      .sort((a, b) => b[1] - a[1]).slice(0, 6)
                      .map(([f, c]) => (
                        <Prog key={f} label={`${FEATURE_ICONS[f] || "🔹"} ${f.replace(/_/g, " ")}`}
                          value={c} max={analytics.total_projects} />
                      ))}
                  </div>
                </div>

                <div className="insight-cards">
                  <div className="insight-card">
                    <span className="insight-icon">🏆</span>
                    <div className="insight-info">
                      <span>Most Popular Type</span>
                      <strong>{PROJECT_ICONS[analytics.most_popular_type]} {analytics.most_popular_type}</strong>
                    </div>
                  </div>
                  <div className="insight-card">
                    <span className="insight-icon">⭐</span>
                    <div className="insight-info">
                      <span>Most Requested Feature</span>
                      <strong>{FEATURE_ICONS[analytics.top_feature]} {analytics.top_feature?.replace(/_/g, " ")}</strong>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ═══════ AI MODEL ═════════════════════════════════════════════ */}
        {activeTab === "model" && (
          <div className="card">
            <div className="card-title-row">
              <div>
                <p className="section-kicker">Transparent by design</p>
                <h2 className="card-title">Model details</h2>
              </div>
            </div>
            {!modelInfo ? (
              <div className="empty-state">
                <div className="lg-spinner" />
              </div>
            ) : (
              <>
                <div className="model-header">
                  <div className="model-brain">🤖</div>
                  <div>
                    <div className="model-title">
                      {modelInfo.algorithm} &nbsp;
                      <span>via {modelInfo.library}</span>
                    </div>
                    <div className="model-tagline">{modelInfo.accuracy_note}</div>
                  </div>
                </div>

                <div className="model-grid">
                  {[
                    { icon: "📈", label: "R² Score",      val: modelInfo.r2_score,            cls: modelInfo.r2_score > 0.8 ? "good" : "warn" },
                    { icon: "📉", label: "Mean Abs Error", val: `$${formatMoney(modelInfo.mean_absolute_error)}`, cls: "" },
                    { icon: "🗄️", label: "Training Rows", val: modelInfo.training_samples,    cls: "" },
                    { icon: "🧪", label: "Test Rows",      val: modelInfo.test_samples,        cls: "" },
                    { icon: "📦", label: "Total Samples",  val: modelInfo.total_samples,       cls: "" },
                    { icon: "🎯", label: "Target",         val: modelInfo.target,              cls: "" },
                  ].map((m, i) => (
                    <div key={i} className="model-stat">
                      <div className="model-stat-icon">{m.icon}</div>
                      <div className="model-stat-label">{m.label}</div>
                      <div className={`model-stat-val ${m.cls}`}>{m.val}</div>
                    </div>
                  ))}
                </div>

                <div className="model-features-section">
                  <div className="section-label">📥 Input Features Used</div>
                  <div className="feature-pills">
                    {modelInfo.features_used?.map(f => (
                      <span key={f} className="feat-pill">{f}</span>
                    ))}
                  </div>
                </div>

                <div className="section-label coefficient-label">Model coefficients</div>
                <div className="coeff-row">
                  {["project_type", "features_count", "complexity"].map((n, i) => (
                    <div key={n} className="coeff-card">
                      <div className="coeff-name">{n.replace(/_/g, " ")}</div>
                      <div className="coeff-val">{modelInfo.model_coefficients?.[i]?.toFixed(2)}</div>
                    </div>
                  ))}
                </div>

                <div className="model-note">
                  <span className="note-icon">📌</span>
                  <span>
                    Intercept: <strong>{modelInfo.model_intercept}</strong>
                    &nbsp;· Formula: price = (intercept) + (type×coeff) + (features×coeff) + (complexity×coeff)
                  </span>
                </div>
              </>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-title">
          The <strong>Earn-O-METER</strong> — AI-Powered Freelance Price Estimator
        </div>
        <div className="footer-stack">
          <span className="stack-pill">⚛️ React</span>
          <span className="stack-pill">⚡ FastAPI</span>
          <span className="stack-pill">🧠 Scikit-learn</span>
          <span className="stack-pill">🐍 Python</span>
        </div>
        <div className="footer-credit">
          Built by <strong>Nauman Khan</strong> &amp; Group Members
        </div>
      </footer>
    </div>
  );
}