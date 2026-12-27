/* NetWatch Live Traffic View (Simulated Demo Telemetry) */
window.NetWatch = window.NetWatch || {};
window.NetWatch.Views = window.NetWatch.Views || {};

window.NetWatch.Views.traffic = function () {
  const NW = window.NetWatch;
  const f = NW.state.filters;
  const protocols = NW.Data.createProtocolStats(NW.state.timeRange);
  const talkers = NW.Data.createTopTalkers();

  const flows = NW.state.uiState === "empty" ? [] : NW.state.flows.filter((fl) => {
    if (f.flowProtocol !== "all" && fl.proto !== f.flowProtocol) return false;
    if (f.flowSuspiciousOnly && !fl.suspicious) return false;
    return true;
  });

  const avgIn = NW.state.trafficSeries.reduce((s, p) => s + p.inbound, 0) / Math.max(1, NW.state.trafficSeries.length);
  const avgOut = NW.state.trafficSeries.reduce((s, p) => s + p.outbound, 0) / Math.max(1, NW.state.trafficSeries.length);
  const peak = Math.max(...NW.state.trafficSeries.map((p) => p.inbound + p.outbound));
  const flaggedPoints = NW.state.trafficSeries.filter((p) => p.alertNote).length;

  return `
    ${NW.UI.demoBanner()}

    <div class="view-header">
      <div class="view-header-copy">
        <h2 class="view-heading">Live Traffic (Demo Stream)</h2>
        <p class="view-subtitle">Simulated packet flow telemetry, protocol distribution, and top talkers. Not connected to live capture.</p>
      </div>
      <div class="view-actions">
        ${NW.UI.timeRangeControl()}
        <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-demo-stream" aria-pressed="${!NW.state.demoPaused}">
          ${NW.icon(NW.state.demoPaused ? "play" : "pause")}
          <span>${NW.state.demoPaused ? "Simulate Feed" : "Pause Sim"}</span>
        </button>
        <button type="button" class="btn btn-secondary btn-sm" data-action="export-flows">
          ${NW.icon("download")} Export CSV
        </button>
      </div>
    </div>

    <div class="summary-strip">
      <div class="summary-chip">Avg Inbound <strong class="mono text-teal">${avgIn.toFixed(1)} Mbps</strong></div>
      <div class="summary-chip">Avg Outbound <strong class="mono text-blue">${avgOut.toFixed(1)} Mbps</strong></div>
      <div class="summary-chip">Peak Combined <strong class="mono">${peak.toFixed(1)} Mbps</strong></div>
      <div class="summary-chip">Flagged Windows <strong class="mono text-high">${flaggedPoints}</strong></div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title-group">
          <h3 class="card-title">Throughput Timeline ${NW.UI.infoTip("baseline")}</h3>
          <p class="card-subtitle">Hover or focus the chart and use arrow keys to inspect individual time buckets</p>
        </div>
        <span class="badge badge-low">${NW.state.demoPaused ? "Paused · Demo Snapshot" : "Active · Simulated Tick"}</span>
      </div>
      <div class="card-body">
        <div id="traffic-view-chart"></div>
      </div>
    </div>

    <div class="two-col-grid">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">Protocol Distribution ${NW.UI.infoTip("protocol")}</h3>
            <p class="card-subtitle">Estimated demo volume over ${NW.esc(NW.state.timeRange)}</p>
          </div>
        </div>
        <div class="card-body">
          ${NW.Charts.renderHorizontalBars(protocols.map((p) => ({
            label: p.name,
            meta: `${p.pct}% · ${p.gb} GB`,
            pct: p.pct,
            value: p.pct,
            color: p.color
          })))}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h3 class="card-title">Top Talkers ${NW.UI.infoTip("topTalkers")}</h3>
            <p class="card-subtitle">Highest-volume internal endpoints</p>
          </div>
        </div>
        <div class="card-body-flush">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Host</th>
                  <th>Flows</th>
                  <th>Volume</th>
                  <th>Risk</th>
                </tr>
              </thead>
              <tbody>
                ${talkers.map((t) => `
                  <tr>
                    <td>
                      <div class="cell-stack">
                        <span class="cell-primary">${NW.esc(t.host)}</span>
                        <span class="mono cell-sub">${NW.esc(t.ip)} · ${NW.esc(t.direction)}</span>
                      </div>
                    </td>
                    <td class="mono">${t.flows.toLocaleString()}</td>
                    <td class="mono cell-primary">${t.bytesGb.toFixed(1)} GB</td>
                    <td>${NW.UI.severityBadge(t.risk)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title-group">
          <h3 class="card-title">Sample Flow Log</h3>
          <p class="card-subtitle">Recent simulated network connections captured by demo sensors</p>
        </div>
        <div class="filter-bar">
          <select class="select" data-filter="flowProtocol" aria-label="Filter flows by protocol">
            <option value="all"${f.flowProtocol === "all" ? " selected" : ""}>All protocols</option>
            <option value="HTTPS"${f.flowProtocol === "HTTPS" ? " selected" : ""}>HTTPS</option>
            <option value="DNS"${f.flowProtocol === "DNS" ? " selected" : ""}>DNS</option>
            <option value="SSH"${f.flowProtocol === "SSH" ? " selected" : ""}>SSH</option>
            <option value="SMB"${f.flowProtocol === "SMB" ? " selected" : ""}>SMB</option>
            <option value="TCP"${f.flowProtocol === "TCP" ? " selected" : ""}>TCP</option>
          </select>
          <label style="display:inline-flex;align-items:center;gap:7px;font-size:0.8rem;color:var(--text-secondary);cursor:pointer;padding:0 4px;">
            <input type="checkbox" class="checkbox" data-filter="flowSuspiciousOnly"${f.flowSuspiciousOnly ? " checked" : ""}>
            Suspicious only
          </label>
        </div>
      </div>
      <div class="card-body-flush">
        ${flows.length === 0
          ? NW.UI.emptyState({ icon: "activity", title: "No flows match filters", desc: "Adjust protocol or suspicious filters to view sample traffic flows.", action: "clear-flow-filters", actionLabel: "Clear filters" })
          : `<div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Source</th>
                    <th>Destination</th>
                    <th>Protocol</th>
                    <th>Size</th>
                    <th>Action</th>
                    <th>Observation</th>
                  </tr>
                </thead>
                <tbody>
                  ${flows.map((fl) => `
                    <tr>
                      <td class="mono cell-primary">${NW.esc(NW.formatTimeShort(fl.time))}</td>
                      <td class="mono">${NW.esc(fl.src)}</td>
                      <td class="mono">${NW.esc(fl.dst)}</td>
                      <td><span class="badge badge-dismissed">${NW.esc(fl.proto)}</span></td>
                      <td class="mono">${NW.esc(fl.bytes)}</td>
                      <td>${fl.suspicious ? `<span class="badge badge-high">${NW.esc(fl.action)}</span>` : `<span class="badge badge-online">${NW.esc(fl.action)}</span>`}</td>
                      <td class="text-secondary">${NW.esc(fl.note)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>`
        }
      </div>
    </div>
  `;
};
