/* NetWatch Security Reports View */
window.NetWatch = window.NetWatch || {};
window.NetWatch.Views = window.NetWatch.Views || {};

window.NetWatch.Views.reports = function () {
  const NW = window.NetWatch;
  const alerts = NW.state.uiState === "empty" ? [] : NW.state.alerts;

  const total = alerts.length;
  const resolved = alerts.filter((a) => a.status === "resolved" || a.status === "dismissed").length;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  // Group by severity
  const sevCounts = {
    critical: alerts.filter((a) => a.severity === "critical").length,
    high: alerts.filter((a) => a.severity === "high").length,
    medium: alerts.filter((a) => a.severity === "medium").length,
    low: alerts.filter((a) => a.severity === "low").length
  };

  // Group by MITRE tactic
  const tacticMap = {};
  alerts.forEach((a) => {
    const k = a.mitreTactic || "Other";
    tacticMap[k] = (tacticMap[k] || 0) + 1;
  });
  const tacticItems = Object.entries(tacticMap)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      label,
      value,
      meta: `${value} alert${value === 1 ? "" : "s"}`,
      color: "var(--accent-blue)"
    }));

  const weeklyCols = [
    { label: "Mon", a: 5, b: 1 },
    { label: "Tue", a: 7, b: 2 },
    { label: "Wed", a: 4, b: 1 },
    { label: "Thu", a: 8, b: 2 },
    { label: "Fri", a: 6, b: 3 },
    { label: "Sat", a: 3, b: 1 },
    { label: "Sun", a: resolved, b: Math.max(0, total - resolved) }
  ];

  return `
    ${NW.UI.demoBanner()}

    <div class="view-header">
      <div class="view-header-copy">
        <h2 class="view-heading">Security Reports</h2>
        <p class="view-subtitle">Aggregated posture metrics and exportable demo summaries.</p>
      </div>
      <div class="view-actions no-print">
        <button type="button" class="btn btn-secondary btn-sm" data-action="export-alerts">
          ${NW.icon("download")} Export Alerts CSV
        </button>
        <button type="button" class="btn btn-secondary btn-sm" data-action="export-report-json">
          ${NW.icon("download")} Export JSON
        </button>
        <button type="button" class="btn btn-primary btn-sm" data-action="print-report">
          ${NW.icon("printer")} Print Summary
        </button>
      </div>
    </div>

    <section class="kpi-grid">
      ${NW.UI.kpiCard({
        label: "Total Detections",
        icon: "shieldAlert",
        valueHtml: `${total}`,
        footerHtml: `<span>Demo incident dataset</span>`
      })}
      ${NW.UI.kpiCard({
        label: "Closure Rate",
        icon: "shieldCheck",
        valueHtml: `${resolutionRate}%`,
        footerHtml: `<span>${resolved} resolved or dismissed</span>`
      })}
      ${NW.UI.kpiCard({
        label: "Est. Mean Time to Triage",
        icon: "activity",
        iconClass: "kpi-icon-blue",
        valueHtml: `14<span style="font-size:0.95rem;font-weight:500;color:var(--text-muted);"> min</span>`,
        footerHtml: `<span>Simulated benchmark metric</span>`
      })}
      ${NW.UI.kpiCard({
        label: "Critical + High Share",
        icon: "alertTriangle",
        iconClass: "kpi-icon-amber",
        valueHtml: `${total > 0 ? Math.round(((sevCounts.critical + sevCounts.high) / total) * 100) : 0}%`,
        footerHtml: `<span>${sevCounts.critical} critical · ${sevCounts.high} high</span>`
      })}
    </section>

    <div class="two-col-grid">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">Weekly Triage Trend (Demo)</h3>
            <p class="card-subtitle">Resolved vs. still active alerts over 7 days</p>
          </div>
        </div>
        <div class="card-body">
          ${NW.Charts.renderColumnChart(weeklyCols, { height: 220 })}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">Severity Breakdown</h3>
            <p class="card-subtitle">Distribution across all sample alerts</p>
          </div>
        </div>
        <div class="card-body">
          ${NW.Charts.renderHorizontalBars([
            { label: "Critical", value: sevCounts.critical, pct: total ? Math.round((sevCounts.critical / total) * 100) : 0, meta: `${sevCounts.critical} (${total ? Math.round((sevCounts.critical / total) * 100) : 0}%)`, color: "var(--sev-critical-solid)" },
            { label: "High", value: sevCounts.high, pct: total ? Math.round((sevCounts.high / total) * 100) : 0, meta: `${sevCounts.high} (${total ? Math.round((sevCounts.high / total) * 100) : 0}%)`, color: "var(--sev-high-solid)" },
            { label: "Medium", value: sevCounts.medium, pct: total ? Math.round((sevCounts.medium / total) * 100) : 0, meta: `${sevCounts.medium} (${total ? Math.round((sevCounts.medium / total) * 100) : 0}%)`, color: "var(--sev-medium-solid)" },
            { label: "Low", value: sevCounts.low, pct: total ? Math.round((sevCounts.low / total) * 100) : 0, meta: `${sevCounts.low} (${total ? Math.round((sevCounts.low / total) * 100) : 0}%)`, color: "var(--sev-low-solid)" }
          ])}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title-group">
          <h3 class="card-title">MITRE ATT&CK Tactics ${NW.UI.infoTip("mitre")}</h3>
          <p class="card-subtitle">Detections grouped by adversary tactic category</p>
        </div>
      </div>
      <div class="card-body">
        ${tacticItems.length > 0
          ? NW.Charts.renderHorizontalBars(tacticItems)
          : NW.UI.emptyState({ icon: "reports", title: "No report data", desc: "Simulated empty state: Restore demo alerts to generate tactic analytics.", action: "recover-state", actionLabel: "Restore demo data" })
        }
      </div>
    </div>
  `;
};
