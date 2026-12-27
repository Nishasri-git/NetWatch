/* NetWatch Interactive SVG Charts (Zero external dependencies) */
window.NetWatch = window.NetWatch || {};

(function (NW) {
  function niceMax(val) {
    if (val <= 100) return 100;
    const step = val > 600 ? 200 : 100;
    return Math.ceil((val * 1.12) / step) * step;
  }

  function smoothPath(points) {
    if (points.length === 0) return "";
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx.toFixed(2)} ${p0.y.toFixed(2)}, ${cx.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
    }
    return d;
  }

  NW.Charts = {
    renderTrafficChart(container, series, opts) {
      if (!container) return;
      if (!series || series.length === 0) {
        container.innerHTML = NW.UI.emptyState({
          icon: "activity",
          title: "No traffic samples",
          desc: "No telemetry data points exist for this time window."
        });
        return;
      }

      const show = (opts && opts.visible) || NW.state.chartSeriesVisible;
      const height = (opts && opts.height) || 260;
      const width = 760;
      const pad = { top: 20, right: 18, bottom: 32, left: 48 };
      const plotW = width - pad.left - pad.right;
      const plotH = height - pad.top - pad.bottom;

      let rawMax = 200;
      series.forEach((p) => {
        if (show.inbound) rawMax = Math.max(rawMax, p.inbound);
        if (show.outbound) rawMax = Math.max(rawMax, p.outbound);
        if (show.baseline) rawMax = Math.max(rawMax, p.baseline);
      });
      const yMax = niceMax(rawMax);

      const xAt = (i) => pad.left + (series.length > 1 ? (i / (series.length - 1)) * plotW : plotW / 2);
      const yAt = (v) => pad.top + plotH - (v / yMax) * plotH;

      const inPts = series.map((p, i) => ({ x: xAt(i), y: yAt(p.inbound) }));
      const outPts = series.map((p, i) => ({ x: xAt(i), y: yAt(p.outbound) }));
      const basePts = series.map((p, i) => ({ x: xAt(i), y: yAt(p.baseline) }));

      const baseLineY = pad.top + plotH;
      const inLine = smoothPath(inPts);
      const outLine = smoothPath(outPts);
      const baseLine = smoothPath(basePts);

      const inArea = `${inLine} L ${inPts[inPts.length - 1].x.toFixed(2)} ${baseLineY} L ${inPts[0].x.toFixed(2)} ${baseLineY} Z`;
      const outArea = `${outLine} L ${outPts[outPts.length - 1].x.toFixed(2)} ${baseLineY} L ${outPts[0].x.toFixed(2)} ${baseLineY} Z`;

      // Horizontal grid lines
      const yTicks = 4;
      let gridSvg = "";
      for (let t = 0; t <= yTicks; t++) {
        const val = Math.round((yMax / yTicks) * t);
        const y = yAt(val);
        gridSvg += `
          <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="#1b2b45" stroke-width="1"/>
          <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="#8096b5" font-size="11" font-family="Cascadia Code, Consolas, monospace">${val}</text>
        `;
      }

      // X-axis labels (6 evenly spaced)
      const xStep = Math.max(1, Math.floor((series.length - 1) / 5));
      let xSvg = "";
      for (let i = 0; i < series.length; i += xStep) {
        xSvg += `<text x="${xAt(i)}" y="${height - 8}" text-anchor="middle" fill="#8096b5" font-size="10.5" font-family="Cascadia Code, Consolas, monospace">${NW.esc(series[i].label)}</text>`;
      }

      // Alert markers
      let spikeSvg = "";
      series.forEach((p, i) => {
        if (p.alertNote) {
          const x = xAt(i);
          const y = yAt(Math.max(show.inbound ? p.inbound : 0, show.outbound ? p.outbound : 0));
          spikeSvg += `
            <g>
              <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${baseLineY}" stroke="rgba(249,115,22,0.28)" stroke-dasharray="3 3"/>
              <circle cx="${x}" cy="${y}" r="4.5" fill="#f97316" stroke="#0d1728" stroke-width="2"/>
            </g>
          `;
        }
      });

      const uid = "nw-grad-" + Math.random().toString(36).slice(2, 7);

      container.innerHTML = `
        <div class="chart-container" style="min-height:${height}px;">
          <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Inbound and outbound network traffic chart in Mbps">
            <defs>
              <linearGradient id="${uid}-in" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.28"/>
                <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0.01"/>
              </linearGradient>
              <linearGradient id="${uid}-out" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22"/>
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.01"/>
              </linearGradient>
            </defs>
            ${gridSvg}
            ${show.baseline ? `<path d="${baseLine}" fill="none" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4"/>` : ""}
            ${show.inbound ? `<path d="${inArea}" fill="url(#${uid}-in)"/><path d="${inLine}" fill="none" stroke="#2dd4bf" stroke-width="2.1"/>` : ""}
            ${show.outbound ? `<path d="${outArea}" fill="url(#${uid}-out)"/><path d="${outLine}" fill="none" stroke="#38bdf8" stroke-width="2"/>` : ""}
            ${spikeSvg}
            ${xSvg}
            <line class="chart-hover-line" x1="0" y1="${pad.top}" x2="0" y2="${baseLineY}" stroke="#475569" stroke-width="1" stroke-dasharray="2 2" style="display:none;"/>
            <circle class="chart-hover-in" r="4" fill="#2dd4bf" stroke="#0d1728" stroke-width="2" style="display:none;"/>
            <circle class="chart-hover-out" r="4" fill="#38bdf8" stroke="#0d1728" stroke-width="2" style="display:none;"/>
            <rect class="chart-hit" x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="transparent" tabindex="0" aria-label="Use left and right arrow keys to inspect traffic data points"/>
          </svg>
          <div class="chart-tooltip" role="tooltip"></div>
        </div>
        <div class="chart-legend">
          <button type="button" class="legend-toggle${show.inbound ? "" : " is-hidden"}" data-action="toggle-series" data-series="inbound" aria-pressed="${show.inbound}">
            <span class="legend-swatch" style="background:#2dd4bf;"></span>Inbound (Mbps)
          </button>
          <button type="button" class="legend-toggle${show.outbound ? "" : " is-hidden"}" data-action="toggle-series" data-series="outbound" aria-pressed="${show.outbound}">
            <span class="legend-swatch" style="background:#38bdf8;"></span>Outbound (Mbps)
          </button>
          <button type="button" class="legend-toggle${show.baseline ? "" : " is-hidden"}" data-action="toggle-series" data-series="baseline" aria-pressed="${show.baseline}">
            <span class="legend-swatch-dashed" style="border-color:#64748b;"></span>Anomaly baseline
          </button>
          <span style="display:inline-flex;align-items:center;gap:6px;color:var(--text-muted);margin-left:auto;font-size:0.74rem;">
            <span style="width:8px;height:8px;border-radius:50%;background:#f97316;display:inline-block;"></span>Flagged event marker
          </span>
        </div>
      `;

      const svg = container.querySelector("svg");
      const hit = container.querySelector(".chart-hit");
      const tooltip = container.querySelector(".chart-tooltip");
      const hoverLine = container.querySelector(".chart-hover-line");
      const dotIn = container.querySelector(".chart-hover-in");
      const dotOut = container.querySelector(".chart-hover-out");
      let activeIdx = series.length - 1;

      function showAt(idx) {
        const clamped = Math.max(0, Math.min(series.length - 1, idx));
        activeIdx = clamped;
        const p = series[clamped];
        const x = xAt(clamped);
        hoverLine.setAttribute("x1", x);
        hoverLine.setAttribute("x2", x);
        hoverLine.style.display = "block";
        if (show.inbound) {
          dotIn.setAttribute("cx", x);
          dotIn.setAttribute("cy", yAt(p.inbound));
          dotIn.style.display = "block";
        } else {
          dotIn.style.display = "none";
        }
        if (show.outbound) {
          dotOut.setAttribute("cx", x);
          dotOut.setAttribute("cy", yAt(p.outbound));
          dotOut.style.display = "block";
        } else {
          dotOut.style.display = "none";
        }

        const rect = svg.getBoundingClientRect();
        const pxX = (x / width) * rect.width;
        const minX = 95;
        const maxX = Math.max(minX, rect.width - 95);
        const clampedPx = Math.max(minX, Math.min(maxX, pxX));
        const topPct = Math.max(18, Math.min(72, ((Math.min(yAt(p.inbound), yAt(p.outbound)) - 12) / height) * 100));

        tooltip.style.left = clampedPx + "px";
        tooltip.style.top = topPct + "%";
        tooltip.innerHTML = `
          <div class="chart-tooltip-title">${NW.esc(p.fullTime)} (Demo)</div>
          ${show.inbound ? `<div class="chart-tooltip-row"><span style="color:#2dd4bf;">● Inbound</span><span class="mono" style="color:#edf2f9;">${p.inbound.toFixed(1)} Mbps</span></div>` : ""}
          ${show.outbound ? `<div class="chart-tooltip-row"><span style="color:#38bdf8;">● Outbound</span><span class="mono" style="color:#edf2f9;">${p.outbound.toFixed(1)} Mbps</span></div>` : ""}
          <div class="chart-tooltip-row"><span>Packets/sec</span><span class="mono">${p.packetsPerSec.toLocaleString()}</span></div>
          ${p.alertNote ? `<div class="chart-tooltip-alert">▲ ${NW.esc(p.alertNote)}</div>` : ""}
        `;
        tooltip.classList.add("is-visible");
      }

      function hideTooltip() {
        tooltip.classList.remove("is-visible");
        hoverLine.style.display = "none";
        dotIn.style.display = "none";
        dotOut.style.display = "none";
      }

      hit.addEventListener("pointermove", (e) => {
        const rect = svg.getBoundingClientRect();
        const svgX = ((e.clientX - rect.left) / rect.width) * width;
        const ratio = (svgX - pad.left) / plotW;
        const idx = Math.round(ratio * (series.length - 1));
        showAt(idx);
      });
      hit.addEventListener("pointerleave", hideTooltip);
      hit.addEventListener("blur", hideTooltip);
      hit.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); showAt(activeIdx - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); showAt(activeIdx + 1); }
        else if (e.key === "Escape") { hideTooltip(); }
      });
    },

    renderHorizontalBars(items) {
      if (!items || items.length === 0) return "";
      const maxVal = Math.max(...items.map((i) => i.value), 1);
      return `
        <div class="bar-list">
          ${items.map((item) => {
            const pct = item.pct != null ? item.pct : Math.round((item.value / maxVal) * 100);
            return `
              <div class="bar-item">
                <div class="bar-item-head">
                  <span style="color:var(--text-primary);font-weight:500;">${NW.esc(item.label)}</span>
                  <span class="mono text-secondary">${NW.esc(item.meta)}</span>
                </div>
                <div class="bar-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${NW.esc(item.label)}">
                  <div class="bar-fill" style="width:${pct}%;background:${item.color || "var(--accent-teal)"};"></div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    },

    renderColumnChart(items, opts) {
      const width = 560;
      const height = (opts && opts.height) || 210;
      const pad = { top: 20, right: 16, bottom: 30, left: 36 };
      const plotW = width - pad.left - pad.right;
      const plotH = height - pad.top - pad.bottom;
      const maxVal = Math.max(...items.map((d) => d.a + d.b), 6);
      const colW = Math.min(34, (plotW / items.length) * 0.54);

      const bars = items.map((d, i) => {
        const cx = pad.left + (i + 0.5) * (plotW / items.length);
        const hA = (d.a / maxVal) * plotH;
        const hB = (d.b / maxVal) * plotH;
        const yA = pad.top + plotH - hA;
        const yB = yA - hB;
        return `
          <g>
            <rect x="${cx - colW / 2}" y="${yA}" width="${colW}" height="${hA}" rx="2" fill="#2dd4bf"><title>${NW.esc(d.label)}: ${d.a} resolved</title></rect>
            <rect x="${cx - colW / 2}" y="${yB}" width="${colW}" height="${hB}" rx="2" fill="#f97316"><title>${NW.esc(d.label)}: ${d.b} open/active</title></rect>
            <text x="${cx}" y="${height - 10}" text-anchor="middle" fill="#8096b5" font-size="11" font-family="Cascadia Code, Consolas, monospace">${NW.esc(d.label)}</text>
          </g>
        `;
      }).join("");

      const grid = [0, 0.5, 1].map((r) => {
        const v = Math.round(maxVal * r);
        const y = pad.top + plotH - r * plotH;
        return `
          <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="#1b2b45"/>
          <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="#8096b5" font-size="10.5" font-family="Cascadia Code, Consolas, monospace">${v}</text>
        `;
      }).join("");

      return `
        <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Daily resolved versus open alerts chart">
          ${grid}
          ${bars}
        </svg>
        <div class="chart-legend">
          <span style="display:inline-flex;align-items:center;gap:6px;color:var(--text-secondary);font-size:0.78rem;"><span class="legend-swatch" style="background:#2dd4bf;height:8px;width:8px;"></span>Resolved</span>
          <span style="display:inline-flex;align-items:center;gap:6px;color:var(--text-secondary);font-size:0.78rem;"><span class="legend-swatch" style="background:#f97316;height:8px;width:8px;"></span>Open / Active</span>
        </div>
      `;
    },

    renderSparkline(values, color) {
      const w = 120;
      const h = 32;
      const min = Math.min(...values);
      const max = Math.max(...values);
      const range = max - min || 1;
      const pts = values.map((v, i) => {
        const x = (i / (values.length - 1)) * w;
        const y = h - 3 - ((v - min) / range) * (h - 6);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline fill="none" stroke="${color || "#2dd4bf"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/></svg>`;
    }
  };
})(window.NetWatch);
