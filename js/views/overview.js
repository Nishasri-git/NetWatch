/* NetWatch Overview View */
window.NetWatch = window.NetWatch || {};
window.NetWatch.Views = window.NetWatch.Views || {};

window.NetWatch.Views.overview = function () {
  const NW = window.NetWatch;
  const m = NW.getNetworkMetrics();
  const f = NW.state.filters;

  const postureIconClass = m.postureLevel === "critical"
    ? "kpi-icon-critical"
    : m.postureLevel === "warning"
      ? "kpi-icon-amber"
      : "";

  const postureColor = m.postureLevel === "critical"
    ? "text-critical"
    : m.postureLevel === "warning"
      ? "text-medium"
      : "text-teal";

  const recentAlerts = NW.getFilteredAlerts(6);
  const devicesPreview = (NW.state.uiState === "empty" ? [] : NW.state.devices)
    .slice()
    .sort((a, b) => {
      const rank = { quarantined: 4, warning: 3, online: 2, offline: 1 };
      return (rank[b.status] || 0) - (rank[a.status] || 0);
    })
    .slice(0, 5);

  const countOpenForDevice = (devId) =>
    NW.state.alerts.filter((a) => a.deviceId === devId && (a.status === "open" || a.status === "investigating")).length;

  return `
    ${NW.UI.demoBanner()}

    <div class="view-header">
      <div class="view-header-copy">
        <h2 class="view-heading">Security Overview</h2>
        <p class="view-subtitle">Network posture, traffic telemetry, and recent intrusion detections (${NW.esc(NW.state.timeRange)} demo window).</p>
      </div>
      <div class="view-actions">
        ${NW.UI.timeRangeControl()}
        <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-demo-stream" aria-pressed="${!NW.state.demoPaused}">
          ${NW.icon(NW.state.demoPaused ? "play" : "pause")}
          <span>${NW.state.demoPaused ? "Simulate Feed" : "Pause Sim"}</span>
        </button>
      </div>
    </div>

    <section class="kpi-grid" aria-label="Key security metrics">
      ${NW.UI.kpiCard({
        label: "Network Status",
        glossary: "networkStatus",
        icon: m.postureLevel === "nominal" ? "shieldCheck" : "shieldAlert",
        iconClass: postureIconClass,
        accentClass: m.postureLevel,
        valueHtml: `<span class="${postureColor}">${NW.esc(m.posture)}</span>`,
        footerHtml: `<span>${NW.esc(m.postureDesc)}</span>`
      })}
      ${NW.UI.kpiCard({
        label: "Traffic Volume",
        glossary: "baseline",
        icon: "activity",
        iconClass: "kpi-icon-blue",
        valueHtml: `${m.totalGb.toFixed(1)} <span style="font-size:0.95rem;font-weight:500;color:var(--text-muted);">GB</span>`,
        footerHtml: `<span><span class="text-teal">↓ ${m.inGb.toFixed(1)} GB</span> in</span><span><span class="text-blue">↑ ${m.outGb.toFixed(1)} GB</span> out</span>`
      })}
      ${NW.UI.kpiCard({
        label: "Active Devices",
        glossary: "vlan",
        icon: "devices",
        valueHtml: `${m.onlineCount} <span style="font-size:0.95rem;font-weight:500;color:var(--text-muted);">/ ${m.totalDevices}</span>`,
        footerHtml: `<span>${m.warningCount} warning</span><span>${m.quarantinedCount > 0 ? `<span class="text-critical">${m.quarantinedCount} quarantined</span>` : "0 quarantined"}</span>`
      })}
      ${NW.UI.kpiCard({
        label: "Unresolved Alerts",
        glossary: "ids",
        icon: "alertTriangle",
        iconClass: m.criticalOpen > 0 ? "kpi-icon-critical" : "kpi-icon-amber",
        valueHtml: `${m.unresolvedCount}`,
        footerHtml: `<span><span class="text-critical">${m.criticalOpen} critical</span> · <span class="text-high">${m.highOpen} high</span></span><button type="button" class="text-teal" data-action="navigate" data-route="alerts" style="font-size:0.76rem;font-weight:600;">Triage →</button>`
      })}
    </section>

    <section class="overview-grid">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">
              Traffic Activity (Demo Telemetry)
              ${NW.UI.infoTip("baseline")}
            </h3>
            <p class="card-subtitle">Inbound and outbound throughput in Mbps with anomaly baseline</p>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge badge-low" style="font-weight:500;">${NW.state.demoPaused ? "Snapshot" : "Simulated tick"}</span>
            <button type="button" class="btn btn-ghost btn-sm" data-action="navigate" data-route="traffic">Expand ${NW.icon("arrowRight")}</button>
          </div>
        </div>
        <div class="card-body">
          <div id="overview-traffic-chart"></div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">Monitored Devices</h3>
            <p class="card-subtitle">Highest-priority assets by current status</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="navigate" data-route="devices">All ${NW.state.devices.length} ${NW.icon("arrowRight")}</button>
        </div>
        <div class="card-body-flush">
          ${devicesPreview.length === 0
            ? NW.UI.emptyState({ icon: "devices", title: "No devices registered", desc: "Simulated empty state: Device inventory is empty." })
            : `<div class="device-list">
                ${devicesPreview.map((d) => {
                  const openAlerts = countOpenForDevice(d.id);
                  const iconMod = d.status === "warning" ? " device-icon-warning" : d.status === "quarantined" ? " device-icon-quarantined" : "";
                  return `
                    <button type="button" class="device-row" data-open-device="${NW.esc(d.id)}">
                      <span class="device-icon${iconMod}" aria-hidden="true">${NW.icon(NW.deviceIconName(d.type))}</span>
                      <div class="device-main">
                        <div class="device-name truncate">
                          <span>${NW.esc(d.name)}</span>
                          ${openAlerts > 0 ? `<span class="badge badge-high" style="padding:2px 6px;font-size:0.65rem;">${openAlerts} alert${openAlerts > 1 ? "s" : ""}</span>` : ""}
                        </div>
                        <div class="device-meta">
                          <span class="mono">${NW.esc(d.ip)}</span>
                          <span>${NW.esc(d.role)}</span>
                        </div>
                      </div>
                      <div class="device-metrics">
                        ${NW.UI.deviceStatusBadge(d.status)}
                        <span class="mono text-muted" style="font-size:0.71rem;">${(d.inboundMbps + d.outboundMbps).toFixed(0)} Mbps</span>
                      </div>
                    </button>
                  `;
                }).join("")}
              </div>`
          }
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <h3 class="card-title">
            Recent Alerts
            ${NW.UI.infoTip("ids")}
          </h3>
          <p class="card-subtitle">Click any row to inspect detection details, MITRE ATT&CK context, and triage actions</p>
        </div>
        <div class="filter-bar">
          <div class="search-inline">
            <span class="search-inline-icon">${NW.icon("search")}</span>
            <input type="search" class="input" data-filter="alertSearch" value="${NW.esc(f.alertSearch)}" placeholder="Filter IP, host, type…" aria-label="Filter recent alerts">
          </div>
          <select class="select" data-filter="alertSeverity" aria-label="Filter alerts by severity">
            <option value="all"${f.alertSeverity === "all" ? " selected" : ""}>All severities</option>
            <option value="critical"${f.alertSeverity === "critical" ? " selected" : ""}>Critical</option>
            <option value="high"${f.alertSeverity === "high" ? " selected" : ""}>High</option>
            <option value="medium"${f.alertSeverity === "medium" ? " selected" : ""}>Medium</option>
            <option value="low"${f.alertSeverity === "low" ? " selected" : ""}>Low</option>
          </select>
          <select class="select" data-filter="alertStatus" aria-label="Filter alerts by status">
            <option value="all"${f.alertStatus === "all" ? " selected" : ""}>All statuses</option>
            <option value="open"${f.alertStatus === "open" ? " selected" : ""}>Open</option>
            <option value="investigating"${f.alertStatus === "investigating" ? " selected" : ""}>Investigating</option>
            <option value="resolved"${f.alertStatus === "resolved" ? " selected" : ""}>Resolved</option>
            <option value="dismissed"${f.alertStatus === "dismissed" ? " selected" : ""}>Dismissed</option>
          </select>
          <button type="button" class="btn btn-secondary btn-sm" data-action="navigate" data-route="alerts">View all ${NW.icon("arrowRight")}</button>
        </div>
      </div>
      <div class="card-body-flush">
        ${NW.UI.alertsTable(recentAlerts, { selectable: false })}
      </div>
    </section>
  `;
};
