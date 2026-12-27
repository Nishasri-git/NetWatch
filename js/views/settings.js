/* NetWatch Settings & Integration Status View */
window.NetWatch = window.NetWatch || {};
window.NetWatch.Views = window.NetWatch.Views || {};

window.NetWatch.Views.settings = function () {
  const NW = window.NetWatch;
  const s = NW.state.settings;

  return `
    <div class="view-header">
      <div class="view-header-copy">
        <h2 class="view-heading">Settings & Integrations</h2>
        <p class="view-subtitle">Manage alert thresholds, display preferences, and demo state controls.</p>
      </div>
    </div>

    <div class="demo-banner" role="note">
      <div class="demo-banner-copy">
        ${NW.icon("plug")}
        <span><strong>Sensor Status — Disconnected (Demo Mode):</strong> No real IDS sensor, SIEM, or packet capture interface is configured. All dashboard data is simulated locally in your browser.</span>
      </div>
    </div>

    <div class="two-col-grid">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">Detection & Display Preferences</h3>
            <p class="card-subtitle">Persisted locally in your browser via localStorage</p>
          </div>
        </div>
        <div class="card-body">
          <div class="field" style="margin-bottom:14px;">
            <label for="setting-threshold">Simulated Anomaly Threshold (Mbps)</label>
            <input id="setting-threshold" type="number" min="100" max="2000" step="25" class="input" data-setting="anomalyThresholdMbps" value="${NW.esc(s.anomalyThresholdMbps)}">
            <span class="field-hint">Flags simulated traffic ticks exceeding this throughput rate.</span>
          </div>

          <div class="toggle-row">
            <div>
              <div class="cell-primary">Show Anomaly Baseline Line</div>
              <div class="cell-sub">Display the dashed baseline envelope on traffic charts by default</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-setting="showBaselineLine"${s.showBaselineLine ? " checked" : ""} aria-label="Show anomaly baseline line">
              <span class="switch-track"></span>
            </label>
          </div>

          <div class="toggle-row">
            <div>
              <div class="cell-primary">Show Demo Data Banner</div>
              <div class="cell-sub">Display reminder banner clarifying that sample data is shown</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-setting="showDemoBanner"${s.showDemoBanner ? " checked" : ""} aria-label="Show demo data banner">
              <span class="switch-track"></span>
            </label>
          </div>

          <div class="toggle-row">
            <div>
              <div class="cell-primary">Highlight Critical Alert Notifications</div>
              <div class="cell-sub">Keep unresolved Critical detections badged in the top bar</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-setting="notifyCritical"${s.notifyCritical ? " checked" : ""} aria-label="Highlight critical notifications">
              <span class="switch-track"></span>
            </label>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">Sensor Integration (Placeholder)</h3>
            <p class="card-subtitle">Configure a real backend endpoint when deploying beyond demo mode</p>
          </div>
          <span class="badge badge-offline">Not Connected</span>
        </div>
        <div class="card-body">
          <form id="sensor-form" style="display:flex;flex-direction:column;gap:14px;">
            <div class="field">
              <label for="sensor-type">Collector Type</label>
              <select id="sensor-type" class="select" data-setting="sensorType">
                <option value="Suricata IDS (EVE JSON)"${s.sensorType === "Suricata IDS (EVE JSON)" ? " selected" : ""}>Suricata IDS (EVE JSON)</option>
                <option value="Zeek Network Security Monitor"${s.sensorType === "Zeek Network Security Monitor" ? " selected" : ""}>Zeek Network Security Monitor</option>
                <option value="Syslog / NetFlow v9 Collector"${s.sensorType === "Syslog / NetFlow v9 Collector" ? " selected" : ""}>Syslog / NetFlow v9 Collector</option>
              </select>
            </div>
            <div class="field">
              <label for="sensor-endpoint">Ingestion API URL</label>
              <input id="sensor-endpoint" type="url" class="input" data-setting="sensorEndpoint" value="${NW.esc(s.sensorEndpoint)}" placeholder="https://collector.internal.example/api/v1/events">
              <span class="field-hint">This static demo does not transmit data or connect externally.</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="submit" class="btn btn-secondary btn-sm">Validate Configuration</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="open-demo-modal">How integration works</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div class="two-col-grid">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">UI State Preview (Demo Tools)</h3>
            <p class="card-subtitle">Inspect Loading, Empty, and Error states across the dashboard views</p>
          </div>
        </div>
        <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
          <div class="segmented" role="group" aria-label="Preview UI state" style="width:fit-content;flex-wrap:wrap;">
            ${["normal", "loading", "empty", "error"].map((st) => `
              <button type="button" class="segmented-btn" data-action="set-ui-state" data-state="${st}" aria-pressed="${NW.state.uiState === st}">
                ${st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            `).join("")}
          </div>
          <p class="field-hint">Current UI state: <strong style="color:var(--text-primary);">${NW.esc(NW.state.uiState)}</strong>. Switch to Overview, Alerts, or Devices to preview how that state renders.</p>
          <div>
            <button type="button" class="btn btn-danger btn-sm" data-action="reset-demo-data">${NW.icon("refresh")} Reset Demo Dataset</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">Keyboard Shortcuts</h3>
            <p class="card-subtitle">Quick navigation for SOC analysts</p>
          </div>
        </div>
        <div class="card-body" style="display:flex;flex-direction:column;gap:10px;font-size:0.82rem;">
          <div style="display:flex;justify-content:space-between;"><span>Focus global search</span><span class="mono badge badge-dismissed">/ or Ctrl+K</span></div>
          <div style="display:flex;justify-content:space-between;"><span>Close active drawer, modal, or menu</span><span class="mono badge badge-dismissed">Esc</span></div>
          <div style="display:flex;justify-content:space-between;"><span>Inspect chart data points</span><span class="mono badge badge-dismissed">← / →</span></div>
          <div style="display:flex;justify-content:space-between;"><span>Open focused alert or device row</span><span class="mono badge badge-dismissed">Enter</span></div>
          <div style="display:flex;justify-content:space-between;"><span>Show shortcuts dialog</span><span class="mono badge badge-dismissed">?</span></div>
        </div>
      </div>
    </div>
  `;
};
