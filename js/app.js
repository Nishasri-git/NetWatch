/* NetWatch Application Shell, Router & Event Wiring */
window.NetWatch = window.NetWatch || {};

(function (NW) {
  const NAV_ITEMS = [
    { id: "overview", label: "Overview", icon: "overview", title: "Overview" },
    { id: "traffic", label: "Live Traffic", icon: "activity", title: "Live Traffic (Demo)" },
    { id: "alerts", label: "Alerts", icon: "shieldAlert", title: "Alerts & Detections", showBadge: true },
    { id: "devices", label: "Devices", icon: "devices", title: "Monitored Devices" },
    { id: "reports", label: "Reports", icon: "reports", title: "Security Reports" },
    { id: "settings", label: "Settings", icon: "settings", title: "Settings" }
  ];

  let demoTimer = null;
  let openPopover = null; // null | 'notif' | 'profile' | 'search'

  function renderSidebar() {
    const unresolved = NW.state.uiState === "empty"
      ? 0
      : NW.state.alerts.filter((a) => a.status === "open" || a.status === "investigating").length;

    const navEl = document.getElementById("sidebar-nav");
    if (!navEl) return;
    navEl.innerHTML = `
      <div class="nav-section-label">Monitoring</div>
      ${NAV_ITEMS.slice(0, 4).map((item) => `
        <button type="button" class="nav-item" data-action="navigate" data-route="${item.id}" ${NW.state.route === item.id ? 'aria-current="page"' : ""}>
          ${NW.icon(item.icon)}
          <span class="nav-item-label">${NW.esc(item.label)}</span>
          ${item.showBadge && unresolved > 0 ? `<span class="nav-badge" aria-label="${unresolved} unresolved alerts">${unresolved}</span>` : ""}
        </button>
      `).join("")}
      <div class="nav-section-label" style="margin-top:12px;">Operations</div>
      ${NAV_ITEMS.slice(4).map((item) => `
        <button type="button" class="nav-item" data-action="navigate" data-route="${item.id}" ${NW.state.route === item.id ? 'aria-current="page"' : ""}>
          ${NW.icon(item.icon)}
          <span class="nav-item-label">${NW.esc(item.label)}</span>
        </button>
      `).join("")}
    `;
  }

  function renderTopbarMeta() {
    const current = NAV_ITEMS.find((i) => i.id === NW.state.route) || NAV_ITEMS[0];
    const titleEl = document.getElementById("topbar-title");
    if (titleEl) titleEl.textContent = current.title;

    const unreadCount = NW.state.notifications.filter((n) => n.unread).length;
    const dot = document.getElementById("notif-badge");
    if (dot) {
      if (unreadCount > 0 && NW.state.settings.notifyCritical) {
        dot.textContent = unreadCount;
        dot.style.display = "flex";
      } else {
        dot.style.display = "none";
      }
    }
  }

  function renderPopover() {
    const notifPop = document.getElementById("notif-popover");
    const profilePop = document.getElementById("profile-popover");

    if (notifPop) {
      if (openPopover === "notif") {
        notifPop.hidden = false;
        notifPop.innerHTML = `
          <div class="popover-header">
            <span>Notifications (Demo)</span>
            <button type="button" class="text-teal" data-action="mark-all-read" style="font-size:0.74rem;font-weight:600;">Mark all read</button>
          </div>
          <div class="popover-list">
            ${NW.state.notifications.map((n) => `
              <button type="button" class="notif-item${n.unread ? " is-unread" : ""}" data-open-alert="${NW.esc(n.alertId)}" data-mark-notif="${NW.esc(n.id)}">
                <div style="margin-top:2px;">${NW.UI.severityBadge(n.severity)}</div>
                <div style="min-width:0;flex:1;">
                  <div class="cell-primary" style="font-size:0.82rem;">${NW.esc(n.title)}</div>
                  <div class="cell-sub truncate">${NW.esc(n.desc)}</div>
                  <div class="cell-sub mono" style="margin-top:2px;">${NW.esc(NW.formatRelative(n.time))}</div>
                </div>
              </button>
            `).join("")}
          </div>
        `;
      } else {
        notifPop.hidden = true;
      }
    }

    if (profilePop) {
      if (openPopover === "profile") {
        profilePop.hidden = false;
        profilePop.innerHTML = `
          <div class="popover-header" style="flex-direction:column;align-items:flex-start;gap:2px;">
            <span style="color:var(--text-primary);">A. Nair</span>
            <span class="cell-sub" style="font-weight:400;">SOC Analyst (Demo Profile)</span>
          </div>
          <div style="padding:4px 0;">
            <button type="button" class="menu-item" data-action="navigate" data-route="settings">${NW.icon("settings")} Settings & Integrations</button>
            <button type="button" class="menu-item" data-action="open-demo-modal">${NW.icon("info")} About Demo Data</button>
            <button type="button" class="menu-item" data-action="open-shortcuts">${NW.icon("keyboard")} Keyboard Shortcuts</button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-item" data-action="reset-demo-data" style="color:var(--sev-high);">${NW.icon("refresh")} Reset Demo Dataset</button>
          </div>
        `;
      } else {
        profilePop.hidden = true;
      }
    }
  }

  function renderGlobalSearchResults(query, targetEl) {
    if (!targetEl) return;
    const q = (query || "").trim().toLowerCase();
    if (!q) {
      targetEl.hidden = true;
      return;
    }

    const alerts = NW.state.alerts.filter((a) =>
      [a.id, a.detectionType, a.sourceIp, a.destIp, a.sourceHost, a.destHost, a.protocol].join(" ").toLowerCase().includes(q)
    ).slice(0, 4);

    const devices = NW.state.devices.filter((d) =>
      [d.name, d.ip, d.role, d.vlan].join(" ").toLowerCase().includes(q)
    ).slice(0, 4);

    targetEl.hidden = false;
    if (alerts.length === 0 && devices.length === 0) {
      targetEl.innerHTML = `<div style="padding:16px;text-align:center;font-size:0.8rem;color:var(--text-muted);">No demo alerts or devices match "${NW.esc(query)}".</div>`;
      return;
    }

    targetEl.innerHTML = `
      ${alerts.length ? `
        <div class="nav-section-label" style="padding:8px 12px 4px;">Alerts</div>
        ${alerts.map((a) => `
          <button type="button" class="menu-item" data-open-alert="${NW.esc(a.id)}" style="justify-content:space-between;">
            <span class="truncate">${NW.esc(a.detectionType)} <span class="mono text-muted">· ${NW.esc(a.sourceIp)}</span></span>
            ${NW.UI.severityBadge(a.severity)}
          </button>
        `).join("")}
      ` : ""}
      ${devices.length ? `
        <div class="nav-section-label" style="padding:8px 12px 4px;">Devices</div>
        ${devices.map((d) => `
          <button type="button" class="menu-item" data-open-device="${NW.esc(d.id)}" style="justify-content:space-between;">
            <span class="truncate">${NW.esc(d.name)} <span class="mono text-muted">· ${NW.esc(d.ip)}</span></span>
            ${NW.UI.deviceStatusBadge(d.status)}
          </button>
        `).join("")}
      ` : ""}
    `;
  }

  function closeMobileSidebar() {
    const sb = document.getElementById("sidebar");
    const ov = document.getElementById("sidebar-overlay");
    if (sb) sb.classList.remove("is-open");
    if (ov) ov.classList.remove("is-open");
  }

  function updateDemoStreamTimer() {
    if (demoTimer) {
      clearInterval(demoTimer);
      demoTimer = null;
    }
    if (!NW.state.demoPaused) {
      demoTimer = setInterval(() => {
        NW.appendDemoTrafficTick();
        if (NW.state.route === "overview") {
          NW.Charts.renderTrafficChart(document.getElementById("overview-traffic-chart"), NW.state.trafficSeries, { height: 270 });
        } else if (NW.state.route === "traffic") {
          NW.Charts.renderTrafficChart(document.getElementById("traffic-view-chart"), NW.state.trafficSeries, { height: 300 });
        }
      }, 2800);
    }
  }

  NW.render = function () {
    renderSidebar();
    renderTopbarMeta();
    renderPopover();

    const main = document.getElementById("main-content");
    if (!main) return;

    if (NW.state.route !== "settings" && NW.state.uiState === "loading") {
      main.innerHTML = NW.UI.loadingView();
    } else if (NW.state.route !== "settings" && NW.state.uiState === "error") {
      main.innerHTML = NW.UI.errorState({});
    } else {
      const viewFn = NW.Views[NW.state.route] || NW.Views.overview;
      main.innerHTML = viewFn();

      if (NW.state.route === "overview") {
        NW.Charts.renderTrafficChart(document.getElementById("overview-traffic-chart"), NW.state.trafficSeries, { height: 270 });
      } else if (NW.state.route === "traffic") {
        NW.Charts.renderTrafficChart(document.getElementById("traffic-view-chart"), NW.state.trafficSeries, { height: 300 });
      }
    }

    NW.Drawers.render();
    NW.Drawers.renderModal();
  };

  // Floating Glossary Tooltip Controller
  function initTooltips() {
    const tipEl = document.createElement("div");
    tipEl.className = "tooltip-floating";
    tipEl.setAttribute("role", "tooltip");
    document.body.appendChild(tipEl);

    function showTip(btn) {
      const key = btn.getAttribute("data-glossary");
      const entry = NW.GLOSSARY[key];
      if (!entry) return;
      tipEl.innerHTML = `<strong>${NW.esc(entry.term)}</strong>${NW.esc(entry.def)}`;
      tipEl.classList.add("is-visible");
      const r = btn.getBoundingClientRect();
      const tipW = 280;
      const left = Math.max(12, Math.min(window.innerWidth - tipW - 12, r.left + r.width / 2 - tipW / 2));
      const top = r.top > 120 ? r.top - tipEl.offsetHeight - 8 : r.bottom + 8;
      tipEl.style.left = left + "px";
      tipEl.style.top = top + "px";
    }

    function hideTip() {
      tipEl.classList.remove("is-visible");
    }

    document.addEventListener("mouseover", (e) => {
      const btn = e.target.closest("[data-glossary]");
      if (btn) showTip(btn);
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest("[data-glossary]")) hideTip();
    });
    document.addEventListener("focusin", (e) => {
      const btn = e.target.closest("[data-glossary]");
      if (btn) showTip(btn);
    });
    document.addEventListener("focusout", (e) => {
      if (e.target.closest("[data-glossary]")) hideTip();
    });
  }

  function bindEvents() {
    // Delegated clicks
    document.addEventListener("click", (e) => {
      const stopRow = e.target.closest("[data-stop-row]");
      const stopModal = e.target.closest("[data-stop-modal]");

      // Popover triggers
      if (e.target.closest("#notif-trigger")) {
        openPopover = openPopover === "notif" ? null : "notif";
        renderPopover();
        return;
      }
      if (e.target.closest("#profile-trigger")) {
        openPopover = openPopover === "profile" ? null : "profile";
        renderPopover();
        return;
      }
      if (!e.target.closest(".popover-anchor")) {
        if (openPopover === "notif" || openPopover === "profile") {
          openPopover = null;
          renderPopover();
        }
      }
      if (!e.target.closest(".global-search") && !e.target.closest(".mobile-search-bar")) {
        const sr1 = document.getElementById("global-search-results");
        const sr2 = document.getElementById("mobile-search-results");
        if (sr1) sr1.hidden = true;
        if (sr2) sr2.hidden = true;
      }

      // Open mobile sidebar
      if (e.target.closest("#menu-toggle-btn")) {
        document.getElementById("sidebar").classList.add("is-open");
        document.getElementById("sidebar-overlay").classList.add("is-open");
        return;
      }
      if (e.target.closest("#sidebar-close-btn") || e.target.closest("#sidebar-overlay")) {
        closeMobileSidebar();
        return;
      }

      // Notification mark read
      const notifEl = e.target.closest("[data-mark-notif]");
      if (notifEl) {
        const nId = notifEl.getAttribute("data-mark-notif");
        const n = NW.state.notifications.find((x) => x.id === nId);
        if (n) { n.unread = false; NW.persist(); }
      }

      // Action buttons
      const actionEl = e.target.closest("[data-action]");
      if (actionEl) {
        const act = actionEl.getAttribute("data-action");
        if (act === "close-modal" && stopModal) return;

        switch (act) {
          case "navigate": {
            const route = actionEl.getAttribute("data-route");
            if (route) {
              NW.state.route = route;
              openPopover = null;
              closeMobileSidebar();
              window.location.hash = "#" + route;
              NW.render();
              window.scrollTo({ top: 0, behavior: "auto" });
            }
            return;
          }
          case "set-range":
            NW.setTimeRange(actionEl.getAttribute("data-range"));
            return;
          case "toggle-demo-stream":
            NW.state.demoPaused = !NW.state.demoPaused;
            updateDemoStreamTimer();
            NW.toast(NW.state.demoPaused ? "Demo traffic simulation paused." : "Simulating demo traffic ticks every ~3s.");
            NW.render();
            return;
          case "toggle-series": {
            const key = actionEl.getAttribute("data-series");
            NW.state.chartSeriesVisible[key] = !NW.state.chartSeriesVisible[key];
            const chartId = NW.state.route === "traffic" ? "traffic-view-chart" : "overview-traffic-chart";
            NW.Charts.renderTrafficChart(document.getElementById(chartId), NW.state.trafficSeries, {
              height: NW.state.route === "traffic" ? 300 : 270
            });
            return;
          }
          case "sort-alerts": {
            const col = actionEl.getAttribute("data-sort");
            if (NW.state.filters.alertSortBy === col) {
              NW.state.filters.alertSortDir = NW.state.filters.alertSortDir === "asc" ? "desc" : "asc";
            } else {
              NW.state.filters.alertSortBy = col;
              NW.state.filters.alertSortDir = "desc";
            }
            NW.render();
            return;
          }
          case "quick-sev":
            NW.state.filters.alertSeverity = actionEl.getAttribute("data-sev");
            NW.state.filters.alertPage = 1;
            NW.render();
            return;
          case "clear-alert-filters":
            NW.state.filters.alertSeverity = "all";
            NW.state.filters.alertStatus = "all";
            NW.state.filters.alertSearch = "";
            NW.state.filters.alertPage = 1;
            NW.render();
            return;
          case "clear-device-filters":
            NW.state.filters.deviceStatus = "all";
            NW.state.filters.deviceType = "all";
            NW.state.filters.deviceSearch = "";
            NW.render();
            return;
          case "clear-flow-filters":
            NW.state.filters.flowProtocol = "all";
            NW.state.filters.flowSuspiciousOnly = false;
            NW.render();
            return;
          case "alert-page":
            NW.state.filters.alertPage = parseInt(actionEl.getAttribute("data-page"), 10) || 1;
            NW.render();
            return;
          case "toggle-alert-select": {
            const id = actionEl.getAttribute("data-id");
            const arr = NW.state.filters.selectedAlertIds;
            const idx = arr.indexOf(id);
            if (idx >= 0) arr.splice(idx, 1);
            else arr.push(id);
            NW.render();
            return;
          }
          case "toggle-all-alerts": {
            const checked = actionEl.checked;
            const visible = NW.getFilteredAlerts().slice((NW.state.filters.alertPage - 1) * 8, NW.state.filters.alertPage * 8);
            NW.state.filters.selectedAlertIds = checked ? visible.map((a) => a.id) : [];
            NW.render();
            return;
          }
          case "bulk-status":
            NW.bulkUpdateAlertStatus(NW.state.filters.selectedAlertIds.slice(), actionEl.getAttribute("data-status"));
            return;
          case "clear-selection":
            NW.state.filters.selectedAlertIds = [];
            NW.render();
            return;
          case "device-view":
            NW.state.filters.deviceView = actionEl.getAttribute("data-view");
            NW.render();
            return;
          case "set-alert-status":
            NW.updateAlertStatus(actionEl.getAttribute("data-id"), actionEl.getAttribute("data-status"));
            return;
          case "toggle-quarantine":
            NW.toggleDeviceQuarantine(actionEl.getAttribute("data-id"));
            return;
          case "close-drawer":
            NW.state.drawer = null;
            NW.Drawers.render();
            return;
          case "open-demo-modal":
            openPopover = null;
            NW.state.modal = "demo-info";
            renderPopover();
            NW.Drawers.renderModal();
            return;
          case "open-shortcuts":
            openPopover = null;
            NW.state.modal = "shortcuts";
            renderPopover();
            NW.Drawers.renderModal();
            return;
          case "close-modal":
            NW.state.modal = null;
            NW.Drawers.renderModal();
            return;
          case "dismiss-demo-banner":
            NW.state.settings.showDemoBanner = false;
            NW.persist();
            NW.render();
            return;
          case "mark-all-read":
            NW.state.notifications.forEach((n) => { n.unread = false; });
            NW.persist();
            renderTopbarMeta();
            renderPopover();
            NW.toast("All notifications marked as read.");
            return;
          case "set-ui-state":
            NW.state.uiState = actionEl.getAttribute("data-state");
            NW.toast("UI preview state set to: " + NW.state.uiState);
            NW.render();
            return;
          case "recover-state":
            NW.state.uiState = "normal";
            NW.render();
            NW.toast("Demo telemetry view restored.");
            return;
          case "reset-demo-data":
            openPopover = null;
            NW.resetDemoData();
            NW.render();
            return;
          case "copy-text":
            NW.copyText(actionEl.getAttribute("data-copy"), actionEl.getAttribute("data-label"));
            return;
          case "export-alerts":
            NW.exportCsv(
              "netwatch-demo-alerts.csv",
              ["ID", "Timestamp", "Severity", "Status", "Source IP", "Source Host", "Dest IP", "Dest Port", "Protocol", "Detection Type", "MITRE ID"],
              NW.getFilteredAlerts().map((a) => [a.id, a.timestamp, a.severity, a.status, a.sourceIp, a.sourceHost, a.destIp, a.destPort, a.protocol, a.detectionType, a.mitreId])
            );
            return;
          case "export-flows":
            NW.exportCsv(
              "netwatch-demo-flows.csv",
              ["Time", "Source", "Destination", "Protocol", "Size", "Action", "Suspicious", "Observation"],
              NW.state.flows.map((f) => [f.time, f.src, f.dst, f.proto, f.bytes, f.action, f.suspicious, f.note])
            );
            return;
          case "export-report-json": {
            const payload = JSON.stringify({
              generatedAt: new Date().toISOString(),
              mode: "DEMO DATA — not live network telemetry",
              metrics: NW.getNetworkMetrics(),
              alerts: NW.state.alerts
            }, null, 2);
            const blob = new Blob([payload], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "netwatch-demo-report.json";
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            NW.toast("Exported netwatch-demo-report.json (demo data).");
            return;
          }
          case "print-report":
            window.print();
            return;
        }
      }

      if (stopRow) return;

      // Open alert drawer
      const alertRow = e.target.closest("[data-open-alert]");
      if (alertRow) {
        openPopover = null;
        NW.state.drawer = { type: "alert", id: alertRow.getAttribute("data-open-alert") };
        renderPopover();
        renderTopbarMeta();
        NW.Drawers.render();
        const sr1 = document.getElementById("global-search-results");
        const sr2 = document.getElementById("mobile-search-results");
        if (sr1) sr1.hidden = true;
        if (sr2) sr2.hidden = true;
        return;
      }

      // Open device drawer
      const devRow = e.target.closest("[data-open-device]");
      if (devRow) {
        openPopover = null;
        NW.state.drawer = { type: "device", id: devRow.getAttribute("data-open-device") };
        renderPopover();
        NW.Drawers.render();
        const sr1 = document.getElementById("global-search-results");
        const sr2 = document.getElementById("mobile-search-results");
        if (sr1) sr1.hidden = true;
        if (sr2) sr2.hidden = true;
      }
    });

    // Keyboard activation for clickable rows
    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const active = document.activeElement;
        if (active && active.matches("tr[data-open-alert]")) {
          e.preventDefault();
          NW.state.drawer = { type: "alert", id: active.getAttribute("data-open-alert") };
          NW.Drawers.render();
        } else if (active && active.matches("tr[data-open-device]")) {
          e.preventDefault();
          NW.state.drawer = { type: "device", id: active.getAttribute("data-open-device") };
          NW.Drawers.render();
        }
      }

      if (e.key === "Escape") {
        if (NW.state.modal) { NW.state.modal = null; NW.Drawers.renderModal(); }
        else if (NW.state.drawer) { NW.state.drawer = null; NW.Drawers.render(); }
        else if (openPopover) { openPopover = null; renderPopover(); }
        else closeMobileSidebar();
      }

      const tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
      const typing = tag === "input" || tag === "textarea" || tag === "select";

      if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        const input = document.getElementById("global-search-input");
        if (input && input.offsetParent !== null) input.focus();
      } else if (e.key === "?" && !typing) {
        NW.state.modal = "shortcuts";
        NW.Drawers.renderModal();
      }
    });

    // Inline filters & search inputs
    document.addEventListener("input", (e) => {
      if (e.target.id === "global-search-input") {
        renderGlobalSearchResults(e.target.value, document.getElementById("global-search-results"));
        return;
      }
      if (e.target.id === "mobile-search-input") {
        renderGlobalSearchResults(e.target.value, document.getElementById("mobile-search-results"));
        return;
      }

      const filterKey = e.target.getAttribute("data-filter");
      if (filterKey && e.target.type === "search") {
        const pos = e.target.selectionStart;
        NW.state.filters[filterKey] = e.target.value;
        if (filterKey === "alertSearch") NW.state.filters.alertPage = 1;
        NW.render();
        const reFocus = document.querySelector(`[data-filter="${filterKey}"]`);
        if (reFocus) {
          reFocus.focus();
          try { reFocus.setSelectionRange(pos, pos); } catch { /* ignore */ }
        }
      }
    });

    document.addEventListener("change", (e) => {
      const filterKey = e.target.getAttribute("data-filter");
      if (filterKey) {
        if (e.target.type === "checkbox") {
          NW.state.filters[filterKey] = e.target.checked;
        } else {
          NW.state.filters[filterKey] = e.target.value;
        }
        if (filterKey.startsWith("alert")) NW.state.filters.alertPage = 1;
        NW.render();
        return;
      }

      const settingKey = e.target.getAttribute("data-setting");
      if (settingKey) {
        if (e.target.type === "checkbox") {
          NW.state.settings[settingKey] = e.target.checked;
          if (settingKey === "showBaselineLine") {
            NW.state.chartSeriesVisible.baseline = e.target.checked;
          }
        } else if (e.target.type === "number") {
          NW.state.settings[settingKey] = Number(e.target.value) || 750;
        } else {
          NW.state.settings[settingKey] = e.target.value;
        }
        NW.persist();
        renderTopbarMeta();
        NW.toast("Preference saved locally.");
      }
    });

    // Forms (analyst note & sensor placeholder validation)
    document.addEventListener("submit", (e) => {
      if (e.target.id === "alert-note-form") {
        e.preventDefault();
        const id = e.target.getAttribute("data-alert-id");
        const input = e.target.querySelector("#new-note-input");
        if (input && input.value.trim()) {
          NW.addAlertNote(id, input.value);
        }
        return;
      }
      if (e.target.id === "sensor-form") {
        e.preventDefault();
        const urlVal = (NW.state.settings.sensorEndpoint || "").trim();
        if (!urlVal) {
          NW.toast("Enter an ingestion URL to validate format (demo remains disconnected).", "warning");
          return;
        }
        NW.toast("URL format valid. Live ingestion is disabled in this static demo.");
      }
    });

    // Hash routing
    window.addEventListener("hashchange", () => {
      const h = (window.location.hash || "#overview").slice(1);
      if (NW.Views[h]) {
        NW.state.route = h;
        NW.render();
      }
    });
  }

  function init() {
    const brandLogo = document.getElementById("brand-logo");
    if (brandLogo) brandLogo.innerHTML = NW.icon("logo");

    const h = (window.location.hash || "#overview").slice(1);
    if (NW.Views[h]) NW.state.route = h;

    initTooltips();
    bindEvents();
    NW.render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window.NetWatch);
