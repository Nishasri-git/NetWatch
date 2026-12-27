/* NetWatch Realistic Demo Dataset
 * NOTE: All records below are simulated sample data for demonstration only.
 * Public IPs use RFC 5737 documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).
 */
window.NetWatch = window.NetWatch || {};

(function (NW) {
  function minsAgo(mins) {
    return new Date(Date.now() - mins * 60 * 1000).toISOString();
  }

  function createSeedDevices() {
    return [
      {
        id: "dev-fw-01",
        name: "edge-fw-01",
        role: "Perimeter Firewall",
        type: "firewall",
        ip: "10.0.0.1",
        vlan: "VLAN 1 — Edge",
        os: "NetOS 7.4 LTS",
        status: "online",
        inboundMbps: 412.6,
        outboundMbps: 268.4,
        packetsPerSec: 18420,
        lastSeen: minsAgo(0.4),
        owner: "NetOps Team",
        mac: "00:1A:2B:4C:01:01",
        notes: "Primary perimeter inspection node. Currently running demo telemetry."
      },
      {
        id: "dev-gw-01",
        name: "core-sw-01",
        role: "Core Distribution Switch",
        type: "switch",
        ip: "10.0.0.2",
        vlan: "VLAN 1 — Core",
        os: "SwitchOS 12.2",
        status: "online",
        inboundMbps: 628.1,
        outboundMbps: 594.3,
        packetsPerSec: 29110,
        lastSeen: minsAgo(0.2),
        owner: "NetOps Team",
        mac: "00:1A:2B:4C:02:01",
        notes: "SPAN mirror source for simulated IDS sensor."
      },
      {
        id: "dev-srv-auth",
        name: "auth-srv-01",
        role: "Identity & SSO Server",
        type: "server",
        ip: "10.10.2.14",
        vlan: "VLAN 10 — Core Servers",
        os: "Ubuntu 24.04 LTS",
        status: "warning",
        inboundMbps: 84.2,
        outboundMbps: 91.5,
        packetsPerSec: 4230,
        lastSeen: minsAgo(0.8),
        owner: "Platform Security",
        mac: "00:1A:2B:4C:10:14",
        notes: "Experiencing elevated failed SSH and OIDC token requests."
      },
      {
        id: "dev-db-01",
        name: "prod-db-01",
        role: "Primary PostgreSQL Node",
        type: "database",
        ip: "10.10.4.22",
        vlan: "VLAN 12 — Data Tier",
        os: "Debian 12",
        status: "online",
        inboundMbps: 146.9,
        outboundMbps: 224.8,
        packetsPerSec: 7850,
        lastSeen: minsAgo(0.5),
        owner: "Data Engineering",
        mac: "00:1A:2B:4C:12:22",
        notes: "Restricted ingress; accessed by app tier only."
      },
      {
        id: "dev-srv-web",
        name: "app-web-02",
        role: "Public API Gateway",
        type: "server",
        ip: "10.20.1.18",
        vlan: "VLAN 20 — DMZ",
        os: "Ubuntu 24.04 LTS",
        status: "warning",
        inboundMbps: 196.4,
        outboundMbps: 158.7,
        packetsPerSec: 9640,
        lastSeen: minsAgo(0.6),
        owner: "API Team",
        mac: "00:1A:2B:4C:20:18",
        notes: "Target of external reconnaissance and TLS downgrade probes."
      },
      {
        id: "dev-ws-104",
        name: "eng-laptop-104",
        role: "Developer Workstation",
        type: "workstation",
        ip: "10.30.5.104",
        vlan: "VLAN 30 — Corporate",
        os: "Windows 11 Pro",
        status: "quarantined",
        inboundMbps: 4.8,
        outboundMbps: 1.9,
        packetsPerSec: 185,
        lastSeen: minsAgo(2.1),
        owner: "R. Patel",
        mac: "00:1A:2B:4C:30:A4",
        notes: "Isolated pending review of repeated outbound beacon-like DNS requests."
      },
      {
        id: "dev-ws-042",
        name: "fin-ws-042",
        role: "Finance Workstation",
        type: "workstation",
        ip: "10.30.5.42",
        vlan: "VLAN 30 — Corporate",
        os: "macOS 15.2",
        status: "online",
        inboundMbps: 18.6,
        outboundMbps: 11.4,
        packetsPerSec: 940,
        lastSeen: minsAgo(1.2),
        owner: "M. Chen",
        mac: "00:1A:2B:4C:30:42",
        notes: "Normal baseline behavior."
      },
      {
        id: "dev-srv-bak",
        name: "backup-nas-01",
        role: "Immutable Backup Storage",
        type: "database",
        ip: "10.10.6.50",
        vlan: "VLAN 14 — Backup",
        os: "TrueNAS Scale",
        status: "online",
        inboundMbps: 312.0,
        outboundMbps: 24.5,
        packetsPerSec: 11200,
        lastSeen: minsAgo(0.9),
        owner: "Infrastructure",
        mac: "00:1A:2B:4C:14:50",
        notes: "Scheduled snapshot replication window active."
      },
      {
        id: "dev-iot-09",
        name: "lobby-cam-09",
        role: "IP Security Camera",
        type: "gateway",
        ip: "10.40.2.9",
        vlan: "VLAN 40 — IoT",
        os: "Embedded Linux 5.15",
        status: "warning",
        inboundMbps: 2.1,
        outboundMbps: 19.8,
        packetsPerSec: 1210,
        lastSeen: minsAgo(1.5),
        owner: "Facilities",
        mac: "00:1A:2B:4C:40:09",
        notes: "Attempted SMB discovery outside IoT subnet."
      },
      {
        id: "dev-ws-088",
        name: "ops-kiosk-088",
        role: "SOC Wallboard Terminal",
        type: "workstation",
        ip: "10.30.8.88",
        vlan: "VLAN 30 — Corporate",
        os: "Ubuntu 24.04 LTS",
        status: "offline",
        inboundMbps: 0,
        outboundMbps: 0,
        packetsPerSec: 0,
        lastSeen: minsAgo(48),
        owner: "SOC Team",
        mac: "00:1A:2B:4C:30:88",
        notes: "Scheduled maintenance reboot."
      }
    ];
  }

  function createSeedAlerts() {
    return [
      {
        id: "NW-2409",
        timestamp: minsAgo(6),
        severity: "critical",
        sourceIp: "10.30.5.104",
        sourceHost: "eng-laptop-104",
        destIp: "198.51.100.44",
        destHost: "cdn-sync-update.example",
        destPort: 53,
        protocol: "DNS",
        detectionType: "DNS Tunneling",
        glossaryKey: "dnsTunneling",
        status: "open",
        sensor: "demo-ids-sensor-01",
        deviceId: "dev-ws-104",
        mitreTactic: "Exfiltration",
        mitreId: "T1048.003",
        signature: "ET-DEMO DNS High-Entropy Subdomain Query Spike",
        confidence: 94,
        bytesTransferred: 18420000,
        packets: 14820,
        summary: "Unusually long, high-entropy TXT and A queries sent every ~12s toward an external domain outside the corporate allowlist.",
        recommendation: "Keep host quarantined, capture volatile memory/DNS cache, and verify browser extensions and scheduled tasks on eng-laptop-104.",
        evidence: "QUERY TXT 4f9a82e1c0b74d91a3f28c66e01b.cdn-sync-update.example\nFREQ  142 queries / 15m (baseline: 6 queries / 15m)\nENTROPY 4.62 bits/char (threshold: 3.90)",
        timeline: [
          { time: minsAgo(6), text: "Demo IDS rule triggered: DNS entropy exceeded 3.90 threshold.", alert: true },
          { time: minsAgo(4), text: "Automated policy recommendation: Isolate eng-laptop-104 to VLAN quarantine.", alert: false },
          { time: minsAgo(2), text: "Device status changed to Quarantined in demo environment.", alert: false }
        ],
        notes: [
          { author: "A. Nair", time: minsAgo(2), text: "Reach out to R. Patel to confirm whether a testing script was running." }
        ]
      },
      {
        id: "NW-2408",
        timestamp: minsAgo(14),
        severity: "critical",
        sourceIp: "10.10.4.22",
        sourceHost: "prod-db-01",
        destIp: "203.0.113.77",
        destHost: "unknown-archive.example",
        destPort: 443,
        protocol: "HTTPS",
        detectionType: "Data Exfiltration",
        glossaryKey: "exfiltration",
        status: "investigating",
        sensor: "demo-edge-sensor-01",
        deviceId: "dev-db-01",
        mitreTactic: "Exfiltration",
        mitreId: "T1041",
        signature: "NW-DEMO Unexpected Outbound Bulk TLS From Data Tier",
        confidence: 89,
        bytesTransferred: 482000000,
        packets: 342100,
        summary: "Database tier initiated a 482 MB outbound TLS session to a newly observed external IP outside scheduled backup routes.",
        recommendation: "Verify egress firewall ACL on VLAN 12 and correlate pg_stat_activity logs for large sequential reads during the window.",
        evidence: "FLOW 10.10.4.22:51422 -> 203.0.113.77:443 [TLSv1.3]\nOUT  482.0 MB in 4m 18s (baseline: < 12 MB/hr)\nJA3  771,4865-4866-4867-49195-49199",
        timeline: [
          { time: minsAgo(14), text: "Outbound volume anomaly detected on VLAN 12 (Data Tier).", alert: true },
          { time: minsAgo(10), text: "Status updated to Investigating by A. Nair.", alert: false }
        ],
        notes: [
          { author: "A. Nair", time: minsAgo(9), text: "Checking with Data Engineering if an ad-hoc S3 export was misrouted." }
        ]
      },
      {
        id: "NW-2407",
        timestamp: minsAgo(23),
        severity: "high",
        sourceIp: "192.0.2.155",
        sourceHost: "external-host",
        destIp: "10.10.2.14",
        destHost: "auth-srv-01",
        destPort: 22,
        protocol: "SSH",
        detectionType: "Brute Force",
        glossaryKey: "bruteForce",
        status: "open",
        sensor: "demo-ids-sensor-01",
        deviceId: "dev-srv-auth",
        mitreTactic: "Credential Access",
        mitreId: "T1110.001",
        signature: "ET-DEMO SSH Rapid Auth Failures (>60/min)",
        confidence: 92,
        bytesTransferred: 912000,
        packets: 6840,
        summary: "184 failed SSH password authentication attempts targeted administrative usernames from a single external source IP.",
        recommendation: "Confirm key-only SSH enforcement, verify fail2ban/rate limiting, and block 192.0.2.155 at perimeter if unauthorized.",
        evidence: "DST  10.10.2.14:22 (OpenSSH 9.6)\nFAIL 184 attempts in 3m 05s\nUSER root, admin, deploy, svc_backup",
        timeline: [
          { time: minsAgo(23), text: "Brute-force threshold crossed (60 failures/min).", alert: true }
        ],
        notes: []
      },
      {
        id: "NW-2406",
        timestamp: minsAgo(38),
        severity: "high",
        sourceIp: "10.40.2.9",
        sourceHost: "lobby-cam-09",
        destIp: "10.10.2.14",
        destHost: "auth-srv-01",
        destPort: 445,
        protocol: "SMB",
        detectionType: "Lateral Movement",
        glossaryKey: "lateralMovement",
        status: "open",
        sensor: "demo-core-sensor-02",
        deviceId: "dev-iot-09",
        mitreTactic: "Lateral Movement",
        mitreId: "T1021.002",
        signature: "NW-DEMO Cross-VLAN SMB Probe From IoT Segment",
        confidence: 86,
        bytesTransferred: 124000,
        packets: 1420,
        summary: "IoT security camera attempted repeated SMB (TCP/445) connections into the Core Servers subnet, violating segmentation policy.",
        recommendation: "Block East-West SMB from VLAN 40, inspect camera firmware version, and rotate local device credentials.",
        evidence: "SRC  10.40.2.9 (VLAN 40 — IoT)\nDST  10.10.2.14:445, 10.10.4.22:445, 10.10.6.50:445\nRESULT TCP RST / Dropped by ACL",
        timeline: [
          { time: minsAgo(38), text: "Blocked cross-VLAN SMB attempt logged on core-sw-01.", alert: true }
        ],
        notes: []
      },
      {
        id: "NW-2405",
        timestamp: minsAgo(55),
        severity: "high",
        sourceIp: "203.0.113.19",
        sourceHost: "scanner-ext",
        destIp: "10.20.1.18",
        destHost: "app-web-02",
        destPort: 443,
        protocol: "HTTPS",
        detectionType: "C2 Beacon",
        glossaryKey: "c2Beacon",
        status: "investigating",
        sensor: "demo-edge-sensor-01",
        deviceId: "dev-srv-web",
        mitreTactic: "Command & Control",
        mitreId: "T1071.001",
        signature: "NW-DEMO Periodic Low-Jitter HTTPS Callback Pattern",
        confidence: 78,
        bytesTransferred: 420000,
        packets: 2150,
        summary: "Regular 60-second outbound TLS handshakes with consistent 1.8 KB payload size observed from DMZ API host.",
        recommendation: "Compare destination certificate and cron jobs on app-web-02 to distinguish legitimate health check from unauthorized beacon.",
        evidence: "INTERVAL mean=60.1s jitter=0.4s\nPAYLOAD  1,840 bytes ± 24 bytes\nSAMPLES  24 consecutive callbacks",
        timeline: [
          { time: minsAgo(55), text: "Periodicity detector flagged low-jitter callback series.", alert: true },
          { time: minsAgo(40), text: "Assigned to SOC Tier-2 review.", alert: false }
        ],
        notes: []
      },
      {
        id: "NW-2404",
        timestamp: minsAgo(78),
        severity: "medium",
        sourceIp: "198.51.100.88",
        sourceHost: "external-host",
        destIp: "10.20.1.18",
        destHost: "app-web-02",
        destPort: 8443,
        protocol: "TCP",
        detectionType: "Port Scan",
        glossaryKey: "portScan",
        status: "open",
        sensor: "demo-edge-sensor-01",
        deviceId: "dev-srv-web",
        mitreTactic: "Discovery",
        mitreId: "T1046",
        signature: "ET-DEMO Horizontal/Vertical SYN Sweep Detected",
        confidence: 91,
        bytesTransferred: 64000,
        packets: 1290,
        summary: "External scanner swept 1,024 TCP ports across the DMZ host in under 15 seconds. No unexpected ports responded.",
        recommendation: "Confirm DMZ perimeter rules expose only TCP/443 and monitor for follow-up HTTP exploitation probes.",
        evidence: "FLAGS SYN-only sweep\nPORTS 21, 22, 80, 443, 3306, 5432, 6379, 8080, 8443 (+1015 more)\nOPEN  443/tcp only",
        timeline: [
          { time: minsAgo(78), text: "SYN sweep detected against app-web-02.", alert: true }
        ],
        notes: []
      },
      {
        id: "NW-2403",
        timestamp: minsAgo(112),
        severity: "medium",
        sourceIp: "10.30.5.42",
        sourceHost: "fin-ws-042",
        destIp: "192.0.2.64",
        destHost: "legacy-vendor.example",
        destPort: 443,
        protocol: "TLS",
        detectionType: "TLS Policy Violation",
        glossaryKey: "protocol",
        status: "investigating",
        sensor: "demo-core-sensor-02",
        deviceId: "dev-ws-042",
        mitreTactic: "Defense Evasion",
        mitreId: "T1573",
        signature: "NW-DEMO Deprecated TLS 1.0 Handshake Attempt",
        confidence: 74,
        bytesTransferred: 185000,
        packets: 420,
        summary: "Finance workstation attempted connection to an external vendor endpoint negotiating deprecated TLS 1.0.",
        recommendation: "Verify vendor portal security status and advise user to use the approved TLS 1.3 gateway.",
        evidence: "VERSION TLSv1.0 (deprecated)\nCIPHER  TLS_RSA_WITH_AES_128_CBC_SHA\nACTION  Flagged for review",
        timeline: [
          { time: minsAgo(112), text: "Deprecated cipher alert generated.", alert: false }
        ],
        notes: []
      },
      {
        id: "NW-2402",
        timestamp: minsAgo(156),
        severity: "low",
        sourceIp: "10.0.0.1",
        sourceHost: "edge-fw-01",
        destIp: "198.51.100.12",
        destHost: "ntp-pool.example",
        destPort: 123,
        protocol: "UDP",
        detectionType: "Policy Warning",
        glossaryKey: "baseline",
        status: "resolved",
        sensor: "demo-edge-sensor-01",
        deviceId: "dev-fw-01",
        mitreTactic: "Discovery",
        mitreId: "T1082",
        signature: "NW-DEMO Non-Primary NTP Upstream Queried",
        confidence: 65,
        bytesTransferred: 4800,
        packets: 62,
        summary: "Firewall briefly queried a secondary fallback NTP pool after a transient timeout on primary internal clock.",
        recommendation: "No threat detected. Keep secondary NTP peer listed in change documentation.",
        evidence: "NTPv4 client mode\nRTT 41ms, offset +0.003s",
        timeline: [
          { time: minsAgo(156), text: "Fallback NTP query recorded.", alert: false },
          { time: minsAgo(130), text: "Verified benign and marked Resolved by NetOps.", alert: false }
        ],
        notes: [
          { author: "NetOps Bot", time: minsAgo(130), text: "Primary NTP recovered in 4 minutes." }
        ]
      },
      {
        id: "NW-2401",
        timestamp: minsAgo(205),
        severity: "medium",
        sourceIp: "10.10.6.50",
        sourceHost: "backup-nas-01",
        destIp: "10.10.4.22",
        destHost: "prod-db-01",
        destPort: 5432,
        protocol: "TCP",
        detectionType: "Baseline Deviation",
        glossaryKey: "baseline",
        status: "resolved",
        sensor: "demo-core-sensor-02",
        deviceId: "dev-srv-bak",
        mitreTactic: "Collection",
        mitreId: "T1005",
        signature: "NW-DEMO Off-Schedule Replication Throughput Spike",
        confidence: 71,
        bytesTransferred: 2150000000,
        packets: 1580000,
        summary: "Snapshot replication ran 35 minutes earlier than usual after a manual maintenance trigger.",
        recommendation: "Update maintenance calendar exception if rescheduling becomes permanent.",
        evidence: "THROUGHPUT 312 Mbps sustained for 9m\nEXPECTED   Scheduled at 02:00 UTC",
        timeline: [
          { time: minsAgo(205), text: "Throughput exceeded baseline envelope.", alert: true },
          { time: minsAgo(180), text: "Confirmed against change ticket CHG-8841 and resolved.", alert: false }
        ],
        notes: []
      },
      {
        id: "NW-2400",
        timestamp: minsAgo(280),
        severity: "low",
        sourceIp: "203.0.113.204",
        sourceHost: "external-host",
        destIp: "10.0.0.1",
        destHost: "edge-fw-01",
        destPort: 0,
        protocol: "ICMP",
        detectionType: "ICMP Sweep",
        glossaryKey: "portScan",
        status: "dismissed",
        sensor: "demo-edge-sensor-01",
        deviceId: "dev-fw-01",
        mitreTactic: "Reconnaissance",
        mitreId: "T1595.001",
        signature: "ET-DEMO External Ping Sweep Dropped",
        confidence: 62,
        bytesTransferred: 12000,
        packets: 180,
        summary: "Routine internet background ICMP echo requests dropped cleanly at perimeter interface.",
        recommendation: "No action required; perimeter drop rule working as intended.",
        evidence: "TYPE 8 (Echo Request) x180\nDROP 100% dropped by edge-fw-01",
        timeline: [
          { time: minsAgo(280), text: "ICMP sweep dropped.", alert: false },
          { time: minsAgo(240), text: "Dismissed as internet background noise.", alert: false }
        ],
        notes: []
      },
      {
        id: "NW-2399",
        timestamp: minsAgo(360),
        severity: "high",
        sourceIp: "192.0.2.88",
        sourceHost: "external-host",
        destIp: "10.10.2.14",
        destHost: "auth-srv-01",
        destPort: 443,
        protocol: "HTTPS",
        detectionType: "Credential Stuffing",
        glossaryKey: "bruteForce",
        status: "resolved",
        sensor: "demo-edge-sensor-01",
        deviceId: "dev-srv-auth",
        mitreTactic: "Credential Access",
        mitreId: "T1110.004",
        signature: "NW-DEMO Distributed POST /oauth/token Burst",
        confidence: 88,
        bytesTransferred: 4800000,
        packets: 19400,
        summary: "Short burst of automated login POST requests against the SSO endpoint. All requests lacked valid MFA tokens.",
        recommendation: "Keep rate limiting enabled and monitor repeated ASNs.",
        evidence: "PATH POST /oauth/token (412 req / 2m)\nHTTP 401: 409 | 429: 3 | 200: 0",
        timeline: [
          { time: minsAgo(360), text: "Auth failure spike detected on /oauth/token.", alert: true },
          { time: minsAgo(325), text: "Edge rate limit engaged; resolved with zero successful logins.", alert: false }
        ],
        notes: []
      },
      {
        id: "NW-2398",
        timestamp: minsAgo(490),
        severity: "low",
        sourceIp: "10.30.5.104",
        sourceHost: "eng-laptop-104",
        destIp: "10.10.2.14",
        destHost: "auth-srv-01",
        destPort: 53,
        protocol: "DNS",
        detectionType: "Unknown Domain Query",
        glossaryKey: "dnsTunneling",
        status: "resolved",
        sensor: "demo-ids-sensor-01",
        deviceId: "dev-ws-104",
        mitreTactic: "Command & Control",
        mitreId: "T1071.004",
        signature: "NW-DEMO First-Seen Newly Registered Domain",
        confidence: 58,
        bytesTransferred: 21000,
        packets: 112,
        summary: "Endpoint resolved a domain registered less than 24 hours earlier. Correlated later with alert NW-2409.",
        recommendation: "Cross-reference with NW-2409 during host triage.",
        evidence: "DOMAIN cdn-sync-update.example (age: 18h)\nFIRST SEEN on VLAN 30",
        timeline: [
          { time: minsAgo(490), text: "NRD lookup flagged for telemetry.", alert: false },
          { time: minsAgo(440), text: "Closed initially; later referenced in NW-2409.", alert: false }
        ],
        notes: []
      }
    ];
  }

  // Deterministic pseudo-random helper for smooth realistic traffic charts
  function seededNoise(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function generateTrafficSeries(range) {
    const configs = {
      "15m": { points: 30, stepMins: 0.5, labelFmt: "time", baseIn: 420, baseOut: 270, spikeIdx: [19, 25], alertNotes: { 19: "NW-2407 SSH Burst", 25: "NW-2409 DNS Spike" } },
      "1h":  { points: 30, stepMins: 2,   labelFmt: "time", baseIn: 460, baseOut: 295, spikeIdx: [12, 23, 27], alertNotes: { 12: "NW-2406 SMB Probe", 23: "NW-2408 Bulk TLS", 27: "NW-2409 DNS Spike" } },
      "6h":  { points: 36, stepMins: 10,  labelFmt: "time", baseIn: 510, baseOut: 320, spikeIdx: [9, 24, 33], alertNotes: { 9: "NW-2401 Backup Spike", 24: "NW-2405 Beacon Check", 33: "NW-2408 Bulk TLS" } },
      "24h": { points: 24, stepMins: 60,  labelFmt: "hour", baseIn: 480, baseOut: 300, spikeIdx: [6, 15, 22], alertNotes: { 6: "NW-2399 Auth Burst", 15: "NW-2401 Replication", 22: "NW-2408 Bulk TLS" } },
      "7d":  { points: 28, stepMins: 360, labelFmt: "day",  baseIn: 520, baseOut: 340, spikeIdx: [8, 17, 26], alertNotes: { 8: "Weekly Patch Sync", 17: "Port Scan Wave", 26: "NW-2408 / NW-2409" } }
    };

    const cfg = configs[range] || configs["1h"];
    const now = Date.now();
    const series = [];

    for (let i = 0; i < cfg.points; i++) {
      const ts = new Date(now - (cfg.points - 1 - i) * cfg.stepMins * 60 * 1000);
      const wave = Math.sin((i / cfg.points) * Math.PI * 2.2) * 85;
      const n1 = (seededNoise(i + cfg.points * 3) - 0.5) * 90;
      const n2 = (seededNoise(i + cfg.points * 7) - 0.5) * 65;

      const isSpike = cfg.spikeIdx.includes(i);
      const spikeIn = isSpike ? 185 + seededNoise(i + 11) * 95 : 0;
      const spikeOut = isSpike ? 140 + seededNoise(i + 17) * 110 : 0;

      const inbound = Math.max(95, Math.round((cfg.baseIn + wave + n1 + spikeIn) * 10) / 10);
      const outbound = Math.max(60, Math.round((cfg.baseOut + wave * 0.65 + n2 + spikeOut) * 10) / 10);
      const baseline = Math.round((cfg.baseIn + wave * 0.72 + 120) * 10) / 10;

      let label = "";
      if (cfg.labelFmt === "day") {
        label = ts.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      } else {
        label = ts.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
      }

      const fullTime = cfg.labelFmt === "day"
        ? ts.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })
        : label;

      series.push({
        label,
        fullTime,
        inbound,
        outbound,
        baseline,
        packetsPerSec: Math.round((inbound + outbound) * 38),
        alertNote: cfg.alertNotes[i] || null
      });
    }

    return series;
  }

  function createProtocolStats(range) {
    const mult = { "15m": 0.25, "1h": 1, "6h": 5.6, "24h": 21.4, "7d": 138 }[range] || 1;
    return [
      { name: "HTTPS / TLS", pct: 58, gb: +(18.4 * mult).toFixed(1), color: "#2dd4bf" },
      { name: "Database / SQL", pct: 16, gb: +(5.1 * mult).toFixed(1), color: "#38bdf8" },
      { name: "DNS", pct: 10, gb: +(3.2 * mult).toFixed(1), color: "#0ea5e9" },
      { name: "SSH / Admin", pct: 7, gb: +(2.2 * mult).toFixed(1), color: "#64748b" },
      { name: "SMB / File", pct: 5, gb: +(1.6 * mult).toFixed(1), color: "#f59e0b" },
      { name: "ICMP / Other", pct: 4, gb: +(1.2 * mult).toFixed(1), color: "#475569" }
    ];
  }

  function createTopTalkers() {
    return [
      { ip: "10.0.0.2", host: "core-sw-01", flows: 14820, bytesGb: 41.8, direction: "Bidirectional", risk: "low" },
      { ip: "10.10.6.50", host: "backup-nas-01", flows: 8410, bytesGb: 26.4, direction: "Inbound", risk: "low" },
      { ip: "10.10.4.22", host: "prod-db-01", flows: 6290, bytesGb: 19.2, direction: "Outbound", risk: "critical" },
      { ip: "10.20.1.18", host: "app-web-02", flows: 11240, bytesGb: 14.7, direction: "Bidirectional", risk: "high" },
      { ip: "10.10.2.14", host: "auth-srv-01", flows: 7850, bytesGb: 8.3, direction: "Inbound", risk: "high" },
      { ip: "10.30.5.104", host: "eng-laptop-104", flows: 3190, bytesGb: 2.1, direction: "Outbound", risk: "critical" }
    ];
  }

  function createSampleFlows() {
    return [
      { time: minsAgo(1), src: "10.30.5.104:55120", dst: "198.51.100.44:53", proto: "DNS", bytes: "4.8 KB", action: "Quarantined", suspicious: true, note: "High-entropy TXT query" },
      { time: minsAgo(2), src: "10.10.4.22:51422", dst: "203.0.113.77:443", proto: "HTTPS", bytes: "18.2 MB", action: "Flagged", suspicious: true, note: "Bulk egress outside backup schedule" },
      { time: minsAgo(3), src: "10.10.6.50:445", dst: "10.10.4.22:49811", proto: "SMB", bytes: "92.4 MB", action: "Allowed", suspicious: false, note: "Scheduled snapshot sync" },
      { time: minsAgo(4), src: "192.0.2.155:44102", dst: "10.10.2.14:22", proto: "SSH", bytes: "28.1 KB", action: "Rate Limited", suspicious: true, note: "Failed password login" },
      { time: minsAgo(5), src: "10.30.5.42:58214", dst: "198.51.100.25:443", proto: "HTTPS", bytes: "412 KB", action: "Allowed", suspicious: false, note: "Standard SaaS traffic" },
      { time: minsAgo(7), src: "10.40.2.9:49011", dst: "10.10.2.14:445", proto: "SMB", bytes: "6.4 KB", action: "Blocked", suspicious: true, note: "Cross-VLAN ACL violation" },
      { time: minsAgo(9), src: "10.20.1.18:443", dst: "203.0.113.19:443", proto: "HTTPS", bytes: "1.8 KB", action: "Flagged", suspicious: true, note: "Periodic 60s callback" },
      { time: minsAgo(11), src: "10.0.0.1:123", dst: "198.51.100.12:123", proto: "DNS", bytes: "320 B", action: "Allowed", suspicious: false, note: "Control lookup" },
      { time: minsAgo(13), src: "198.51.100.88:50921", dst: "10.20.1.18:8443", proto: "TCP", bytes: "1.2 KB", action: "Dropped", suspicious: true, note: "SYN port probe" },
      { time: minsAgo(16), src: "10.20.1.18:54210", dst: "10.10.4.22:5432", proto: "TCP", bytes: "6.9 MB", action: "Allowed", suspicious: false, note: "App-to-DB query pool" }
    ];
  }

  function createSeedNotifications() {
    return [
      { id: "n1", alertId: "NW-2409", severity: "critical", title: "DNS Tunneling detected", desc: "eng-laptop-104 → 198.51.100.44", time: minsAgo(6), unread: true },
      { id: "n2", alertId: "NW-2408", severity: "critical", title: "Bulk outbound TLS anomaly", desc: "prod-db-01 → 203.0.113.77 (482 MB)", time: minsAgo(14), unread: true },
      { id: "n3", alertId: "NW-2407", severity: "high", title: "SSH Brute Force burst", desc: "192.0.2.155 → auth-srv-01 (184 fails)", time: minsAgo(23), unread: true },
      { id: "n4", alertId: "NW-2406", severity: "high", title: "Cross-VLAN SMB attempt blocked", desc: "lobby-cam-09 → auth-srv-01", time: minsAgo(38), unread: false }
    ];
  }

  NW.Data = {
    createSeedDevices,
    createSeedAlerts,
    generateTrafficSeries,
    createProtocolStats,
    createTopTalkers,
    createSampleFlows,
    createSeedNotifications
  };
})(window.NetWatch);
