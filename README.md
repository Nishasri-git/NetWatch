# NetWatch

NetWatch is a dark-navy cybersecurity and SOC dashboard prototype for network intrusion detection and threat monitoring. It runs entirely in the browser with zero build tools or external CDN dependencies.

> **Demo Data Notice:** NetWatch is **not** connected to a real network, packet capture interface, or live IDS sensor. All alerts, traffic charts, devices, and flow logs are realistic simulated sample data. Public IPs in the sample alerts use reserved RFC 5737 documentation ranges (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`).

## Running the Project

Because NetWatch uses plain HTML, CSS, and JavaScript, you can run it in either of two ways:

1. **Direct open:** Double-click `index.html` in your file explorer to open it in any modern browser.
2. **Local static server (recommended):** From the `Netwatch` folder, run:

   ```bash
   python3.15 -m http.server 8080
   ```

   Then visit `http://localhost:8080`. (Any static server such as `npx serve` or VS Code Live Server also works.)

## Features

- **Overview:** Risk posture status, traffic volume, active devices, unresolved alerts, interactive inbound/outbound traffic chart with time-range selector (`15m`, `1h`, `6h`, `24h`, `7d`), monitored device panel, and filterable recent alerts table.
- **Live Traffic (Demo Stream):** Expanded throughput chart with toggleable series and optional simulated tick playback, protocol distribution, top talkers table, filterable flow log, and CSV export.
- **Alerts:** Sortable, searchable, filterable alert triage table (by severity and status), bulk actions, pagination, CSV export, and a slide-over detail drawer with MITRE ATT&CK context, evidence snapshot, timeline, status transitions, and analyst notes.
- **Devices:** Monitored asset inventory with grid/table view toggle, search and status/type filters, and device detail drawer with simulated Quarantine/Release control.
- **Reports:** Summary KPIs, weekly triage column chart, severity breakdown, MITRE ATT&CK tactic distribution, printable layout, and CSV/JSON demo exports.
- **Settings:** Locally persisted threshold and display preferences, placeholder sensor configuration validator (explicitly marked disconnected), keyboard shortcut reference, and UI state preview tools (**Normal**, **Loading**, **Empty**, **Error**).

## Where Sample Data Lives

All simulated datasets are defined in [`js/data.js`](js/data.js):

- `createSeedDevices()` — Network asset inventory (`10.x.x.x` VLAN segments)
- `createSeedAlerts()` — Sample IDS alerts, evidence snippets, timelines, and notes
- `generateTrafficSeries(range)` — Deterministic inbound/outbound throughput and anomaly baseline series
- `createProtocolStats(range)` — Protocol breakdown percentages and volume estimates
- `createTopTalkers()` — High-volume endpoint summary
- `createSampleFlows()` — Sample connection flow logs
- `createSeedNotifications()` — Top-bar alert notifications

Analyst actions (status updates, saved notes, device quarantine toggles, notification read states, and settings) are persisted locally in your browser via `localStorage` (`netwatch_demo_state_v1`). Use **Reset Demo Dataset** in **Settings** or the profile menu to restore the defaults.

To connect real telemetry in a future deployment, replace the seed generators in `js/data.js` and the state actions in `js/state.js` with authenticated API calls to your IDS/SIEM backend (for example, Suricata EVE JSON, Zeek logs, or a NetFlow collector).

## Accessibility & Keyboard Shortcuts

- `/` or `Ctrl+K` — Focus global search
- `Esc` — Close open drawer, modal, popover, or mobile menu
- `←` / `→` — Inspect individual points when the traffic chart is focused
- `Enter` — Open the focused alert or device row
- `?` — Open the keyboard shortcuts dialog
- Hover or focus any info icon (`i`) for concise security term definitions
