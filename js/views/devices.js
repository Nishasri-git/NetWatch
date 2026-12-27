/* NetWatch Devices Inventory View */
window.NetWatch = window.NetWatch || {};
window.NetWatch.Views = window.NetWatch.Views || {};

window.NetWatch.Views.devices = function () {
  const NW = window.NetWatch;
  const f = NW.state.filters;
  const srcDevices = NW.state.uiState === "empty" ? [] : NW.state.devices;

  const q = (f.deviceSearch || "").trim().toLowerCase();
  const filtered = srcDevices.filter((d) => {
    if (f.deviceStatus !== "all" && d.status !== f.deviceStatus) return false;
    if (f.deviceType !== "all" && d.type !== f.deviceType) return false;
    if (q) {
      const hay = [d.name, d.role, d.ip, d.vlan, d.os, d.owner].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const count = (status) => srcDevices.filter((d) => d.status === status).length;
  const openAlertsFor = (id) => NW.state.alerts.filter((a) => a.deviceId === id && (a.status === "open" || a.status === "investigating")).length;

  return `
    ${NW.UI.demoBanner()}

    <div class="view-header">
      <div class="view-header-copy">
        <h2 class="view-heading">Monitored Devices</h2>
        <p class="view-subtitle">Simulated network asset inventory across VLAN segments ${NW.UI.infoTip("vlan")}</p>
      </div>
      <div class="view-actions">
        <div class="segmented" role="group" aria-label="Device layout view">
          <button type="button" class="segmented-btn" data-action="device-view" data-view="cards" aria-pressed="${f.deviceView === "cards"}" title="Grid view">${NW.icon("grid")}</button>
          <button type="button" class="segmented-btn" data-action="device-view" data-view="table" aria-pressed="${f.deviceView === "table"}" title="Table view">${NW.icon("list")}</button>
        </div>
      </div>
    </div>

    <div class="summary-strip">
      <div class="summary-chip"><span class="badge-dot" style="color:var(--accent-teal);"></span>Online <strong>${count("online")}</strong></div>
      <div class="summary-chip"><span class="badge-dot" style="color:var(--sev-medium);"></span>Warning <strong class="text-medium">${count("warning")}</strong></div>
      <div class="summary-chip"><span class="badge-dot" style="color:var(--sev-critical);"></span>Quarantined <strong class="text-critical">${count("quarantined")}</strong></div>
      <div class="summary-chip"><span class="badge-dot" style="color:var(--text-muted);"></span>Offline <strong>${count("offline")}</strong></div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="filter-bar" style="width:100%;">
          <div class="search-inline">
            <span class="search-inline-icon">${NW.icon("search")}</span>
            <input type="search" class="input" data-filter="deviceSearch" value="${NW.esc(f.deviceSearch)}" placeholder="Search hostname, IP, VLAN, owner…" aria-label="Search monitored devices">
          </div>
          <select class="select" data-filter="deviceStatus" aria-label="Filter devices by status">
            <option value="all"${f.deviceStatus === "all" ? " selected" : ""}>All statuses</option>
            <option value="online"${f.deviceStatus === "online" ? " selected" : ""}>Online</option>
            <option value="warning"${f.deviceStatus === "warning" ? " selected" : ""}>Warning</option>
            <option value="quarantined"${f.deviceStatus === "quarantined" ? " selected" : ""}>Quarantined</option>
            <option value="offline"${f.deviceStatus === "offline" ? " selected" : ""}>Offline</option>
          </select>
          <select class="select" data-filter="deviceType" aria-label="Filter devices by type">
            <option value="all"${f.deviceType === "all" ? " selected" : ""}>All device types</option>
            <option value="firewall"${f.deviceType === "firewall" ? " selected" : ""}>Firewall</option>
            <option value="switch"${f.deviceType === "switch" ? " selected" : ""}>Switch</option>
            <option value="server"${f.deviceType === "server" ? " selected" : ""}>Server</option>
            <option value="database"${f.deviceType === "database" ? " selected" : ""}>Database</option>
            <option value="workstation"${f.deviceType === "workstation" ? " selected" : ""}>Workstation</option>
            <option value="gateway"${f.deviceType === "gateway" ? " selected" : ""}>IoT / Gateway</option>
          </select>
          <span class="text-muted" style="margin-left:auto;font-size:0.78rem;">${filtered.length} asset${filtered.length === 1 ? "" : "s"}</span>
        </div>
      </div>

      ${filtered.length === 0
        ? NW.UI.emptyState({
            icon: "devices",
            title: "No devices match current filters",
            desc: NW.state.uiState === "empty"
              ? "Simulated empty state: Device inventory is empty."
              : "Adjust your search or status filters to view monitored devices.",
            action: NW.state.uiState === "empty" ? "recover-state" : "clear-device-filters",
            actionLabel: NW.state.uiState === "empty" ? "Restore devices" : "Clear filters"
          })
        : f.deviceView === "cards"
          ? `<div class="card-body">
              <div class="devices-grid">
                ${filtered.map((d) => {
                  const openAlerts = openAlertsFor(d.id);
                  const iconMod = d.status === "warning" ? " device-icon-warning" : d.status === "quarantined" ? " device-icon-quarantined" : "";
                  return `
                    <button type="button" class="device-card" data-open-device="${NW.esc(d.id)}">
                      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;width:100%;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                          <span class="device-icon${iconMod}">${NW.icon(NW.deviceIconName(d.type))}</span>
                          <div style="min-width:0;">
                            <div class="cell-primary truncate" style="font-size:0.9rem;">${NW.esc(d.name)}</div>
                            <div class="cell-sub truncate">${NW.esc(d.role)}</div>
                          </div>
                        </div>
                        ${NW.UI.deviceStatusBadge(d.status)}
                      </div>
                      <div style="display:flex;justify-content:space-between;font-size:0.78rem;width:100%;">
                        <span class="mono text-secondary">${NW.esc(d.ip)}</span>
                        <span class="text-muted">${NW.esc(d.vlan.split("—")[0].trim())}</span>
                      </div>
                      <div class="device-card-stats" style="width:100%;">
                        <div><div class="text-muted" style="font-size:0.68rem;">INBOUND</div><div class="mono text-teal">${d.inboundMbps.toFixed(1)}M</div></div>
                        <div><div class="text-muted" style="font-size:0.68rem;">OUTBOUND</div><div class="mono text-blue">${d.outboundMbps.toFixed(1)}M</div></div>
                        <div><div class="text-muted" style="font-size:0.68rem;">ALERTS</div><div class="mono ${openAlerts > 0 ? "text-high" : "text-secondary"}">${openAlerts} open</div></div>
                      </div>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>`
          : `<div class="card-body-flush">
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Device</th>
                      <th>IP / VLAN</th>
                      <th>Status</th>
                      <th>Throughput</th>
                      <th>Open Alerts</th>
                      <th>Last Seen</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${filtered.map((d) => {
                      const openAlerts = openAlertsFor(d.id);
                      return `
                        <tr class="is-clickable" data-open-device="${NW.esc(d.id)}" tabindex="0" role="button">
                          <td>
                            <div class="cell-stack">
                              <span class="cell-primary">${NW.esc(d.name)}</span>
                              <span class="cell-sub">${NW.esc(d.role)} · ${NW.esc(d.os)}</span>
                            </div>
                          </td>
                          <td>
                            <div class="cell-stack">
                              <span class="mono cell-primary">${NW.esc(d.ip)}</span>
                              <span class="cell-sub">${NW.esc(d.vlan)}</span>
                            </div>
                          </td>
                          <td>${NW.UI.deviceStatusBadge(d.status)}</td>
                          <td class="mono">${(d.inboundMbps + d.outboundMbps).toFixed(1)} Mbps</td>
                          <td>${openAlerts > 0 ? `<span class="badge badge-high">${openAlerts} open</span>` : `<span class="text-muted">0</span>`}</td>
                          <td class="mono text-muted">${NW.esc(NW.formatRelative(d.lastSeen))}</td>
                        </tr>
                      `;
                    }).join("")}
                  </tbody>
                </table>
              </div>
            </div>`
      }
    </div>
  `;
};
