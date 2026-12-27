/* NetWatch Reusable UI Components */
window.NetWatch = window.NetWatch || {};

(function (NW) {
  function cap(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
  }

  NW.UI = {
    severityBadge(sev) {
      const s = (sev || "low").toLowerCase();
      return `<span class="badge badge-${NW.esc(s)}"><span class="badge-dot" aria-hidden="true"></span>${NW.esc(cap(s))}</span>`;
    },

    statusBadge(status) {
      const s = (status || "open").toLowerCase();
      return `<span class="badge badge-${NW.esc(s)}">${NW.esc(cap(s))}</span>`;
    },

    deviceStatusBadge(status) {
      const s = (status || "offline").toLowerCase();
      return `<span class="badge badge-${NW.esc(s)}"><span class="badge-dot" aria-hidden="true"></span>${NW.esc(cap(s))}</span>`;
    },

    infoTip(glossaryKey, ariaLabel) {
      const entry = NW.GLOSSARY[glossaryKey];
      if (!entry) return "";
      const label = ariaLabel || ("Info about " + entry.term);
      return `<button type="button" class="info-tip" data-glossary="${NW.esc(glossaryKey)}" aria-label="${NW.esc(label)}">${NW.icon("info")}</button>`;
    },

    kpiCard(opts) {
      const statusClass = opts.accentClass ? ` kpi-card-status-${opts.accentClass}` : "";
      const iconClass = opts.iconClass ? ` ${opts.iconClass}` : "";
      return `
        <article class="kpi-card${statusClass}">
          <div class="kpi-top">
            <span class="kpi-label">
              ${NW.esc(opts.label)}
              ${opts.glossary ? NW.UI.infoTip(opts.glossary) : ""}
            </span>
            <span class="kpi-icon${iconClass}" aria-hidden="true">${NW.icon(opts.icon)}</span>
          </div>
          <div class="kpi-value">${opts.valueHtml}</div>
          <div class="kpi-footer">${opts.footerHtml}</div>
        </article>
      `;
    },

    demoBanner() {
      if (!NW.state.settings.showDemoBanner) return "";
      return `
        <div class="demo-banner no-print" role="note">
          <div class="demo-banner-copy">
            ${NW.icon("info")}
            <span><strong>Demo Mode:</strong> Displaying simulated network telemetry and sample alerts. No real network or live sensor is connected.</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="open-demo-modal">About demo data</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="dismiss-demo-banner" aria-label="Hide demo banner">Hide</button>
          </div>
        </div>
      `;
    },

    timeRangeControl() {
      const ranges = ["15m", "1h", "6h", "24h", "7d"];
      return `
        <div class="segmented" role="group" aria-label="Traffic time range">
          ${ranges.map((r) => `
            <button type="button" class="segmented-btn" data-action="set-range" data-range="${r}" aria-pressed="${NW.state.timeRange === r}">${r}</button>
          `).join("")}
        </div>
      `;
    },

    loadingCard(heightPx) {
      const h = heightPx || 160;
      return `
        <div class="card">
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <div class="skeleton" style="height:16px;width:36%;"></div>
            <div class="skeleton" style="height:${h}px;width:100%;"></div>
            <div style="display:flex;gap:12px;">
              <div class="skeleton" style="height:12px;width:24%;"></div>
              <div class="skeleton" style="height:12px;width:18%;"></div>
            </div>
          </div>
        </div>
      `;
    },

    loadingView() {
      return `
        <div class="kpi-grid" aria-busy="true" aria-label="Loading dashboard metrics">
          ${[1, 2, 3, 4].map(() => `
            <div class="kpi-card">
              <div class="skeleton" style="height:12px;width:48%;"></div>
              <div class="skeleton" style="height:28px;width:62%;"></div>
              <div class="skeleton" style="height:12px;width:78%;"></div>
            </div>
          `).join("")}
        </div>
        <div class="overview-grid">
          ${NW.UI.loadingCard(240)}
          ${NW.UI.loadingCard(240)}
        </div>
        ${NW.UI.loadingCard(180)}
      `;
    },

    emptyState(opts) {
      return `
        <div class="state-panel" role="status">
          <div class="state-icon">${NW.icon(opts.icon || "filterOff")}</div>
          <h3 class="state-title">${NW.esc(opts.title || "No matching records")}</h3>
          <p class="state-desc">${NW.esc(opts.desc || "Try adjusting your filters or search query to see more results.")}</p>
          ${opts.actionLabel ? `<button type="button" class="btn btn-secondary btn-sm" data-action="${NW.esc(opts.action)}">${NW.esc(opts.actionLabel)}</button>` : ""}
        </div>
      `;
    },

    errorState(opts) {
      return `
        <div class="card">
          <div class="state-panel" role="alert">
            <div class="state-icon state-icon-error">${NW.icon("alertTriangle")}</div>
            <h3 class="state-title">${NW.esc(opts.title || "Telemetry feed unavailable")}</h3>
            <p class="state-desc">${NW.esc(opts.desc || "Simulated error state: Unable to retrieve demo telemetry snapshot. Click retry to restore the dashboard view.")}</p>
            <div style="display:flex;gap:8px;margin-top:4px;">
              <button type="button" class="btn btn-primary btn-sm" data-action="recover-state">${NW.icon("refresh")} Retry</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="navigate" data-route="settings">Check Settings</button>
            </div>
          </div>
        </div>
      `;
    },

    alertsTable(alerts, opts) {
      const selectable = Boolean(opts && opts.selectable);
      const selectedIds = NW.state.filters.selectedAlertIds || [];
      const allSelected = selectable && alerts.length > 0 && alerts.every((a) => selectedIds.includes(a.id));
      const f = NW.state.filters;

      const sortHeader = (col, label) => {
        const active = f.alertSortBy === col;
        const arrow = active ? (f.alertSortDir === "asc" ? "↑" : "↓") : "";
        return `<button type="button" class="sort-btn${active ? " is-active" : ""}" data-action="sort-alerts" data-sort="${col}">${label} ${arrow || NW.icon("sort")}</button>`;
      };

      if (alerts.length === 0) {
        return NW.UI.emptyState({
          icon: "shieldCheck",
          title: "No alerts match current view",
          desc: NW.state.uiState === "empty"
            ? "Simulated empty state: All alert queues are currently clear."
            : "Try clearing your severity, status, or search filters to view all sample alerts.",
          action: NW.state.uiState === "empty" ? "recover-state" : "clear-alert-filters",
          actionLabel: NW.state.uiState === "empty" ? "Restore sample alerts" : "Clear filters"
        });
      }

      return `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                ${selectable ? `<th style="width:40px;"><input type="checkbox" class="checkbox" data-action="toggle-all-alerts" ${allSelected ? "checked" : ""} aria-label="Select all visible alerts"></th>` : ""}
                <th>${sortHeader("timestamp", "Timestamp")}</th>
                <th>${sortHeader("severity", "Severity")}</th>
                <th>Source</th>
                <th>Destination</th>
                <th>Detection Type</th>
                <th>${sortHeader("status", "Status")}</th>
              </tr>
            </thead>
            <tbody>
              ${alerts.map((a) => {
                const isSelected = selectedIds.includes(a.id);
                return `
                  <tr class="is-clickable${isSelected ? " is-selected" : ""}" data-open-alert="${NW.esc(a.id)}" tabindex="0" role="button" aria-label="Open alert ${NW.esc(a.id)} ${NW.esc(a.detectionType)}">
                    ${selectable ? `<td data-stop-row="true"><input type="checkbox" class="checkbox" data-action="toggle-alert-select" data-id="${NW.esc(a.id)}" ${isSelected ? "checked" : ""} aria-label="Select alert ${NW.esc(a.id)}"></td>` : ""}
                    <td>
                      <div class="cell-stack">
                        <span class="mono cell-primary" style="white-space:nowrap;">${NW.esc(NW.formatTimeShort(a.timestamp))}</span>
                        <span class="cell-sub" style="white-space:nowrap;">${NW.esc(NW.formatRelative(a.timestamp))} · ${NW.esc(a.id)}</span>
                      </div>
                    </td>
                    <td>${NW.UI.severityBadge(a.severity)}</td>
                    <td>
                      <div class="cell-stack">
                        <span class="mono cell-primary">${NW.esc(a.sourceIp)}</span>
                        <span class="cell-sub truncate">${NW.esc(a.sourceHost)}</span>
                      </div>
                    </td>
                    <td>
                      <div class="cell-stack">
                        <span class="mono cell-primary">${NW.esc(a.destIp)}${a.destPort ? ":" + NW.esc(a.destPort) : ""}</span>
                        <span class="cell-sub truncate">${NW.esc(a.destHost)}</span>
                      </div>
                    </td>
                    <td>
                      <span class="cell-primary" style="display:inline-flex;align-items:center;gap:5px;">
                        ${NW.esc(a.detectionType)}
                        <span class="cell-sub">(${NW.esc(a.protocol)})</span>
                      </span>
                    </td>
                    <td>${NW.UI.statusBadge(a.status)}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `;
    }
  };
})(window.NetWatch);
