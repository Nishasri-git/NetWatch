/* NetWatch Centralized State, Persistence & Helpers */
window.NetWatch = window.NetWatch || {};

(function (NW) {
  const STORAGE_KEY = "netwatch_demo_state_v1";

  const DEFAULT_SETTINGS = {
    anomalyThresholdMbps: 750,
    autoRefreshDemo: false,
    showBaselineLine: true,
    showDemoBanner: true,
    compactTables: false,
    notifyCritical: true,
    notifyHigh: true,
    sensorEndpoint: "",
    sensorType: "Suricata IDS (EVE JSON)"
  };

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function createInitialState() {
    const saved = loadPersisted();
    const alerts = (saved && Array.isArray(saved.alerts) && saved.alerts.length > 0)
      ? saved.alerts
      : NW.Data.createSeedAlerts();
    const devices = (saved && Array.isArray(saved.devices) && saved.devices.length > 0)
      ? saved.devices
      : NW.Data.createSeedDevices();
    const notifications = (saved && Array.isArray(saved.notifications))
      ? saved.notifications
      : NW.Data.createSeedNotifications();
    const settings = Object.assign({}, DEFAULT_SETTINGS, saved && saved.settings ? saved.settings : {});

    return {
      route: "overview",
      timeRange: "1h",
      uiState: "normal", // normal | loading | error | empty
      alerts,
      devices,
      notifications,
      settings,
      trafficSeries: NW.Data.generateTrafficSeries("1h"),
      flows: NW.Data.createSampleFlows(),
      chartSeriesVisible: { inbound: true, outbound: true, baseline: settings.showBaselineLine },
      demoPaused: true,
      filters: {
        alertSeverity: "all",
        alertStatus: "all",
        alertSearch: "",
        alertSortBy: "timestamp",
        alertSortDir: "desc",
        alertPage: 1,
        selectedAlertIds: [],
        deviceStatus: "all",
        deviceType: "all",
        deviceSearch: "",
        deviceView: "cards",
        flowProtocol: "all",
        flowSuspiciousOnly: false
      },
      drawer: null, // { type: 'alert'|'device', id: string }
      modal: null   // null | 'demo-info' | 'shortcuts'
    };
  }

  NW.state = createInitialState();

  NW.persist = function () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        alerts: NW.state.alerts,
        devices: NW.state.devices,
        notifications: NW.state.notifications,
        settings: NW.state.settings
      }));
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  };

  NW.resetDemoData = function () {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    const fresh = createInitialState();
    fresh.route = NW.state.route;
    fresh.timeRange = NW.state.timeRange;
    NW.state = fresh;
    NW.toast("Demo dataset restored to defaults.");
  };

  // Safe HTML escaping
  NW.esc = function (str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  NW.formatTimeShort = function (iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  };

  NW.formatDateTime = function (iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString(undefined, {
      month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: false
    });
  };

  NW.formatRelative = function (iso) {
    const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return diffSec < 10 ? "just now" : diffSec + "s ago";
    const diffMin = Math.round(diffSec / 60);
    if (diffMin < 60) return diffMin + "m ago";
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return diffHr + "h ago";
    return Math.round(diffHr / 24) + "d ago";
  };

  NW.formatBytes = function (bytes) {
    if (!bytes && bytes !== 0) return "—";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  };

  const SEVERITY_RANK = { critical: 4, high: 3, medium: 2, low: 1 };
  const STATUS_RANK = { open: 4, investigating: 3, resolved: 2, dismissed: 1 };

  NW.getFilteredAlerts = function (overrideLimit) {
    if (NW.state.uiState === "empty") return [];
    const f = NW.state.filters;
    const q = (f.alertSearch || "").trim().toLowerCase();

    let rows = NW.state.alerts.filter((a) => {
      if (f.alertSeverity !== "all" && a.severity !== f.alertSeverity) return false;
      if (f.alertStatus !== "all" && a.status !== f.alertStatus) return false;
      if (q) {
        const hay = [
          a.id, a.sourceIp, a.sourceHost, a.destIp, a.destHost,
          a.detectionType, a.protocol, a.signature, a.mitreId, a.mitreTactic
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const dir = f.alertSortDir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (f.alertSortBy === "severity") {
        return (SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]) * dir;
      }
      if (f.alertSortBy === "status") {
        return (STATUS_RANK[a.status] - STATUS_RANK[b.status]) * dir;
      }
      return (new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) * dir;
    });

    if (typeof overrideLimit === "number") return rows.slice(0, overrideLimit);
    return rows;
  };

  NW.getNetworkMetrics = function () {
    const activeAlerts = NW.state.uiState === "empty" ? [] : NW.state.alerts;
    const unresolved = activeAlerts.filter((a) => a.status === "open" || a.status === "investigating");
    const criticalOpen = unresolved.filter((a) => a.severity === "critical").length;
    const highOpen = unresolved.filter((a) => a.severity === "high").length;

    let posture = "Nominal";
    let postureLevel = "nominal";
    let postureDesc = "No unresolved high-severity detections";
    if (criticalOpen > 0) {
      posture = "Elevated Risk";
      postureLevel = "critical";
      postureDesc = criticalOpen + " critical detection" + (criticalOpen > 1 ? "s" : "") + " need review";
    } else if (highOpen > 0) {
      posture = "Guarded";
      postureLevel = "warning";
      postureDesc = highOpen + " high-severity alert" + (highOpen > 1 ? "s" : "") + " active";
    }

    const devices = NW.state.uiState === "empty" ? [] : NW.state.devices;
    const onlineCount = devices.filter((d) => d.status === "online" || d.status === "warning").length;
    const warningCount = devices.filter((d) => d.status === "warning").length;
    const quarantinedCount = devices.filter((d) => d.status === "quarantined").length;

    const series = NW.state.trafficSeries;
    const totalInMbps = series.reduce((acc, p) => acc + p.inbound, 0);
    const totalOutMbps = series.reduce((acc, p) => acc + p.outbound, 0);
    const stepSeconds = { "15m": 30, "1h": 120, "6h": 600, "24h": 3600, "7d": 21600 }[NW.state.timeRange] || 120;
    const totalGb = ((totalInMbps + totalOutMbps) * stepSeconds) / 8000;
    const inGb = (totalInMbps * stepSeconds) / 8000;
    const outGb = (totalOutMbps * stepSeconds) / 8000;

    return {
      posture,
      postureLevel,
      postureDesc,
      unresolvedCount: unresolved.length,
      criticalOpen,
      highOpen,
      onlineCount,
      totalDevices: devices.length,
      warningCount,
      quarantinedCount,
      totalGb,
      inGb,
      outGb
    };
  };

  // Actions
  NW.setTimeRange = function (range) {
    NW.state.timeRange = range;
    NW.state.trafficSeries = NW.Data.generateTrafficSeries(range);
    NW.render();
  };

  NW.appendDemoTrafficTick = function () {
    const s = NW.state.trafficSeries.slice();
    if (s.length === 0) return;
    const last = s[s.length - 1];
    const now = new Date();
    const driftIn = (Math.random() - 0.48) * 70;
    const driftOut = (Math.random() - 0.48) * 48;
    const inbound = Math.max(110, Math.min(920, Math.round((last.inbound + driftIn) * 10) / 10));
    const outbound = Math.max(70, Math.min(720, Math.round((last.outbound + driftOut) * 10) / 10));
    const label = now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    s.shift();
    s.push({
      label: label.slice(0, 5),
      fullTime: label,
      inbound,
      outbound,
      baseline: last.baseline,
      packetsPerSec: Math.round((inbound + outbound) * 38),
      alertNote: inbound > NW.state.settings.anomalyThresholdMbps ? "Threshold exceeded (Demo)" : null
    });
    NW.state.trafficSeries = s;
  };

  NW.updateAlertStatus = function (id, newStatus) {
    const alert = NW.state.alerts.find((a) => a.id === id);
    if (!alert || alert.status === newStatus) return;
    alert.status = newStatus;
    alert.timeline = alert.timeline || [];
    alert.timeline.push({
      time: new Date().toISOString(),
      text: "Status updated to " + newStatus.charAt(0).toUpperCase() + newStatus.slice(1) + " by A. Nair.",
      alert: false
    });
    NW.persist();
    NW.toast("Alert " + id + " marked as " + newStatus + ".");
    NW.render();
  };

  NW.bulkUpdateAlertStatus = function (ids, newStatus) {
    let count = 0;
    ids.forEach((id) => {
      const a = NW.state.alerts.find((x) => x.id === id);
      if (a && a.status !== newStatus) {
        a.status = newStatus;
        a.timeline = a.timeline || [];
        a.timeline.push({
          time: new Date().toISOString(),
          text: "Bulk status change to " + newStatus + " by A. Nair.",
          alert: false
        });
        count++;
      }
    });
    NW.state.filters.selectedAlertIds = [];
    NW.persist();
    NW.toast(count + " alert" + (count === 1 ? "" : "s") + " marked as " + newStatus + ".");
    NW.render();
  };

  NW.addAlertNote = function (id, text) {
    const clean = (text || "").trim();
    if (!clean) return;
    const alert = NW.state.alerts.find((a) => a.id === id);
    if (!alert) return;
    alert.notes = alert.notes || [];
    alert.notes.unshift({
      author: "A. Nair",
      time: new Date().toISOString(),
      text: clean
    });
    NW.persist();
    NW.toast("Analyst note saved to " + id + ".");
    NW.render();
  };

  NW.toggleDeviceQuarantine = function (deviceId) {
    const dev = NW.state.devices.find((d) => d.id === deviceId);
    if (!dev) return;
    if (dev.status === "quarantined") {
      dev.status = "online";
      NW.toast(dev.name + " released from demo quarantine policy.");
    } else {
      dev.status = "quarantined";
      NW.toast(dev.name + " placed in demo quarantine policy.", "warning");
    }
    NW.persist();
    NW.render();
  };

  NW.exportCsv = function (filename, headers, rows) {
    const escapeCell = (val) => {
      const str = String(val == null ? "" : val).replace(/"/g, '""');
      return `"${str}"`;
    };
    const csv = [
      headers.map(escapeCell).join(","),
      ...rows.map((r) => r.map(escapeCell).join(","))
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    NW.toast("Exported " + filename + " (demo data).");
  };

  NW.copyText = function (text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => NW.toast("Copied " + (label || text) + " to clipboard."),
        () => NW.toast("Copy unavailable in this browser context.", "warning")
      );
    } else {
      NW.toast("Copied " + (label || text) + ".");
    }
  };

  NW.toast = function (message, variant) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const el = document.createElement("div");
    el.className = "toast" + (variant === "warning" ? " toast-warning" : variant === "error" ? " toast-error" : "");
    el.setAttribute("role", "status");
    el.innerHTML = `<span>${NW.esc(message)}</span><button type="button" class="info-tip" aria-label="Dismiss notification">${NW.icon("close")}</button>`;
    el.querySelector("button").addEventListener("click", () => el.remove());
    region.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 3800);
  };
})(window.NetWatch);
