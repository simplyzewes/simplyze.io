"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Period = 30 | 60 | 90;
type Channel =
  | "All channels"
  | "Organic Search"
  | "Paid Search"
  | "Email"
  | "Direct"
  | "Paid Social"
  | "Referral";
type Region = "All regions" | "West" | "Midwest" | "Southeast" | "Northeast";
type Device = "All devices" | "Desktop" | "Mobile";

type Metrics = {
  revenue: number;
  spend: number;
  roas: number;
  orders: number;
  conversion: number;
  cac: number;
  pipeline: number;
  sessions: number;
};

type Insight = {
  id: string;
  tone: "warning" | "risk" | "positive" | "neutral";
  eyebrow: string;
  title: string;
  body: string;
  action: string;
  impact: string;
  confidence: string;
};

const CHANNELS: Channel[] = [
  "All channels",
  "Organic Search",
  "Paid Search",
  "Email",
  "Direct",
  "Paid Social",
  "Referral",
];
const REGIONS: Region[] = [
  "All regions",
  "West",
  "Midwest",
  "Southeast",
  "Northeast",
];
const DEVICES: Device[] = ["All devices", "Desktop", "Mobile"];

const channelModel: Record<
  Channel,
  { sessions: number; spend: number; conversion: number; aov: number; roas: number }
> = {
  "All channels": { sessions: 1, spend: 1, conversion: 1, aov: 1, roas: 1 },
  "Organic Search": {
    sessions: 0.34,
    spend: 0.14,
    conversion: 1.26,
    aov: 1.08,
    roas: 2.9,
  },
  "Paid Search": {
    sessions: 0.21,
    spend: 0.425,
    conversion: 0.92,
    aov: 1.02,
    roas: 0.72,
  },
  Email: {
    sessions: 0.12,
    spend: 0.09,
    conversion: 1.31,
    aov: 1.14,
    roas: 2.1,
  },
  Direct: {
    sessions: 0.14,
    spend: 0.07,
    conversion: 1.1,
    aov: 1.05,
    roas: 2.3,
  },
  "Paid Social": {
    sessions: 0.13,
    spend: 0.21,
    conversion: 0.68,
    aov: 0.91,
    roas: 0.64,
  },
  Referral: {
    sessions: 0.06,
    spend: 0.055,
    conversion: 1.18,
    aov: 1.03,
    roas: 1.7,
  },
};

const regionModel: Record<
  Region,
  { share: number; spend: number; conversion: number; aov: number; retention: number }
> = {
  "All regions": { share: 1, spend: 1, conversion: 1, aov: 1, retention: 0.574 },
  West: { share: 0.29, spend: 0.27, conversion: 1.05, aov: 1.08, retention: 0.58 },
  Midwest: { share: 0.22, spend: 0.19, conversion: 1.08, aov: 0.97, retention: 0.61 },
  Southeast: {
    share: 0.25,
    spend: 0.31,
    conversion: 0.88,
    aov: 0.94,
    retention: 0.51,
  },
  Northeast: {
    share: 0.24,
    spend: 0.23,
    conversion: 1.11,
    aov: 1.05,
    retention: 0.62,
  },
};

const deviceModel: Record<
  Device,
  { share: number; spend: number; conversion: number; aov: number }
> = {
  "All devices": { share: 1, spend: 1, conversion: 1, aov: 1 },
  Desktop: { share: 0.46, spend: 0.48, conversion: 1.34, aov: 1.09 },
  Mobile: { share: 0.54, spend: 0.52, conversion: 0.73, aov: 0.92 },
};

const base = {
  sessions: 1_481_648,
  conversion: 0.01881,
  aov: 124.9,
  spend: 1_190_000,
};

function calculateMetrics(
  period: Period,
  channel: Channel,
  region: Region,
  device: Device,
): Metrics {
  const time = period / 90;
  const c = channelModel[channel];
  const r = regionModel[region];
  const d = deviceModel[device];
  const sessions = base.sessions * time * c.sessions * r.share * d.share;
  const conversion = base.conversion * c.conversion * r.conversion * d.conversion;
  const orders = sessions * conversion;
  const revenue = orders * base.aov * c.aov * r.aov * d.aov;
  const spend = base.spend * time * c.spend * r.spend * d.spend;
  const newCustomers = orders * 0.76;

  return {
    revenue,
    spend,
    roas: revenue / Math.max(spend, 1),
    orders,
    conversion,
    cac: spend / Math.max(newCustomers, 1),
    pipeline: revenue * 5.99,
    sessions,
  };
}

function formatMoney(value: number, compact = true) {
  if (compact && value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (compact && value >= 1_000) return `$${Math.round(value / 1_000)}K`;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

function generateTrend(metrics: Metrics, period: Period) {
  const points = 24;
  const dailyRevenue = metrics.revenue / period;
  const dailySpend = metrics.spend / period;
  return Array.from({ length: points }, (_, index) => {
    const trend = 0.84 + index * 0.013;
    const season = 0.82 + 0.22 * Math.sin(index * 1.72) + 0.07 * Math.cos(index * 0.7);
    const campaign = index === 11 ? 1.42 : index === 17 ? 1.17 : 1;
    return {
      revenue: dailyRevenue * trend * season * campaign,
      spend: dailySpend * (0.9 + 0.12 * Math.sin(index * 1.72 + 0.3)) * campaign,
    };
  });
}

function buildInsights(
  metrics: Metrics,
  channel: Channel,
  region: Region,
  device: Device,
  period: Period,
): Insight[] {
  const insights: Insight[] = [];

  if (channel === "All channels" || channel === "Paid Search") {
    insights.push({
      id: "spend",
      tone: "warning",
      eyebrow: "Spend efficiency",
      title:
        channel === "Paid Search"
          ? "Paid Search is buying volume, not enough qualified demand"
          : "Paid Search takes 42.5% of spend, returns 17.1% of pipeline",
      body:
        "The channel fills the top of the funnel, but its qualified-pipeline yield trails Organic Search and Email.",
      action: "Test a 10–15% reallocation before increasing total budget.",
      impact: "$74K–$118K opportunity",
      confidence: "High confidence",
    });
  }

  if (device === "All devices" || device === "Mobile") {
    insights.push({
      id: "mobile",
      tone: "risk",
      eyebrow: "Conversion",
      title:
        device === "Mobile"
          ? "Mobile checkout is the largest leak in this view"
          : "Mobile checkout completes at 4.7%, versus 11.5% on Desktop",
      body:
        "Mobile carries the most traffic, but the drop concentrates between checkout start and purchase.",
      action: "Prioritize checkout speed, form length, and wallet-payment tests.",
      impact: `${formatMoney(metrics.revenue * 0.041)} modeled upside`,
      confidence: "Medium-high confidence",
    });
  }

  if (region === "All regions" || region === "Southeast") {
    insights.push({
      id: "region",
      tone: "warning",
      eyebrow: "Retention risk",
      title:
        region === "Southeast"
          ? "Southeast acquisition is masking a retention problem"
          : "Southeast has the highest CAC and the lowest 90-day retention",
      body:
        "Acquisition costs more in the region and customers leave sooner, reducing the value of otherwise healthy demand.",
      action: "Pair regional acquisition limits with a retention offer test.",
      impact: "$51K at risk",
      confidence: "High confidence",
    });
  }

  if (channel !== "Paid Search") {
    insights.push({
      id: "mix",
      tone: "positive",
      eyebrow: "Channel mix",
      title:
        channel === "All channels"
          ? "Organic Search converts 2.3× better than Paid Social"
          : `${channel} is producing a ${metrics.roas.toFixed(1)}× return in this scope`,
      body:
        channel === "All channels"
          ? "Organic traffic is carrying more purchase intent while Paid Social is functioning primarily as a reach channel."
          : "The selected channel is outperforming the blended efficiency benchmark for this period.",
      action:
        channel === "All channels"
          ? "Fund Organic Search as a revenue channel and hold Paid Social to a reach goal."
          : "Protect the winning segment and test the pattern in one adjacent audience.",
      impact: `${(metrics.roas * 0.86).toFixed(1)}× marginal ROAS`,
      confidence: "Medium confidence",
    });
  }

  insights.push({
    id: "forecast",
    tone: "neutral",
    eyebrow: "Forecast",
    title: `The next 30 days are tracking ${period === 30 ? "6.8" : "8.4"}% above the current run rate`,
    body:
      "The outlook includes weekly seasonality and the latest conversion trend. Confidence narrows when filters have more observations.",
    action: "Use Scenario Lab to pressure-test the plan before committing spend.",
    impact: `${formatMoney(metrics.revenue * (30 / period) * 1.084)} expected`,
    confidence: period === 90 ? "82% confidence" : "71% confidence",
  });

  return insights.slice(0, 3);
}

function BrandMark() {
  return (
    <div className="brand" aria-label="Simplyze">
      <span>simplyze</span>
    </div>
  );
}

function TrendChart({
  data,
  scenarioLift,
}: {
  data: Array<{ revenue: number; spend: number }>;
  scenarioLift: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const draw = () => {
      const width = container.clientWidth;
      const height = 278;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(ratio, ratio);
      ctx.clearRect(0, 0, width, height);

      const pad = { top: 22, right: 22, bottom: 28, left: 18 };
      const chartW = width - pad.left - pad.right;
      const chartH = height - pad.top - pad.bottom;

      ctx.strokeStyle = "rgba(255,255,255,.065)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i += 1) {
        const y = pad.top + (chartH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(width - pad.right, y);
        ctx.stroke();
      }

      const revenue = data.map((point) => point.revenue);
      const spend = data.map((point) => point.spend);
      const maxRevenue = Math.max(...revenue) * 1.12;
      const maxSpend = Math.max(...spend) * 1.16;

      const plotLine = (
        values: number[],
        max: number,
        color: string,
        dashed = false,
        fill = false,
      ) => {
        ctx.beginPath();
        values.forEach((value, index) => {
          const x = pad.left + (index / (values.length - 1)) * chartW;
          const y = pad.top + chartH - (value / max) * chartH;
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        if (fill) {
          const gradient = ctx.createLinearGradient(0, pad.top, 0, height);
          gradient.addColorStop(0, "rgba(255,174,47,.22)");
          gradient.addColorStop(1, "rgba(255,174,47,0)");
          ctx.lineTo(width - pad.right, pad.top + chartH);
          ctx.lineTo(pad.left, pad.top + chartH);
          ctx.closePath();
          ctx.fillStyle = gradient;
          ctx.fill();
          plotLine(values, max, color, dashed, false);
          return;
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = dashed ? 2 : 2.5;
        ctx.setLineDash(dashed ? [7, 7] : []);
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.setLineDash([]);
      };

      plotLine(revenue, maxRevenue, "#ffad2f", false, true);
      plotLine(spend, maxSpend, "#29bfd3");
      if (scenarioLift > 0) {
        plotLine(
          revenue.map((value, index) => value * (1 + (scenarioLift / 100) * (0.35 + index / 34))),
          maxRevenue,
          "#bd7bf2",
          true,
        );
      }

      ctx.fillStyle = "rgba(206,197,220,.55)";
      ctx.font = "11px system-ui";
      ctx.fillText("Start", pad.left, height - 5);
      ctx.textAlign = "right";
      ctx.fillText("Current", width - pad.right, height - 5);
      ctx.textAlign = "left";
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(container);
    return () => observer.disconnect();
  }, [data, scenarioLift]);

  return (
    <div className="trend-chart" ref={containerRef}>
      <canvas ref={canvasRef} aria-label="Revenue and spend trend chart" role="img" />
    </div>
  );
}

function MetricCard({
  label,
  value,
  delta,
  inverse = false,
}: {
  label: string;
  value: string;
  delta: number;
  inverse?: boolean;
}) {
  const positive = inverse ? delta < 0 : delta >= 0;
  return (
    <article className="metric-card">
      <span className="metric-label">{label}</span>
      <strong>{value}</strong>
      <span className={positive ? "metric-delta positive" : "metric-delta negative"}>
        {delta >= 0 ? "↑" : "↓"} {Math.abs(delta).toFixed(1)}% vs previous period
      </span>
    </article>
  );
}

function InsightCard({ insight, compact = false }: { insight: Insight; compact?: boolean }) {
  return (
    <article className={`insight-card ${insight.tone} ${compact ? "compact" : ""}`}>
      <div className="insight-topline">
        <span className="insight-eyebrow">
          <i aria-hidden="true" />
          {insight.eyebrow}
        </span>
        <span className="confidence">{insight.confidence}</span>
      </div>
      <h3>{insight.title}</h3>
      {!compact && <p>{insight.body}</p>}
      <div className="insight-action">
        <span aria-hidden="true">›</span>
        <p>{insight.action}</p>
      </div>
      <footer>
        <span>{insight.impact}</span>
        <button type="button" aria-label={`Open evidence for ${insight.title}`}>
          View evidence
        </button>
      </footer>
    </article>
  );
}

function SelectFilter<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: T[];
  onChange: (value: T) => void;
}) {
  return (
    <label className="select-filter">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option value={option} key={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function SliderField({
  label,
  detail,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  detail: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="slider-field">
      <span className="slider-heading">
        <span>
          <strong>{label}</strong>
          <small>{detail}</small>
        </span>
        <span className="slider-value">
          {value > 0 ? "+" : ""}
          {value}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <span className="slider-scale">
        <span>{min}{suffix}</span>
        <span>{max}{suffix}</span>
      </span>
    </label>
  );
}

const channelPerformance = [
  { name: "Organic Search", revenue: 1.33, roas: 7.6, color: "#29bfd3" },
  { name: "Paid Search", revenue: 0.61, roas: 1.3, color: "#ffad2f" },
  { name: "Email", revenue: 0.49, roas: 4.8, color: "#65d9b2" },
  { name: "Direct", revenue: 0.45, roas: 5.1, color: "#bd7bf2" },
  { name: "Paid Social", revenue: 0.35, roas: 1.5, color: "#8e55b8" },
  { name: "Referral", revenue: 0.25, roas: 3.7, color: "#f5b667" },
];

export function Dashboard() {
  const [period, setPeriod] = useState<Period>(90);
  const [channel, setChannel] = useState<Channel>("All channels");
  const [region, setRegion] = useState<Region>("All regions");
  const [device, setDevice] = useState<Device>("All devices");
  const [budgetShift, setBudgetShift] = useState(12);
  const [mobileLift, setMobileLift] = useState(2);
  const [retentionLift, setRetentionLift] = useState(4);
  const [copied, setCopied] = useState(false);

  const metrics = useMemo(
    () => calculateMetrics(period, channel, region, device),
    [period, channel, region, device],
  );
  const trend = useMemo(() => generateTrend(metrics, period), [metrics, period]);
  const insights = useMemo(
    () => buildInsights(metrics, channel, region, device, period),
    [metrics, channel, region, device, period],
  );

  const scenario = useMemo(() => {
    const mixGain = metrics.spend * (budgetShift / 100) * 1.48;
    const mobileGain = metrics.sessions * 0.54 * (mobileLift / 100) * 124.9;
    const retentionGain = metrics.revenue * 0.18 * (retentionLift / 100);
    const revenue = metrics.revenue + mixGain + mobileGain + retentionGain;
    const spend = metrics.spend;
    const newOrders = (revenue - metrics.revenue) / 124.9;
    return {
      revenue,
      spend,
      lift: ((revenue / metrics.revenue) - 1) * 100,
      orders: metrics.orders + newOrders,
      roas: revenue / Math.max(spend, 1),
      cac: spend / Math.max((metrics.orders + newOrders) * 0.76, 1),
      annualized: (revenue - metrics.revenue) * (365 / period),
    };
  }, [metrics, budgetShift, mobileLift, retentionLift, period]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("period", String(period));
    if (channel !== "All channels") params.set("channel", channel);
    if (region !== "All regions") params.set("region", region);
    if (device !== "All devices") params.set("device", device);
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }, [period, channel, region, device]);

  const resetFilters = () => {
    setPeriod(90);
    setChannel("All channels");
    setRegion("All regions");
    setDevice("All devices");
  };

  const resetScenario = () => {
    setBudgetShift(12);
    setMobileLift(2);
    setRetentionLift(4);
  };

  const copyScenario = async () => {
    const summary = `Simplyze scenario: shift ${budgetShift}% of Paid Search budget, improve mobile checkout by ${mobileLift} points, and improve retention by ${retentionLift} points. Modeled annual upside: ${formatMoney(scenario.annualized)}.`;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const activeScope = [
    `${period} days`,
    channel === "All channels" ? null : channel,
    region === "All regions" ? null : region,
    device === "All devices" ? null : device,
  ].filter(Boolean);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <BrandMark />
        <div className="workspace-switcher">
          <span className="workspace-avatar">AO</span>
          <span>
            <strong>Atlas Outdoor</strong>
            <small>Sample workspace</small>
          </span>
          <span aria-hidden="true">⌄</span>
        </div>
        <nav aria-label="Dashboard navigation">
          <a className="active" href="#overview">
            <span aria-hidden="true">◫</span> Decision center
          </a>
          <a href="#insights">
            <span aria-hidden="true">✦</span> Insights <b>3</b>
          </a>
          <a href="#performance">
            <span aria-hidden="true">↗</span> Performance
          </a>
          <a href="#scenario-lab">
            <span aria-hidden="true">⌁</span> Scenario Lab
          </a>
          <a href="#data-status">
            <span aria-hidden="true">◎</span> Data sources
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="data-health">
            <span className="status-dot" />
            <span>
              <strong>Sample data ready</strong>
              <small>Generated in this browser</small>
            </span>
          </div>
          <a href="https://www.simplyze.com" className="back-link">
            Visit simplyze.com <span aria-hidden="true">↗</span>
          </a>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <p className="eyebrow">Wednesday, July 22</p>
            <h1>Decision center</h1>
          </div>
          <div className="top-actions">
            <span className="demo-pill">
              <i /> Public demo · synthetic data
            </span>
            <button type="button" className="icon-button" aria-label="Notifications">
              ◌
            </button>
            <div className="user-avatar">WM</div>
          </div>
        </header>

        <section className="filter-bar" aria-label="Dashboard filters">
          <div className="filter-group">
            <SelectFilter label="Channel" value={channel} options={CHANNELS} onChange={setChannel} />
            <SelectFilter label="Region" value={region} options={REGIONS} onChange={setRegion} />
            <SelectFilter label="Device" value={device} options={DEVICES} onChange={setDevice} />
          </div>
          <div className="period-control" aria-label="Date range">
            {([30, 60, 90] as Period[]).map((value) => (
              <button
                type="button"
                key={value}
                className={period === value ? "active" : ""}
                onClick={() => setPeriod(value)}
                aria-pressed={period === value}
              >
                {value}d
              </button>
            ))}
            <button type="button" className="reset-button" onClick={resetFilters}>
              Reset
            </button>
          </div>
        </section>

        <section className="scope-strip" aria-live="polite">
          <span className="status-dot" />
          <span>
            Every metric and insight is recalculated for <strong>{activeScope.join(" · ")}</strong>
          </span>
          <span className="scope-freshness">Updated now</span>
        </section>

        <section id="overview" className="decision-hero">
          <div className="decision-copy">
            <span className="section-tag">Today&apos;s brief</span>
            <h2>
              Three things need your attention.
              <span>One is worth acting on today.</span>
            </h2>
            <p>
              Revenue is growing, but paid acquisition and mobile checkout are
              suppressing the return. The scenario below shows the likely upside.
            </p>
          </div>
          <div className="decision-score">
            <span className="score-ring">
              <strong>78</strong>
              <small>/100</small>
            </span>
            <span>
              <strong>Business health</strong>
              <small>Healthy, with 2 material risks</small>
            </span>
          </div>
        </section>

        <section className="metrics-grid" aria-label="Key metrics">
          <MetricCard label="Revenue" value={formatMoney(metrics.revenue)} delta={8.4} />
          <MetricCard label="Marketing spend" value={formatMoney(metrics.spend)} delta={12.7} inverse />
          <MetricCard label="ROAS" value={`${metrics.roas.toFixed(2)}×`} delta={-3.1} />
          <MetricCard label="Orders" value={formatNumber(metrics.orders)} delta={7.9} />
          <MetricCard
            label="Conversion rate"
            value={`${(metrics.conversion * 100).toFixed(2)}%`}
            delta={-1.8}
          />
          <MetricCard label="CAC" value={formatMoney(metrics.cac, false)} delta={6.2} inverse />
          <MetricCard label="Qualified pipeline" value={formatMoney(metrics.pipeline)} delta={14.6} />
          <MetricCard label="Sessions" value={formatNumber(metrics.sessions)} delta={9.1} />
        </section>

        <section id="insights" className="overview-grid">
          <article className="panel trend-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-kicker">Business pulse</span>
                <h2>Revenue and spend over time</h2>
              </div>
              <div className="legend" aria-label="Chart legend">
                <span><i className="revenue" />Revenue</span>
                <span><i className="spend" />Spend</span>
                {scenario.lift > 0 && <span><i className="scenario" />Scenario</span>}
              </div>
            </div>
            <TrendChart data={trend} scenarioLift={scenario.lift} />
            <div className="chart-note">
              <span>↗ Revenue is growing 8.4% faster than the previous period.</span>
              <span>Scenario overlay uses the inputs in Scenario Lab.</span>
            </div>
          </article>

          <section className="insight-rail" aria-labelledby="priority-insights-title">
            <div className="rail-heading">
              <span className="panel-kicker">Priority insights</span>
              <h2 id="priority-insights-title">Why the numbers moved</h2>
            </div>
            {insights.map((insight) => (
              <InsightCard key={insight.id} insight={insight} compact />
            ))}
          </section>
        </section>

        <section id="performance" className="performance-grid">
          <article className="panel channel-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-kicker">Efficiency</span>
                <h2>Revenue by channel</h2>
              </div>
              <span className="benchmark-label">ROAS benchmark 2.9×</span>
            </div>
            <div className="channel-bars">
              {channelPerformance.map((item) => {
                const selected = channel === "All channels" || channel === item.name;
                return (
                  <div className={`channel-row ${selected ? "" : "muted"}`} key={item.name}>
                    <span className="channel-name">{item.name}</span>
                    <span className="bar-track">
                      <i
                        style={{
                          width: `${(item.revenue / 1.33) * 100}%`,
                          background: item.color,
                        }}
                      />
                    </span>
                    <strong>{formatMoney(item.revenue * 1_000_000)}</strong>
                    <span className={item.roas >= 2.9 ? "roas good" : "roas weak"}>
                      {item.roas.toFixed(1)}×
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          <article className="panel funnel-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-kicker">Conversion</span>
                <h2>Where buyers fall away</h2>
              </div>
              <span className="benchmark-label">Sessions to purchase</span>
            </div>
            <div className="funnel-list">
              {[
                { label: "Sessions", value: metrics.sessions, width: 100, color: "#29bfd3" },
                { label: "Product views", value: metrics.sessions * 0.47, width: 78, color: "#48a9d2" },
                { label: "Add to cart", value: metrics.sessions * 0.061, width: 54, color: "#7f79ce" },
                { label: "Checkout", value: metrics.sessions * 0.032, width: 42, color: "#aa67c2" },
                { label: "Purchase", value: metrics.orders, width: 31, color: "#ffad2f" },
              ].map((step, index, values) => (
                <div className="funnel-step" key={step.label}>
                  <span className="funnel-label">{step.label}</span>
                  <span className="funnel-bar">
                    <i style={{ width: `${step.width}%`, background: step.color }} />
                  </span>
                  <strong>{formatNumber(step.value)}</strong>
                  <small>
                    {index === 0
                      ? "100%"
                      : `${((step.value / values[index - 1].value) * 100).toFixed(1)}% step conversion`}
                  </small>
                </div>
              ))}
            </div>
            <div className="funnel-callout">
              <span>!</span>
              <p>
                <strong>Checkout is the constraint.</strong> Mobile accounts for 63% of
                checkout abandonment in this model.
              </p>
            </div>
          </article>
        </section>

        <section id="scenario-lab" className="scenario-section">
          <div className="scenario-intro">
            <span className="section-tag">Scenario Lab</span>
            <h2>What if you changed the plan?</h2>
            <p>
              Adjust three operating levers. Simplyze recomputes the outcome against
              the same filtered business model—instantly, with no external data calls.
            </p>
          </div>
          <div className="scenario-workspace">
            <div className="scenario-controls">
              <div className="scenario-controls-heading">
                <div>
                  <span className="panel-kicker">Your assumptions</span>
                  <h3>Build a scenario</h3>
                </div>
                <button type="button" onClick={resetScenario}>Reset</button>
              </div>
              <SliderField
                label="Reallocate Paid Search budget"
                detail="Move budget to Organic Search and Email"
                value={budgetShift}
                min={0}
                max={30}
                step={1}
                suffix="%"
                onChange={setBudgetShift}
              />
              <SliderField
                label="Improve mobile checkout"
                detail="Percentage-point lift in completion rate"
                value={mobileLift}
                min={0}
                max={6}
                step={0.5}
                suffix=" pts"
                onChange={setMobileLift}
              />
              <SliderField
                label="Improve 90-day retention"
                detail="Percentage-point lift across active customers"
                value={retentionLift}
                min={0}
                max={10}
                step={1}
                suffix=" pts"
                onChange={setRetentionLift}
              />
            </div>

            <div className="scenario-output" aria-live="polite">
              <div className="scenario-output-heading">
                <div>
                  <span className="panel-kicker">Modeled outcome</span>
                  <h3>
                    This plan could add <span>{formatMoney(scenario.annualized)}</span> annually
                  </h3>
                </div>
                <span className="confidence-badge">78% confidence</span>
              </div>
              <div className="scenario-kpis">
                <div>
                  <span>Revenue</span>
                  <strong>{formatMoney(scenario.revenue)}</strong>
                  <small>+{scenario.lift.toFixed(1)}%</small>
                </div>
                <div>
                  <span>ROAS</span>
                  <strong>{scenario.roas.toFixed(2)}×</strong>
                  <small>+{(scenario.roas - metrics.roas).toFixed(2)}×</small>
                </div>
                <div>
                  <span>Orders</span>
                  <strong>{formatNumber(scenario.orders)}</strong>
                  <small>+{formatNumber(scenario.orders - metrics.orders)}</small>
                </div>
                <div>
                  <span>CAC</span>
                  <strong>{formatMoney(scenario.cac, false)}</strong>
                  <small>{((scenario.cac / metrics.cac - 1) * 100).toFixed(1)}%</small>
                </div>
              </div>
              <div className="scenario-explanation">
                <span className="scenario-orbit" aria-hidden="true"><i /><i /><i /></span>
                <div>
                  <strong>Simplyze interpretation</strong>
                  <p>
                    The budget shift creates the largest near-term lift. Mobile checkout
                    adds volume, while retention compounds the value over the next two quarters.
                  </p>
                </div>
              </div>
              <div className="scenario-actions">
                <button type="button" className="primary-button" onClick={copyScenario}>
                  {copied ? "Scenario copied" : "Copy scenario summary"}
                </button>
                <span>Model only · not a causal guarantee</span>
              </div>
            </div>
          </div>
        </section>

        <section className="full-insights">
          <div className="section-heading">
            <div>
              <span className="section-tag">The insight layer</span>
              <h2>Every conclusion carries its evidence.</h2>
            </div>
            <p>
              Insights are ranked by estimated impact, scoped to the active filters,
              and written as a decision—not another chart caption.
            </p>
          </div>
          <div className="full-insights-grid">
            {insights.map((insight) => (
              <InsightCard key={`full-${insight.id}`} insight={insight} />
            ))}
          </div>
        </section>

        <section id="data-status" className="data-footer">
          <div>
            <span className="status-dot" />
            <span>
              <strong>Six sample systems modeled</strong>
              <small>GA4 · Google Ads · Meta Ads · Salesforce · Shopify · Finance</small>
            </span>
          </div>
          <p>
            All figures are generated locally from a deterministic sample model.
            No customer information is collected or transmitted.
          </p>
          <a href="mailto:hello@simplyze.com">Build this with your data <span>↗</span></a>
        </section>
      </main>
    </div>
  );
}
