/* NetWatch Concise Security Term Glossary (Tooltips) */
window.NetWatch = window.NetWatch || {};

window.NetWatch.GLOSSARY = {
  ids: {
    term: "IDS (Intrusion Detection System)",
    def: "Monitors network traffic for suspicious patterns, known attack signatures, or unusual behavior and raises alerts without blocking traffic by default."
  },
  baseline: {
    term: "Anomaly Baseline",
    def: "Expected normal throughput derived from historical patterns. Sustained spikes above this line may indicate scans, floods, or data transfers."
  },
  portScan: {
    term: "Port Scan",
    def: "Probing many network ports on a host to discover open services or software versions—often an early reconnaissance step."
  },
  bruteForce: {
    term: "Brute Force",
    def: "Repeated automated login attempts using guessed or leaked credentials against services like SSH, RDP, or web portals."
  },
  dnsTunneling: {
    term: "DNS Tunneling",
    def: "Hiding commands or stolen data inside encoded DNS lookup queries to slip past firewalls that normally allow DNS."
  },
  c2Beacon: {
    term: "C2 Beacon",
    def: "Regular, periodic check-ins from a potentially compromised host to an external command-and-control (C2) server."
  },
  lateralMovement: {
    term: "Lateral Movement",
    def: "Techniques an intruder uses to spread from one internal system to others inside the network after gaining initial access."
  },
  exfiltration: {
    term: "Data Exfiltration",
    def: "Unauthorized outbound transfer of sensitive files or database records from inside the network to an external destination."
  },
  mitre: {
    term: "MITRE ATT&CK",
    def: "A standard framework categorizing common adversary tactics (goals) and techniques (methods) to help analysts triage threats."
  },
  vlan: {
    term: "VLAN (Virtual LAN)",
    def: "A logically isolated network segment used to separate servers, workstations, guests, and IoT devices to limit blast radius."
  },
  quarantine: {
    term: "Quarantine",
    def: "Placing a suspected device in an isolated network policy so it cannot communicate laterally while being investigated."
  },
  protocol: {
    term: "Protocol",
    def: "The network communication standard used by a flow (e.g., HTTPS/TLS for encrypted web traffic, SMB for file sharing, DNS for name lookup)."
  },
  networkStatus: {
    term: "Network Status",
    def: "Overall risk posture calculated from open Critical and High alerts in the current view (Nominal, Guarded, or Elevated Risk)."
  },
  topTalkers: {
    term: "Top Talkers",
    def: "Hosts generating the highest volume of network traffic or flow connections during the selected time window."
  }
};
