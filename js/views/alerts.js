/* NetWatch Alerts Triage View */
window.NetWatch = window.NetWatch || {};
window.NetWatch.Views = window.NetWatch.Views || {};

window.NetWatch.Views.alerts = function () {
  const NW = window.NetWatch;
  const f = NW.state.filters;
  const allFiltered = NW.getFilteredAlerts();
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(allFiltered.length / pageSize));
  const page = Math.min(Math.max(1, f.alertPage), totalPages);
  const start = (page - 1) * pageSize;
  const pageRows = allFiltered.slice(start, start + pageSize);

  const srcAlerts = NW.state.uiState === "empty" ? [] : NW.state.alerts;
  const countBy = (key, val) => srcAlerts.filter((a) => a[key] === val).length;
  const selectedIds = f.selectedAlertIds || [];

  return `
    ${NW.UI.demoBanner()}

    <div class="view-header">
      <div class="view-header-copy">
        <h2 class="view-heading">Alerts & Detections</h2>
        <p class="view-subtitle">Filter, triage, and review simulated intrusion detection events.</p>
      </div>
      <div class="view-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-action="export-alerts">
          ${NW.icon("download")} Export CSV
        </button>
      </div>
    </div>

    <div class="summary-strip" role="group" aria-label="Quick severity summary">
      <button type="button" class="summary-chip" data-action="quick-sev" data-sev="all" style="${f.alertSeverity === "all" ? "border-color:var(--accent-teal);" : ""}">
        All <strong>${srcAlerts.length}</strong>
      </button>
      <button type="button" class="summary-chip" data-action="quick-sev" data-sev="critical" style="${f.alertSeverity === "critical" ? "border-color:var(--sev-critical);" : ""}">
        <span class="badge-dot" style="color:var(--sev-critical);"></span>Critical <strong class="text-critical">${countBy("severity", "critical")}</strong>
      </button>
      <button type="button" class="summary-chip" data-action="quick-sev" data-sev="high" style="${f.alertSeverity === "high" ? "border-color:var(--sev-high);" : ""}">
        <span class="badge-dot" style="color:var(--sev-high);"></span>High <strong class="text-high">${countBy("severity", "high")}</strong>
      </button>
      <button type="button" class="summary-chip" data-action="quick-sev" data-sev="medium" style="${f.alertSeverity === "medium" ? "border-color:var(--sev-medium);" : ""}">
        <span class="badge-dot" style="color:var(--sev-medium);"></span>Medium <strong class="text-medium">${countBy("severity", "medium")}</strong>
      </button>
      <button type="button" class="summary-chip" data-action="quick-sev" data-sev="low" style="${f.alertSeverity === "low" ? "border-color:var(--sev-low);" : ""}">
        <span class="badge-dot" style="color:var(--sev-low);"></span>Low <strong class="text-blue">${countBy("severity", "low")}</strong>
      </button>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="filter-bar" style="width:100%;">
          <div class="search-inline">
            <span class="search-inline-icon">${NW.icon("search")}</span>
            <input type="search" class="input" data-filter="alertSearch" value="${NW.esc(f.alertSearch)}" placeholder="Search ID, IP, host, signature, MITRE…" aria-label="Search alerts table">
          </div>
          <select class="select" data-filter="alertSeverity" aria-label="Filter by severity">
            <option value="all"${f.alertSeverity === "all" ? " selected" : ""}>All severities</option>
            <option value="critical"${f.alertSeverity === "critical" ? " selected" : ""}>Critical</option>
            <option value="high"${f.alertSeverity === "high" ? " selected" : ""}>High</option>
            <option value="medium"${f.alertSeverity === "medium" ? " selected" : ""}>Medium</option>
            <option value="low"${f.alertSeverity === "low" ? " selected" : ""}>Low</option>
          </select>
          <select class="select" data-filter="alertStatus" aria-label="Filter by status">
            <option value="all"${f.alertStatus === "all" ? " selected" : ""}>All statuses</option>
            <option value="open"${f.alertStatus === "open" ? " selected" : ""}>Open</option>
            <option value="investigating"${f.alertStatus === "investigating" ? " selected" : ""}>Investigating</option>
            <option value="resolved"${f.alertStatus === "resolved" ? " selected" : ""}>Resolved</option>
            <option value="dismissed"${f.alertStatus === "dismissed" ? " selected" : ""}>Dismissed</option>
          </select>
          ${(f.alertSeverity !== "all" || f.alertStatus !== "all" || f.alertSearch)
            ? `<button type="button" class="btn btn-ghost btn-sm" data-action="clear-alert-filters">Reset filters</button>`
            : ""
          }
          <span class="text-muted" style="margin-left:auto;font-size:0.78rem;">Showing ${allFiltered.length} alert${allFiltered.length === 1 ? "" : "s"}</span>
        </div>
      </div>

      ${selectedIds.length > 0 ? `
        <div class="bulk-bar">
          <span><strong>${selectedIds.length}</strong> alert${selectedIds.length > 1 ? "s" : ""} selected</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="bulk-status" data-status="investigating">Mark Investigating</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="bulk-status" data-status="resolved">Mark Resolved</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="bulk-status" data-status="dismissed">Dismiss</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="clear-selection">Cancel</button>
          </div>
        </div>
      ` : ""}

      <div class="card-body-flush">
        ${NW.UI.alertsTable(pageRows, { selectable: true })}
      </div>

      ${allFiltered.length > 0 ? `
        <div class="pagination">
          <span>Page ${page} of ${totalPages} · ${start + 1}–${Math.min(start + pageSize, allFiltered.length)} of ${allFiltered.length}</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="alert-page" data-page="${page - 1}" ${page <= 1 ? "disabled" : ""}>Previous</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="alert-page" data-page="${page + 1}" ${page >= totalPages ? "disabled" : ""}>Next</button>
          </div>
        </div>
      ` : ""}
    </div>
  `;
};
