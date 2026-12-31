
import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  TrendingUp,
  Wallet,
  AlertTriangle,
  CalendarDays,
  LayoutDashboard,
  BookOpen,
  BarChart3,
  ShieldCheck,
  CircleAlert,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Landmark,
  Users,
  Menu,
  X,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

import "./App.css";

const API_URL = "https://a-company-story-backend.onrender.com";

function getIssueId(issue) {
  return issue.issue_id || `${issue.type}|${issue.year || "General"}`;
}

function formatNumber(value, decimals = 2) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";

  return number.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatCurrency(value) {
  return `₹${formatNumber(value)} L`;
}

function formatPercentage(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return `${number > 0 ? "+" : ""}${formatNumber(number, 1)}%`;
}

function getStatusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function App() {
  const [company, setCompany] = useState(null);
  const [financials, setFinancials] = useState(null);
  const [quality, setQuality] = useState(null);
  const [story, setStory] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewStatuses, setReviewStatuses] = useState({});
  const [savingIssue, setSavingIssue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const endpoints = [
          "/api/company",
          "/api/company/financial-analysis",
          "/api/company/quality",
          "/api/company/story",
          "/api/company/reviews",
        ];

        const responses = await Promise.all(
          endpoints.map((endpoint) => fetch(`${API_URL}${endpoint}`))
        );

        const failedResponse = responses.find(
          (response) => !response.ok
        );

        if (failedResponse) {
          throw new Error(
            `API request failed: ${failedResponse.status}`
          );
        }

        const [
          companyData,
          financialData,
          qualityData,
          storyData,
          reviewData,
        ] = await Promise.all(
          responses.map((response) => response.json())
        );

        setCompany(companyData);
        setFinancials(financialData);
        setQuality(qualityData);
        setStory(storyData);

        const savedStatuses = {};

        Object.entries(reviewData.reviews || {}).forEach(
          ([issueId, review]) => {
            savedStatuses[issueId] = review.status;
          }
        );

        setReviewStatuses(savedStatuses);
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError(err.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const issues = quality?.issues || [];
  const yearlyData = financials?.yearly_analysis || [];
  const events = story?.company_events || [];

  const updateReviewStatus = async (issue, newStatus) => {
    const issueId = getIssueId(issue);
    const previousStatus = reviewStatuses[issueId] || "Pending";

    setReviewStatuses((previous) => ({
      ...previous,
      [issueId]: newStatus,
    }));

    setSavingIssue(issueId);

    try {
      const response = await fetch(
        `${API_URL}/api/company/reviews`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            issue_id: issueId,
            status: newStatus,
            comment: "",
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail || "Unable to save review status."
        );
      }
    } catch (err) {
      console.error("Review save error:", err);

      setReviewStatuses((previous) => ({
        ...previous,
        [issueId]: previousStatus,
      }));

      alert(`Could not save review: ${err.message}`);
    } finally {
      setSavingIssue("");
    }
  };

  const reviewCounts = useMemo(() => {
    return issues.reduce(
      (counts, issue) => {
        const status =
          reviewStatuses[getIssueId(issue)] || "Pending";

        counts[status] = (counts[status] || 0) + 1;
        return counts;
      },
      {
        Pending: 0,
        "Under Review": 0,
        Resolved: 0,
      }
    );
  }, [issues, reviewStatuses]);

  const highestRevenue = story?.financial_summary?.highest_revenue_lakhs;
  const highestRevenueYear =
    story?.financial_summary?.highest_revenue_year;

  const highestProfit = story?.financial_summary?.highest_profit_lakhs;
  const highestProfitYear =
    story?.financial_summary?.highest_profit_year;

  const peakRevenueRecord = [...yearlyData]
    .filter((item) => Number.isFinite(Number(item.revenue_lakhs)))
    .sort(
      (a, b) =>
        Number(b.revenue_lakhs) - Number(a.revenue_lakhs)
    )[0];

  const peakProfitRecord = [...yearlyData]
    .filter((item) => Number.isFinite(Number(item.profit_lakhs)))
    .sort(
      (a, b) =>
        Number(b.profit_lakhs) - Number(a.profit_lakhs)
    )[0];

  const latestRecord = yearlyData[yearlyData.length - 1];

  const chartData = yearlyData.map((item) => ({
    ...item,
    shortYear: item.financial_year
      ? item.financial_year.replace("20", "")
      : "",
  }));

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "business-story", label: "Business Story", icon: BookOpen },
    { id: "financial-performance", label: "Financials", icon: BarChart3 },
    { id: "business-insights", label: "Insights", icon: TrendingUp },
    { id: "data-quality", label: "Data Quality", icon: ShieldCheck },
    { id: "company-timeline", label: "Timeline", icon: CalendarDays },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">
          <Building2 size={28} />
        </div>
        <h2>FileSure</h2>
        <p>Preparing company intelligence...</p>
        <div className="loading-line" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <AlertTriangle size={32} />
        <h2>Unable to load FileSure</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    );
  }

  if (!company || !financials || !quality || !story) {
    return (
      <div className="error-screen">
        <AlertTriangle size={32} />
        <h2>Dashboard data is incomplete.</h2>
        <p>Please check that the backend API is running correctly.</p>
      </div>
    );
  }

  return (
    <div className="app">
      {/* TOP HEADER */}
      <header className="site-header">
        <div className="header-inner">
          <a href="#overview" className="brand">
            <div className="brand-mark">
              <Building2 size={22} />
            </div>
            <div>
              <strong>FileSure</strong>
              <span>MCA Filing Intelligence</span>
            </div>
          </a>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>

          <div className="header-meta">
            <span className="sync-indicator">
              <span className="sync-dot" />
              Company intelligence
            </span>
            <span className="header-divider" />
            <span className="header-record">INDIA · MCA RECORDS</span>
          </div>
        </div>
      </header>

      {/* STICKY SECTION NAVIGATION */}
      <nav
        className={`section-nav ${mobileMenuOpen ? "nav-open" : ""}`}
      >
        <div className="section-nav-inner">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={closeMobileMenu}
              >
                <Icon size={15} />
                {item.label}
                {item.id === "data-quality" && (
                  <span className="nav-count">{quality.total_issues}</span>
                )}
              </a>
            );
          })}
        </div>
      </nav>

      <main className="main-content">
        {/* COMPANY INTRODUCTION */}
        <section className="company-intro" id="overview">
          <div className="intro-main">
            <div className="breadcrumb">
              <span>COMPANY DOSSIER</span>
              <span>/</span>
              <span>INDIAN PRIVATE LIMITED</span>
            </div>

            <div className="company-title-row">
              <div className="company-symbol">
                <Building2 size={29} />
              </div>

              <div>
                <h1>{company.company}</h1>
                <div className="company-subtitle">
                  <span className="verified-pill">
                    <ShieldCheck size={14} />
                    MCA filing profile
                  </span>
                  <span className="company-type">
                    Private Limited
                  </span>
                </div>
              </div>
            </div>

            <p className="company-description">
              A company intelligence overview built from statutory
              filings, financial statements and corporate events.
              Explore the company's financial journey, key milestones
              and observations requiring attention.
            </p>

            <div className="company-facts">
              <div>
                <span>Company</span>
                <strong>{company.company}</strong>
              </div>

              <div>
                <span>Reported financial years</span>
                <strong>{financials.financial_years_analyzed}</strong>
              </div>

              <div>
                <span>Review flags</span>
                <strong>{quality.total_issues}</strong>
              </div>
            </div>
          </div>

          <aside className="intro-side">
            <div className="profile-status">
              <span className="status-dot" />
              Filing intelligence profile
            </div>

            <div className="profile-stat">
              <span>Highest reported revenue</span>
              <strong>{formatCurrency(peakRevenueRecord?.revenue_lakhs)}</strong>
              <small>{peakRevenueRecord?.financial_year || "—"}</small>
            </div>

            <div className="profile-stat">
              <span>Highest reported profit</span>
              <strong>{formatCurrency(peakProfitRecord?.profit_lakhs)}</strong>
              <small>{peakProfitRecord?.financial_year || "—"}</small>
            </div>
          </aside>
        </section>

        {/* KEY FINANCIAL METRICS */}
        <section className="metrics-section">
          <div className="section-kicker">AT A GLANCE</div>

          <div className="metrics">
            <article className="metric-card">
              <div className="metric-top">
                <span>Total Revenue</span>
                <TrendingUp size={19} />
              </div>
              <strong>
                {formatCurrency(financials.total_revenue_lakhs)}
              </strong>
              <small>Combined reported turnover</small>
            </article>

            <article className="metric-card">
              <div className="metric-top">
                <span>Net Profit / Loss</span>
                <Wallet size={19} />
              </div>
              <strong>
                {formatCurrency(financials.total_profit_lakhs)}
              </strong>
              <small>Combined reported results</small>
            </article>

            <article className="metric-card">
              <div className="metric-top">
                <span>Financial Years</span>
                <CalendarDays size={19} />
              </div>
              <strong>{financials.financial_years_analyzed}</strong>
              <small>Years with available accounts</small>
            </article>

            <article className="metric-card metric-warning">
              <div className="metric-top">
                <span>Review Flags</span>
                <AlertTriangle size={19} />
              </div>
              <strong>{quality.total_issues}</strong>
              <small>Items requiring attention</small>
            </article>
          </div>
        </section>

        {/* BUSINESS STORY */}
                {/* BUSINESS STORY */}
        <section className="section-block" id="business-story">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker">THE COMPANY JOURNEY</div>
              <h2>Business Story</h2>
              <p>
                How the company developed through its reported financial
                performance and important corporate milestones.
              </p>
            </div>
            <BookOpen className="section-heading-icon" size={25} />
          </div>

          
          <div className="business-phases">
            {(story.business_phases || []).map((phase, index) => {
              const highlights = phase.financial_highlights || {};
              const references = phase.filing_references || [];

              const bulletPoints = (phase.narrative || "")
                .split(/(?<=[.!?])\s+/)
                .filter(Boolean);

              return (
                <article className="business-phase-card" key={phase.id || index}>
                  <div className="phase-topline">
                    <span className="phase-number">
                      PHASE {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="phase-period">{phase.period}</span>
                  </div>

                  <h3>{phase.title}</h3>

                  <div className="phase-story-points">
                    {bulletPoints.map((point, pointIndex) => (
                      <div className="phase-story-point" key={pointIndex}>
                        <span className="story-point-dot" />
                        <p>{point}</p>
                      </div>
                    ))}
                  </div>

                  <div className="phase-financials">
                    <div>
                      <span>Reported years</span>
                      <strong>{highlights.reported_years ?? "—"}</strong>
                    </div>

                    <div>
                      <span>Total revenue</span>
                      <strong>
                        {highlights.total_revenue_lakhs !== undefined
                          ? formatCurrency(highlights.total_revenue_lakhs)
                          : "—"}
                      </strong>
                    </div>

                    <div>
                      <span>Net profit / loss</span>
                      <strong>
                        {highlights.total_profit_lakhs !== undefined
                          ? formatCurrency(highlights.total_profit_lakhs)
                          : "—"}
                      </strong>
                    </div>
                  </div>

                  {phase.owner_meaning && (
                    <div className="owner-meaning">
                      <span>BUSINESS TAKEAWAY</span>
                      <p>{phase.owner_meaning}</p>
                    </div>
                  )}

                  {references.length > 0 && (
                    <div className="phase-references">
                      <span>FILING REFERENCES</span>
                      <div className="phase-reference-list">
                        {references.map((reference, refIndex) => (
                          <span className="filing-tag" key={`${reference}-${refIndex}`}>
                            {reference}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}

            {(!story.business_phases || story.business_phases.length === 0) && (
              <p className="empty-state">
                Business phase information is not available.
              </p>
            )}
          </div>

        </section>

        {/* FINANCIAL PERFORMANCE */}
        <section className="section-block" id="financial-performance">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker">FINANCIAL ANALYSIS</div>
              <h2>Financial Performance</h2>
              <p>
                Revenue, profit and financial trends across the
                available reporting years.
              </p>
            </div>
            <BarChart3 className="section-heading-icon" size={25} />
          </div>

          <div className="financial-highlights">
            <article className="highlight-box">
              <span>Highest revenue year</span>
              <strong>{highestRevenueYear || "—"}</strong>
              <small>{formatCurrency(highestRevenue)}</small>
            </article>

            <article className="highlight-box">
              <span>Highest profit year</span>
              <strong>{highestProfitYear || "—"}</strong>
              <small>{formatCurrency(highestProfit)}</small>
            </article>

            <article className="highlight-box">
              <span>Latest reported year</span>
              <strong>{latestRecord?.financial_year || "—"}</strong>
              <small>
                {latestRecord
                  ? formatCurrency(latestRecord.revenue_lakhs)
                  : "No available figure"}
              </small>
            </article>
          </div>

          <div className="charts-grid">
            <article className="chart-panel">
              <div className="chart-heading">
                <div>
                  <h3>Revenue Trend</h3>
                  <p>Reported revenue in ₹ lakh</p>
                </div>
                <span className="chart-unit">₹ LAKH</span>
              </div>

              <ResponsiveContainer width="100%" height={285}>
                <LineChart
                  data={chartData}
                  margin={{ top: 15, right: 15, left: 0, bottom: 10 }}
                >
                  <CartesianGrid
                    stroke="#E7EDE6"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="shortYear"
                    tick={{ fill: "#657367", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#657367", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [
                      `₹${formatNumber(value)} L`,
                      "Revenue",
                    ]}
                    contentStyle={{
                      borderRadius: 9,
                      border: "1px solid #DCE5DA",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue_lakhs"
                    name="Revenue"
                    stroke="#14532D"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#14532D" }}
                    activeDot={{ r: 6 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </article>

            <article className="chart-panel">
              <div className="chart-heading">
                <div>
                  <h3>Profit & Loss</h3>
                  <p>Annual reported net result in ₹ lakh</p>
                </div>
                <span className="chart-unit">₹ LAKH</span>
              </div>

              <ResponsiveContainer width="100%" height={285}>
                <BarChart
                  data={chartData}
                  margin={{ top: 15, right: 15, left: 0, bottom: 10 }}
                >
                  <CartesianGrid
                    stroke="#E7EDE6"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="shortYear"
                    tick={{ fill: "#657367", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#657367", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine y={0} stroke="#879287" />
                  <Tooltip
                    formatter={(value) => [
                      `₹${formatNumber(value)} L`,
                      "Profit / Loss",
                    ]}
                    contentStyle={{
                      borderRadius: 9,
                      border: "1px solid #DCE5DA",
                    }}
                  />
                  <Bar
                    dataKey="profit_lakhs"
                    name="Profit / Loss"
                    fill="#14532D"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </article>

            <article className="chart-panel">
              <div className="chart-heading">
                <div>
                  <h3>Revenue Growth</h3>
                  <p>Year-on-year percentage change as supplied by analysis</p>
                </div>
                <span className="chart-unit">%</span>
              </div>

              <ResponsiveContainer width="100%" height={265}>
                <BarChart
                  data={chartData}
                  margin={{ top: 15, right: 15, left: 0, bottom: 10 }}
                >
                  <CartesianGrid
                    stroke="#E7EDE6"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="shortYear"
                    tick={{ fill: "#657367", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#657367", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine y={0} stroke="#879287" />
                  <Tooltip
                    formatter={(value) => [
                      `${formatNumber(value, 1)}%`,
                      "Growth",
                    ]}
                  />
                  <Bar
                    dataKey="revenue_growth_percentage"
                    name="Revenue Growth"
                    fill="#B45309"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </article>

            <article className="chart-panel">
              <div className="chart-heading">
                <div>
                  <h3>Profit Margin</h3>
                  <p>Net profit as a percentage of revenue</p>
                </div>
                <span className="chart-unit">%</span>
              </div>

              <ResponsiveContainer width="100%" height={265}>
                <LineChart
                  data={chartData}
                  margin={{ top: 15, right: 15, left: 0, bottom: 10 }}
                >
                  <CartesianGrid
                    stroke="#E7EDE6"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="shortYear"
                    tick={{ fill: "#657367", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#657367", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine y={0} stroke="#879287" />
                  <Tooltip
                    formatter={(value) => [
                      `${formatNumber(value, 1)}%`,
                      "Profit Margin",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="profit_margin_percentage"
                    name="Profit Margin"
                    stroke="#14532D"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#14532D" }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </article>
          </div>

          {/* ANNUAL FINANCIAL LEDGER */}
          <article className="ledger-panel">
            <div className="ledger-heading">
              <div>
                <h3>Annual Financial Ledger</h3>
                <p>Figures from the financial analysis API</p>
              </div>
              <FileText size={21} />
            </div>

            <div className="table-scroll">
              <table className="financial-table">
                <thead>
                  <tr>
                    <th>Financial Year</th>
                    <th>Revenue (₹ L)</th>
                    <th>Profit / Loss (₹ L)</th>
                    <th>Growth</th>
                    <th>Profit Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {[...yearlyData].reverse().map((item, index) => (
                    <tr key={`${item.financial_year}-${index}`}>
                      <td className="year-cell">
                        {item.financial_year}
                      </td>
                      <td>{formatNumber(item.revenue_lakhs)}</td>
                      <td
                        className={
                          Number(item.profit_lakhs) < 0
                            ? "negative-value"
                            : "positive-value"
                        }
                      >
                        {formatNumber(item.profit_lakhs)}
                      </td>
                      <td>
                        {formatPercentage(
                          item.revenue_growth_percentage
                        )}
                      </td>
                      <td>
                        {formatPercentage(
                          item.profit_margin_percentage
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>

        {/* BUSINESS INSIGHTS */}
              
        
        {/* BUSINESS INSIGHTS */}
        <section className="section-block" id="business-insights">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker">INTERPRETATION</div>
              <h2>Business Insights</h2>
              <p>
                Key financial achievements and observations that deserve
                further investigation.
              </p>
            </div>
            <TrendingUp className="section-heading-icon" size={25} />
          </div>

          <div className="insights-grid">

            {/* VERIFIED FINANCIAL HIGHLIGHTS */}
            <article className="insight-column verified-column">
              <div className="insight-column-heading">
                <div className="insight-icon verified-icon">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <h3>Financial Highlights</h3>
                  <span>Based on available reported figures</span>
                </div>
              </div>

              <div className="insight-stat-card">
                <div className="insight-stat-top">
                  <span className="insight-category">REVENUE</span>
                  <TrendingUp size={18} />
                </div>
                <h4>Highest reported revenue</h4>
                <strong className="insight-big-number">
                  {formatCurrency(peakRevenueRecord?.revenue_lakhs)}
                </strong>
                <span className="insight-year">
                  Financial year {peakRevenueRecord?.financial_year || "—"}
                </span>
              </div>

              <div className="insight-stat-card">
                <div className="insight-stat-top">
                  <span className="insight-category">PROFITABILITY</span>
                  <Wallet size={18} />
                </div>
                <h4>Highest reported profit</h4>
                <strong className="insight-big-number">
                  {formatCurrency(peakProfitRecord?.profit_lakhs)}
                </strong>
                <span className="insight-year">
                  Financial year {peakProfitRecord?.financial_year || "—"}
                </span>
              </div>

              <div className="insight-stat-card">
                <div className="insight-stat-top">
                  <span className="insight-category">OVERALL PERFORMANCE</span>
                  <BarChart3 size={18} />
                </div>
                <h4>Combined reported revenue</h4>
                <strong className="insight-big-number">
                  {formatCurrency(financials.total_revenue_lakhs)}
                </strong>
                <span className="insight-year">
                  Across {financials.financial_years_analyzed} reported financial years
                </span>
              </div>
            </article>

            {/* INVESTIGATION OBSERVATIONS */}
            <article className="insight-column investigation-column">
              <div className="insight-column-heading">
                <div className="insight-icon warning-icon">
                  <CircleAlert size={20} />
                </div>
                <div>
                  <h3>Requires Investigation</h3>
                  <span>Observations, not confirmed conclusions</span>
                </div>
              </div>

              <div className="investigation-summary">
                <strong>{issues.length}</strong>
                <span>Filing and financial observations identified</span>
              </div>

              {issues.length > 0 ? (
                issues.map((issue) => (
                  <div className="investigation-item" key={getIssueId(issue)}>
                    <div className="investigation-item-top">
                      <span className={`severity ${(issue.severity || "Medium").toLowerCase()}`}>
                        {issue.severity || "Medium"} Priority
                      </span>

                      {issue.year && (
                        <span className="investigation-year">
                          FY {issue.year}
                        </span>
                      )}
                    </div>

                    <h4>{issue.type}</h4>
                    <p>{issue.message}</p>

                    {issue.comparison_financial_year && (
                      <span className="insight-year">
                        Comparison year: {issue.comparison_financial_year}
                      </span>
                    )}

                    {issue.change_percentage !== undefined && (
                      <div className="investigation-change">
                        Observed change: {formatPercentage(issue.change_percentage)}
                      </div>
                    )}

                    {issue.recommendation && (
                      <div className="investigation-action">
                        <strong>Suggested verification</strong>
                        <p>{issue.recommendation}</p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="insight-item">
                  <h4>No observations identified</h4>
                  <p>
                    The current quality analysis has not returned any issues.
                  </p>
                </div>
              )}
            </article>
          </div>
        </section>

        
        {/* DATA QUALITY AND REVIEW CENTRE */}
        <section className="section-block" id="data-quality">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker">FILING RELIABILITY</div>
              <h2>Data Quality & Review Centre</h2>
              <p>
                Detected filing gaps, duplicate records and unusual
                financial patterns.
              </p>
            </div>
            <ShieldCheck className="section-heading-icon" size={25} />
          </div>

          <div className="review-overview">
            <div className="review-overview-title">
              <div>
                <strong>{quality.total_issues} Review Flags</strong>
                <span>Current review status</span>
              </div>
              <AlertTriangle size={22} />
            </div>

            <div className="review-summary">
              <div className="review-stat">
                <span>Total Issues</span>
                <strong>{issues.length}</strong>
              </div>
              <div className="review-stat">
                <span>Pending</span>
                <strong>{reviewCounts.Pending}</strong>
              </div>
              <div className="review-stat">
                <span>Under Review</span>
                <strong>{reviewCounts["Under Review"]}</strong>
              </div>
              <div className="review-stat">
                <span>Resolved</span>
                <strong>{reviewCounts.Resolved}</strong>
              </div>
            </div>
          </div>

          <div className="review-list">
            {issues.map((issue, index) => {
              const issueId = getIssueId(issue);
              const status = reviewStatuses[issueId] || "Pending";
              const severity = (issue.severity || "Medium").toLowerCase();

              return (
                <article className="review-card" key={issueId}>
                  <div className="review-card-top">
                    <div className="review-card-title">
                      <div className="review-badges">
                        <span className={`severity ${severity}`}>
                          {issue.severity || "Medium"} Priority
                        </span>
                        {issue.year && (
                          <span className="filing-year-tag">
                            FY {issue.year}
                          </span>
                        )}
                      </div>

                      <h3>{issue.type}</h3>
                    </div>

                    <span
                      className={`status-label ${getStatusClass(status)}`}
                    >
                      {status}
                    </span>
                  </div>

                  <p className="review-message">{issue.message}</p>

                  {issue.change_percentage !== undefined && (
                    <p className="review-evidence">
                      Observed change:{" "}
                      {formatPercentage(issue.change_percentage)}
                    </p>
                  )}

                  {issue.recommendation && (
                    <div className="recommendation">
                      <strong>Suggested next step</strong>
                      <p>{issue.recommendation}</p>
                    </div>
                  )}

                  <div className="review-action">
                    <label htmlFor={`review-${index}`}>
                      Review status
                    </label>

                    <select
                      id={`review-${index}`}
                      value={status}
                      disabled={savingIssue === issueId}
                      onChange={(event) =>
                        updateReviewStatus(issue, event.target.value)
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    {savingIssue === issueId && (
                      <span className="saving-indicator">
                        Saving...
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* COMPANY TIMELINE */}
        <section className="section-block timeline-section" id="company-timeline">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker">STATUTORY RECORD TRAIL</div>
              <h2>Company Timeline</h2>
              <p>
                Corporate milestones and filing events in chronological
                order.
              </p>
            </div>
            <CalendarDays className="section-heading-icon" size={25} />
          </div>

          <div className="timeline-panel">
            {events.length > 0 ? (
              [...events].reverse().map((event, index) => (
                <article
                  className="timeline-event"
                  key={`${event.filing_id || "timeline"}-${index}`}
                >
                  <div className="timeline-marker">
                    <span />
                  </div>

                  <div className="timeline-content">
                    <div className="timeline-meta">
                      <span>{event.date || "Date unavailable"}</span>
                      {event.filing_id && (
                        <span className="filing-tag">
                          {event.filing_id}
                        </span>
                      )}
                    </div>
                    <h3>{event.event}</h3>
                    <p>{event.details}</p>
                  </div>
                </article>
              ))
            ) : (
              <p className="empty-state">
                No company timeline events are available.
              </p>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="site-footer">
          <div className="footer-brand">
            <Building2 size={18} />
            <strong>FileSure</strong>
          </div>
          <p>
            Filing intelligence simplified. Built from available
            statutory company records.
          </p>
          <span>COMPANY INTELLIGENCE DOSSIER</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
