/* NetWatch Detail Drawers & Info Modals */
window.NetWatch = window.NetWatch || {};

(function (NW) {
  function renderAlertDrawer(alert) {
    const dev = NW.state.devices.find((d) => d.id === alert.deviceId);
    const notes = alert.notes || [];
    const timeline = alert.timeline || [];

    return `
      <div class="drawer-backdrop is-open" data-action="close-drawer"></div>
      <aside class="drawer is-open" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div class="drawer-header">
          <div style="display:flex;flex-direction:column;gap:8px;min-width:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="mono text-muted" style="font-size:0.78rem;font-weight:600;">${NW.esc(alert.id)}</span>
              ${NW.UI.severityBadge(alert.severity)}
              ${NW.UI.statusBadge(alert.status)}
            </div>
            <h2 id="drawer-title" style="font-size:1.15rem;font-weight:700;color:var(--text-primary);display:flex;align-items:center;gap:6px;">
              ${NW.esc(alert.detectionType)}
              ${alert.glossaryKey ? NW.UI.infoTip(alert.glossaryKey) : ""}
            </h2>
            <p class="text-muted" style="font-size:0.78rem;">${NW.esc(alert.signature)}</p>
          </div>
          <button type="button" class="icon-btn" data-action="close-drawer" aria-label="Close alert detail panel">${NW.icon("close")}</button>
        </div>

        <div class="drawer-body">
          <section style="display:flex;flex-direction:column;gap:6px;">
            <h3 style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Detection Summary</h3>
            <p style="font-size:0.86rem;color:var(--text-secondary);line-height:1.55;">${NW.esc(alert.summary)}</p>
          </section>

          <section class="meta-grid" aria-label="Alert technical metadata">
            <div class="meta-item">
              <span class="meta-label">Source Endpoint</span>
              <span class="meta-value mono">${NW.esc(alert.sourceIp)}</span>
              <span class="cell-sub">${NW.esc(alert.sourceHost)} <button type="button" class="text-teal" data-action="copy-text" data-copy="${NW.esc(alert.sourceIp)}" data-label="source IP" style="font-size:0.7rem;margin-left:4px;">Copy</button></span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Destination</span>
              <span class="meta-value mono">${NW.esc(alert.destIp)}${alert.destPort ? ":" + NW.esc(alert.destPort) : ""}</span>
              <span class="cell-sub">${NW.esc(alert.destHost)} <button type="button" class="text-teal" data-action="copy-text" data-copy="${NW.esc(alert.destIp)}" data-label="destination IP" style="font-size:0.7rem;margin-left:4px;">Copy</button></span>
            </div>
            <div class="meta-item">
              <span class="meta-label">MITRE ATT&CK ${NW.UI.infoTip("mitre")}</span>
              <span class="meta-value">${NW.esc(alert.mitreTactic)}</span>
              <span class="cell-sub mono">${NW.esc(alert.mitreId)}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Protocol & Volume</span>
              <span class="meta-value">${NW.esc(alert.protocol)} · ${NW.esc(NW.formatBytes(alert.bytesTransferred))}</span>
              <span class="cell-sub mono">${alert.packets.toLocaleString()} packets · ${alert.confidence}% confidence</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Timestamp</span>
              <span class="meta-value mono">${NW.esc(NW.formatDateTime(alert.timestamp))}</span>
              <span class="cell-sub">${NW.esc(NW.formatRelative(alert.timestamp))}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Sensor Source</span>
              <span class="meta-value mono">${NW.esc(alert.sensor)}</span>
              <span class="cell-sub">Simulated demo sensor</span>
            </div>
          </section>

          <section style="display:flex;flex-direction:column;gap:6px;">
            <h3 style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Telemetry Snapshot (Demo Evidence)</h3>
            <pre class="code-block">${NW.esc(alert.evidence)}</pre>
          </section>

          <section style="display:flex;flex-direction:column;gap:6px;">
            <h3 style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Recommended Next Step</h3>
            <div style="background:rgba(45,212,191,0.06);border:1px solid var(--accent-teal-border);border-radius:var(--radius-sm);padding:11px 13px;font-size:0.83rem;color:var(--text-secondary);">
              ${NW.esc(alert.recommendation)}
            </div>
          </section>

          ${dev ? `
            <section style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                <span class="device-icon">${NW.icon(NW.deviceIconName(dev.type))}</span>
                <div>
                  <div class="cell-primary">${NW.esc(dev.name)} ${NW.UI.deviceStatusBadge(dev.status)}</div>
                  <div class="cell-sub mono">${NW.esc(dev.ip)} · ${NW.esc(dev.vlan)}</div>
                </div>
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-secondary btn-sm" data-open-device="${NW.esc(dev.id)}">View Device</button>
                <button type="button" class="btn ${dev.status === "quarantined" ? "btn-primary" : "btn-danger"} btn-sm" data-action="toggle-quarantine" data-id="${NW.esc(dev.id)}">
                  ${dev.status === "quarantined" ? "Release" : "Quarantine"}
                </button>
              </div>
            </section>
          ` : ""}

          <section style="display:flex;flex-direction:column;gap:8px;">
            <h3 style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Event Timeline</h3>
            <div class="timeline">
              ${timeline.map((t) => `
                <div class="timeline-item${t.alert ? " is-alert" : ""}">
                  <span class="timeline-time">${NW.esc(NW.formatTimeShort(t.time))}</span>
                  <span class="timeline-text">${NW.esc(t.text)}</span>
                </div>
              `).join("")}
            </div>
          </section>

          <section style="display:flex;flex-direction:column;gap:8px;">
            <h3 style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Analyst Notes (${notes.length})</h3>
            ${notes.map((n) => `
              <div style="background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:10px 12px;">
                <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:4px;">
                  <strong class="text-primary">${NW.esc(n.author)}</strong>
                  <span class="mono text-muted">${NW.esc(NW.formatRelative(n.time))}</span>
                </div>
                <p style="font-size:0.82rem;color:var(--text-secondary);">${NW.esc(n.text)}</p>
              </div>
            `).join("")}
            <form id="alert-note-form" data-alert-id="${NW.esc(alert.id)}" style="display:flex;flex-direction:column;gap:8px;">
              <label for="new-note-input" class="sr-only">Add analyst note</label>
              <textarea id="new-note-input" class="textarea" placeholder="Document triage findings or escalation details (stored locally in demo)…"></textarea>
              <div style="display:flex;justify-content:flex-end;">
                <button type="submit" class="btn btn-secondary btn-sm">Save Note</button>
              </div>
            </form>
          </section>
        </div>

        <div class="drawer-footer">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${alert.status !== "investigating" ? `<button type="button" class="btn btn-secondary btn-sm" data-action="set-alert-status" data-id="${NW.esc(alert.id)}" data-status="investigating">Investigate</button>` : ""}
            ${alert.status !== "resolved" ? `<button type="button" class="btn btn-primary btn-sm" data-action="set-alert-status" data-id="${NW.esc(alert.id)}" data-status="resolved">${NW.icon("check")} Resolve</button>` : `<button type="button" class="btn btn-secondary btn-sm" data-action="set-alert-status" data-id="${NW.esc(alert.id)}" data-status="open">Reopen</button>`}
            ${alert.status !== "dismissed" ? `<button type="button" class="btn btn-ghost btn-sm" data-action="set-alert-status" data-id="${NW.esc(alert.id)}" data-status="dismissed">Dismiss</button>` : ""}
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-drawer">Close</button>
        </div>
      </aside>
    `;
  }

  function renderDeviceDrawer(dev) {
    const related = NW.state.alerts.filter((a) => a.deviceId === dev.id);
    const spark = [0.6, 0.85, 0.72, 1.05, 0.94, 1.18, 0.88, 1.0].map((m) =>
      Math.max(1, (dev.inboundMbps + dev.outboundMbps) * m)
    );

    return `
      <div class="drawer-backdrop is-open" data-action="close-drawer"></div>
      <aside class="drawer is-open" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div class="drawer-header">
          <div style="display:flex;align-items:center;gap:12px;min-width:0;">
            <span class="device-icon">${NW.icon(NW.deviceIconName(dev.type))}</span>
            <div>
              <h2 id="drawer-title" style="font-size:1.12rem;font-weight:700;color:var(--text-primary);display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                ${NW.esc(dev.name)}
                ${NW.UI.deviceStatusBadge(dev.status)}
              </h2>
              <p class="text-muted" style="font-size:0.78rem;">${NW.esc(dev.role)}</p>
            </div>
          </div>
          <button type="button" class="icon-btn" data-action="close-drawer" aria-label="Close device detail panel">${NW.icon("close")}</button>
        </div>

        <div class="drawer-body">
          <section class="meta-grid">
            <div class="meta-item">
              <span class="meta-label">IP Address</span>
              <span class="meta-value mono">${NW.esc(dev.ip)}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">MAC Address</span>
              <span class="meta-value mono">${NW.esc(dev.mac)}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">VLAN Segment ${NW.UI.infoTip("vlan")}</span>
              <span class="meta-value">${NW.esc(dev.vlan)}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Operating System</span>
              <span class="meta-value">${NW.esc(dev.os)}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Owner</span>
              <span class="meta-value">${NW.esc(dev.owner)}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Last Seen</span>
              <span class="meta-value mono">${NW.esc(NW.formatRelative(dev.lastSeen))}</span>
            </div>
          </section>

          <section style="background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:14px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
            <div>
              <div class="meta-label">Current Throughput (Demo)</div>
              <div class="mono" style="font-size:1.1rem;font-weight:700;color:var(--text-primary);margin-top:2px;">
                ${(dev.inboundMbps + dev.outboundMbps).toFixed(1)} Mbps
              </div>
              <div class="cell-sub mono">↓ ${dev.inboundMbps.toFixed(1)} in · ↑ ${dev.outboundMbps.toFixed(1)} out · ${dev.packetsPerSec.toLocaleString()} pps</div>
            </div>
            ${NW.Charts.renderSparkline(spark, dev.status === "quarantined" ? "#ef4444" : dev.status === "warning" ? "#f59e0b" : "#2dd4bf")}
          </section>

          <section style="display:flex;flex-direction:column;gap:6px;">
            <h3 style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Asset Notes</h3>
            <p style="font-size:0.84rem;color:var(--text-secondary);">${NW.esc(dev.notes)}</p>
          </section>

          <section style="display:flex;flex-direction:column;gap:8px;">
            <h3 style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Associated Alerts (${related.length})</h3>
            ${related.length === 0
              ? `<p class="text-muted" style="font-size:0.82rem;">No alerts linked to this asset in the current demo dataset.</p>`
              : related.map((a) => `
                  <button type="button" class="notif-item" data-open-alert="${NW.esc(a.id)}" style="border:1px solid var(--border-subtle);border-radius:var(--radius-sm);background:var(--bg-surface);">
                    <div style="flex:1;min-width:0;">
                      <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;">
                        ${NW.UI.severityBadge(a.severity)}
                        <span class="cell-primary" style="font-size:0.84rem;">${NW.esc(a.detectionType)}</span>
                      </div>
                      <div class="cell-sub mono">${NW.esc(a.id)} · ${NW.esc(NW.formatRelative(a.timestamp))} · ${NW.esc(a.status)}</div>
                    </div>
                    ${NW.UI.statusBadge(a.status)}
                  </button>
                `).join("")
            }
          </section>
        </div>

        <div class="drawer-footer">
          <button type="button" class="btn ${dev.status === "quarantined" ? "btn-primary" : "btn-danger"} btn-sm" data-action="toggle-quarantine" data-id="${NW.esc(dev.id)}">
            ${NW.icon("lock")}
            ${dev.status === "quarantined" ? "Release from Quarantine (Demo)" : "Quarantine Device (Demo)"}
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-drawer">Close</button>
        </div>
      </aside>
    `;
  }

  function renderDemoModal() {
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" data-stop-modal="true">
          <div class="modal-header">
            <h2 id="modal-title" style="font-size:1.02rem;font-weight:700;color:var(--text-primary);">About NetWatch Demo Data</h2>
            <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">${NW.icon("close")}</button>
          </div>
          <div class="modal-body">
            <p><strong style="color:var(--text-primary);">This interface is running strictly on simulated sample data.</strong> It does not capture packets, scan your device, or connect to any real network sensor.</p>
            <p>All external IP addresses use reserved RFC 5737 documentation ranges (<span class="mono">192.0.2.x</span>, <span class="mono">198.51.100.x</span>, <span class="mono">203.0.113.x</span>), and internal hosts use synthetic <span class="mono">10.x.x.x</span> inventory records defined in <span class="mono">js/data.js</span>.</p>
            <p>Interactive changes—such as resolving alerts, adding analyst notes, quarantining devices, and changing settings—are saved locally in your browser via <span class="mono">localStorage</span>. You can reset everything anytime from Settings or your profile menu.</p>
            <p>To connect NetWatch to a real network in production, replace the seed generators in <span class="mono">js/data.js</span> with authenticated API calls to your IDS/SIEM backend (e.g., Suricata EVE JSON, Zeek logs, or NetFlow collectors).</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-primary btn-sm" data-action="close-modal">Got it</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderShortcutsModal() {
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" data-stop-modal="true">
          <div class="modal-header">
            <h2 id="modal-title" style="font-size:1.02rem;font-weight:700;color:var(--text-primary);">Keyboard Shortcuts</h2>
            <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">${NW.icon("close")}</button>
          </div>
          <div class="modal-body" style="gap:10px;">
            <div style="display:flex;justify-content:space-between;"><span>Focus global search</span><span class="mono badge badge-dismissed">/ or Ctrl+K</span></div>
            <div style="display:flex;justify-content:space-between;"><span>Close drawers, modals, or menus</span><span class="mono badge badge-dismissed">Esc</span></div>
            <div style="display:flex;justify-content:space-between;"><span>Navigate traffic chart points</span><span class="mono badge badge-dismissed">← / →</span></div>
            <div style="display:flex;justify-content:space-between;"><span>Open focused alert or device row</span><span class="mono badge badge-dismissed">Enter</span></div>
            <div style="display:flex;justify-content:space-between;"><span>Open this shortcuts guide</span><span class="mono badge badge-dismissed">?</span></div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">Close</button>
          </div>
        </div>
      </div>
    `;
  }

  NW.Drawers = {
    render() {
      const container = document.getElementById("drawer-root");
      if (!container) return;
      const d = NW.state.drawer;
      if (!d) {
        container.innerHTML = "";
        return;
      }
      if (d.type === "alert") {
        const alert = NW.state.alerts.find((a) => a.id === d.id);
        container.innerHTML = alert ? renderAlertDrawer(alert) : "";
      } else if (d.type === "device") {
        const dev = NW.state.devices.find((x) => x.id === d.id);
        container.innerHTML = dev ? renderDeviceDrawer(dev) : "";
      }
    },

    renderModal() {
      const container = document.getElementById("modal-root");
      if (!container) return;
      if (NW.state.modal === "demo-info") {
        container.innerHTML = renderDemoModal();
      } else if (NW.state.modal === "shortcuts") {
        container.innerHTML = renderShortcutsModal();
      } else {
        container.innerHTML = "";
      }
    }
  };
})(window.NetWatch);
