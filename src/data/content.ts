/* =========================================================
   Personal portfolio content — single source of truth.
   All figures and links come directly from the résumé and
   published project repositories.
   ========================================================= */

export type ProfileLinkId = 'github' | 'linkedin' | 'email' | 'letsdefend' | 'cylab';

export interface ProfileLink {
  id: ProfileLinkId;
  label: string;
  handle: string;
  href: string;
  external: boolean;
}

export interface Profile {
  name: string;
  role: string;
  status: string;
  summary: string;
  location: string;
  email: string;
  links: ProfileLink[];
  resume: string;
  resumePreview: string;
}

export type VisualKey = 'promptshield' | 'openvpn' | 'sentinel' | 'creovo';

export interface ProjectLink {
  kind: 'github' | 'chrome';
  label: string;
  href: string;
}

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface Tradeoff {
  title: string;
  body: string;
}

export interface Project {
  slug: string;
  name: string;
  year: string;
  category: string;
  role: string;
  outcome: string;
  summary: string;
  problem: string;
  approach: string;
  edge: string;
  tradeoffs: Tradeoff[];
  metrics: ProjectMetric[];
  stack: string[];
  links: ProjectLink[];
  visual: VisualKey;
}

export interface ExperienceItem {
  label: string;
  role: string;
  org: string;
  impact: string;
  tier: 'major' | 'standard';
}

export type PillarIcon = 'security' | 'systems' | 'interface';

export interface Pillar {
  id: PillarIcon;
  title: string;
  description: string;
  keywords: string[];
}

export interface Credential {
  id: string;
  title: string;
  issuer: string;
  year: string;
  date: string;
  description: string;
  image: string | null;
  imageAlt: string;
  href: string | null;
  hrefLabel: string | null;
  tier: 'experience' | 'major' | 'standard';
  badge?: string;
}

export const profile: Profile = {
  name: 'Lohith Mudadla',
  role: 'Software engineer & security researcher',
  status: 'Open to opportunities',
  summary:
    'Computer science student at IIITDM Jabalpur working across software development, network forensics, and applied machine learning. I focus on the edges where prompts leak, flows drift, and schemas break.',
  location: 'Jabalpur, India',
  email: 'mudadlalohith@gmail.com',
  links: [
    {
      id: 'github',
      label: 'GitHub',
      handle: 'github.com/lohith1947',
      href: 'https://github.com/lohith1947',
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/lohith-mudadla',
      href: 'https://www.linkedin.com/in/lohith-mudadla-0534a7300/',
      external: true,
    },
    {
      id: 'email',
      label: 'Email',
      handle: 'mudadlalohith@gmail.com',
      href: 'mailto:mudadlalohith@gmail.com',
      external: false,
    },
    {
      id: 'letsdefend',
      label: 'LetsDefend',
      handle: 'Lohith399',
      href: 'https://app.letsdefend.io/user/Lohith399',
      external: true,
    },
    {
      id: 'cylab',
      label: 'CyLab',
      handle: 'Lohith_167',
      href: 'https://learn.cylabacademy.org/users/Lohith_167',
      external: true,
    },
  ],
  resume: '/assets/lohith-mudadla-resume.pdf',
  resumePreview: '/assets/resume-page.webp',
};

export const navItems = [
  { id: 'work', label: 'Work' },
  { id: 'capabilities', label: 'Approach' },
  { id: 'record', label: 'Record' },
  { id: 'contact', label: 'Contact' },
];

export interface ProofHighlight {
  value: string;
  label: string;
  detail: string;
}

export const proofHighlights: ProofHighlight[] = [
  {
    value: '15',
    label: 'AI interfaces protected',
    detail: 'PromptShield · Chrome Web Store',
  },
  {
    value: '200+',
    label: 'Automated IDS tests',
    detail: 'Sentinel 5-stage pipeline',
  },
  {
    value: '100+',
    label: 'Hands-on security labs',
    detail: '50+ Splunk SIEM alerts triaged',
  },
  {
    value: 'Runner-up',
    label: 'Gen AI Exchange Hackathon',
    detail: 'Google Cloud × Hack2Skill',
  },
];

export const projects: Project[] = [
  {
    slug: 'promptshield',
    name: 'PromptShield',
    year: '2026',
    category: 'AI privacy · Browser extension',
    role: 'Design & engineering',
    outcome: 'Published on Chrome Web Store — protects 15 AI chat interfaces completely locally.',
    summary:
      'A local-first Chrome extension that intercepts sensitive strings before they leave the browser into an AI chat. Passwords, API keys, card numbers, and SSNs are caught inside the active composer with zero servers in the scan path.',
    problem:
      'Engineers and analysts routinely paste .env snippets, API keys, and customer records into browser-based AI chats. Once submitted, those strings leave the client immediately with no warning from the UI.',
    approach:
      'A Manifest V3 extension runs a local detection engine directly over the active composer and intercepts submission. Secrets are matched using pattern rules, Luhn card validation, and private-IP filtering, letting the writer block, mask and send, or proceed.',
    edge:
      'Modern chat interfaces keep hidden or stale composer textareas in the DOM. The interceptor locates the visible, active input node — otherwise the real prompt bypasses inspection.',
    tradeoffs: [
      {
        title: 'Local only, by design',
        body: 'Nothing is stored or transmitted, so protection works without an account, backend, or API key. The tradeoff is relying on deterministic local detectors instead of a remote LLM.',
      },
      {
        title: 'False positives are a product bug',
        body: 'Luhn validation on card numbers and private-IP filtering strip out obvious noise. A scanner that cries wolf on harmless numbers gets uninstalled in a day.',
      },
      {
        title: 'Framework-safe DOM writes',
        body: 'Masking uses native textarea setters and execCommand so React and ProseMirror editors commit the redacted text cleanly, with re-triggered sends guarded by a state flag.',
      },
    ],
    metrics: [
      { value: '15', label: 'AI interfaces covered' },
      { value: '0', label: 'Servers in scan path' },
      { value: '3', label: 'User actions: block, mask, send' },
    ],
    stack: ['JavaScript', 'Chrome MV3', 'DOM Interception', 'Regex + Luhn', 'Go'],
    links: [
      {
        kind: 'chrome',
        label: 'Chrome Web Store',
        href: 'https://chromewebstore.google.com/detail/promptshield-ai-prompt-pr/fbilnaocjofkfklgekfffklliginlbnc',
      },
      {
        kind: 'github',
        label: 'GitHub Repository',
        href: 'https://github.com/lohith1947/promptshield',
      },
    ],
    visual: 'promptshield',
  },
  {
    slug: 'openvpn-fingerprinting',
    name: 'OpenVPN Fingerprinting',
    year: '2025',
    category: 'Network research · Packet analysis',
    role: 'Research & tooling',
    outcome: 'Three port-agnostic identification methods validated against labelled PCAP traces.',
    summary:
      'A packet-level study showing how OpenVPN tunnels can be identified by control-channel opcodes, payload entropy, and active probing rather than fragile port rules.',
    problem:
      'Port-based rules break the moment a tunnel moves to 443 or shares a path with HTTPS, gaming, or VoIP traffic. Any detector built on a single signature fails silently.',
    approach:
      'Three Python and Scapy methods were benchmarked against captured PCAPs containing OpenVPN sessions and negative baselines: control-channel opcode parsing, Shannon entropy of payloads, and active server probing.',
    edge:
      'HTTPS, QUIC, and media streams look equally random under entropy alone. Opcode transitions add strong corroborating evidence, though no single heuristic proves a tunnel.',
    tradeoffs: [
      {
        title: 'Combined signals over one heuristic',
        body: 'Entropy alone overlaps with ordinary encrypted traffic. Pairing passive traffic cues with an active probe keeps precision realistic.',
      },
      {
        title: 'Verified against Wireshark ground truth',
        body: 'Every verdict was cross-checked in Wireshark against labelled captures so performance reflects measured accuracy rather than plausible output.',
      },
      {
        title: 'Conservative scope',
        body: 'Results are framed as stronger identification, not universal detection. Overstating fingerprinting guarantees undermines security tooling.',
      },
    ],
    metrics: [
      { value: '3', label: 'Detection methods compared' },
      { value: '4', label: 'Handshake states traced' },
      { value: 'PCAP', label: 'Wireshark ground-truth validation' },
    ],
    stack: ['Python', 'Scapy', 'Wireshark', 'PCAP', 'NumPy', 'Pandas'],
    links: [
      {
        kind: 'github',
        label: 'GitHub Repository',
        href: 'https://github.com/lohith1947/OpenVPN-Fingerprinting',
      },
    ],
    visual: 'openvpn',
  },
  {
    slug: 'sentinel-nids',
    name: 'Sentinel',
    year: '2025',
    category: 'Detection systems · Machine learning',
    role: 'Systems & ML',
    outcome: 'Five-stage hybrid intrusion detector backed by 18 flow features and 200+ automated tests.',
    summary:
      'A modular network intrusion detection pipeline that aggregates packets into bidirectional flows, keeping behavioural rules authoritative while a Random Forest supplies analyst context.',
    problem:
      'Single-packet inspection misses multi-packet patterns like port scans and floods, while offline-trained ML models turn noisy on live LANs — flooding analysts with false alerts.',
    approach:
      'Captures or replays traffic into bidirectional flows, extracts 18 statistical features, and runs behavioural rules alongside a CICIDS2017-trained Random Forest. A correlator scores and deduplicates alerts into a live Streamlit SOC view.',
    edge:
      'Domain shift between benchmark CSVs and live Scapy traffic is real. When rules say benign and the model flags an attack, the verdict stays benign and the disagreement is logged.',
    tradeoffs: [
      {
        title: 'Behavioural rules stay authoritative',
        body: 'The ML model is strictly advisory. It provides analyst context and top-three class probabilities without raising standalone alerts.',
      },
      {
        title: 'Single shared feature schema',
        body: 'Training and live inference share the exact same 18-feature contract so live vectors never silently drift from training order.',
      },
      {
        title: 'Documented domain shift',
        body: 'Live Scapy flows exposed statistical gaps against CICIDS2017 CSVs, making live-flow retraining a documented core finding.',
      },
    ],
    metrics: [
      { value: '18', label: 'Statistical flow features' },
      { value: '5', label: 'Pipeline stages' },
      { value: '200+', label: 'Automated tests passing' },
    ],
    stack: ['Python', 'Scapy', 'scikit-learn', 'Random Forest', 'Streamlit', 'Pandas'],
    links: [
      {
        kind: 'github',
        label: 'GitHub Repository',
        href: 'https://github.com/lohith1947/nids',
      },
    ],
    visual: 'sentinel',
  },
  {
    slug: 'creovo',
    name: 'Creovo',
    year: '2025',
    category: 'Full-stack · Relational systems',
    role: 'Full-stack & schema',
    outcome: 'Normalized 6-table MySQL marketplace with foreign-key integrity and immutable order pricing.',
    summary:
      'An end-to-end marketplace connecting local artisans with buyers. Built with strict separation between seller inventory tools, buyer checkout flows, role-scoped server sessions, and purchase-time price snapshots.',
    problem:
      'Small artisans rarely have a storefront that cleanly separates inventory management from customer browsing, checkout, and verified reviews without tangling roles.',
    approach:
      'PHP and MySQL backed by a normalized 6-table schema, prepared queries at every boundary, server-side sessions, and role-scoped routes. Order items snapshot unit prices at checkout so catalog edits never rewrite order history.',
    edge:
      'Multi-table state changes — stock verification, order creation, and verified review gating — are where relational consistency is won or lost.',
    tradeoffs: [
      {
        title: 'Snapshot unit prices at checkout',
        body: 'Storing unit_price directly on order_items guarantees historical invoices stay accurate even after artisans update catalog prices.',
      },
      {
        title: 'Server sessions before tokens',
        body: 'Server-side sessions with role-scoped routes isolate artisan mutations from buyers cleanly without unnecessary auth infrastructure.',
      },
      {
        title: 'Explicit prepared-query boundaries',
        body: 'Every request handler validates inputs before hitting SQL — clear, boring boundaries beat fragile ORM abstractions in a compact codebase.',
      },
    ],
    metrics: [
      { value: '6', label: 'Normalized relational tables' },
      { value: 'FK', label: 'Enforced referential integrity' },
      { value: '100%', label: 'Prepared SQL query boundaries' },
    ],
    stack: ['PHP', 'MySQL', 'HTML5', 'CSS3', 'Relational Schema'],
    links: [],
    visual: 'creovo',
  },
];

export const pillars: Pillar[] = [
  {
    id: 'security',
    title: 'Security & Network Forensics',
    description:
      'Reconstructing incidents from raw packets, SIEM logs, and protocol handshakes — verifying signals against ground truth instead of trusting port numbers.',
    keywords: ['Splunk', 'Wireshark', 'Scapy', 'PCAP', 'Alert triage', 'Nmap'],
  },
  {
    id: 'systems',
    title: 'Software Development & Data Systems',
    description:
      'Designing normalized schemas, explicit API boundaries, and backend pipelines that remain predictable and auditable well after launch.',
    keywords: ['Python', 'C / C++', 'JavaScript', 'MySQL', 'PostgreSQL', 'Linux'],
  },
  {
    id: 'interface',
    title: 'Interface & Applied ML',
    description:
      'Building fast, accessible web interfaces and advisory machine-learning models that sharpen human judgment instead of drowning it in alerts.',
    keywords: ['React', 'TypeScript', 'GSAP', 'scikit-learn', 'Random Forest', 'Pandas'],
  },
];

export const experience: ExperienceItem[] = [
  {
    label: 'Education',
    role: 'B.Tech, Computer Science & Engineering',
    org: 'IIITDM Jabalpur',
    impact: 'Core focus in operating systems, computer networks, databases, and security engineering.',
    tier: 'major',
  },
  {
    label: 'Virtual Internship',
    role: 'Cybersecurity Intern (SOC)',
    org: 'Redynox',
    impact: 'Executed end-to-end SOC alert triage, escalation analysis, and continuous monitoring workflows.',
    tier: 'major',
  },
  {
    label: 'Hackathon',
    role: 'Runner-up — Gen AI Exchange Hackathon',
    org: 'Google Cloud × Hack2Skill',
    impact: 'Built a personalized career and skills advisor prototype in 72 hours, placing runner-up nationally.',
    tier: 'major',
  },
  {
    label: 'SOC Training',
    role: 'SOC Analyst Learning Path',
    org: 'LetsDefend',
    impact: 'Investigated 50+ simulated SIEM alerts in Splunk and completed 100+ hands-on security labs across LetsDefend, TryHackMe, CyLab, and OverTheWire.',
    tier: 'standard',
  },
  {
    label: 'Leadership',
    role: 'Domain Lead (Development) & Testing Lead',
    org: 'Fusion Portal, IIITDM Jabalpur',
    impact: 'Mentored 20+ junior developers across development and QA workstreams reaching 200+ students.',
    tier: 'standard',
  },
];

export const credentials: Credential[] = [
  {
    id: 'redynox',
    title: 'Cybersecurity Operations Internship',
    issuer: 'Redynox',
    year: '2025',
    date: '21 Jun – 20 Jul 2025',
    description:
      'Virtual security-operations internship covering alert triage, monitoring workflows, and SOC escalation practice.',
    image: '/assets/redynox-cert.webp',
    imageAlt: 'Redynox cybersecurity internship certificate for Lohith Mudadla',
    href: '/assets/redynox-internship.pdf',
    hrefLabel: 'Open PDF',
    tier: 'experience',
    badge: 'Virtual Internship · Experience',
  },
  {
    id: 'hack2skill',
    title: 'Gen AI Exchange Hackathon — Runner-up',
    issuer: 'Google Cloud × Hack2Skill',
    year: '2026',
    date: 'Issued 14 Jan 2026',
    description:
      'National 72-hour hackathon runner-up for building a personalized career and skills advisor prototype.',
    image: '/assets/hackathon-cert.webp',
    imageAlt: 'Gen AI Exchange Hackathon runner-up certificate from Google Cloud and Hack2Skill',
    href: null,
    hrefLabel: null,
    tier: 'major',
    badge: 'Hackathon Achievement',
  },
  {
    id: 'letsdefend',
    title: 'SOC Analyst Learning Path',
    issuer: 'LetsDefend',
    year: '2026',
    date: 'Certified 16 Jul 2026',
    description:
      'Hands-on SOC analyst certification covering alert investigation, SIEM log analysis, and triage workflows.',
    image: '/assets/letsdefend-cert.webp',
    imageAlt: 'LetsDefend SOC Analyst Learning Path certificate',
    href: 'https://app.letsdefend.io/user/Lohith399',
    hrefLabel: 'Verify profile',
    tier: 'major',
    badge: 'SOC Certification',
  },
  {
    id: 'ybi',
    title: 'AI & Data Skills Internship',
    issuer: 'YBI Foundation',
    year: '2024',
    date: '18 Jun 2024',
    description:
      'Two-week applied training and certificate program in AI fundamentals and data analysis.',
    image: null,
    imageAlt: 'YBI Foundation AI and Data Skills certificate',
    href: '/assets/ybi-ai-data.pdf',
    hrefLabel: 'Open PDF',
    tier: 'standard',
  },
  {
    id: 'mastercard',
    title: 'Cybersecurity Job Simulation',
    issuer: 'Mastercard · Forage',
    year: '2024',
    date: '18 May 2024',
    description:
      'Designed a phishing awareness simulation and interpreted results to identify human-risk signals.',
    image: null,
    imageAlt: 'Mastercard Cybersecurity Job Simulation certificate via Forage',
    href: '/assets/mastercard-simulation.pdf',
    hrefLabel: 'Open PDF',
    tier: 'standard',
  },
  {
    id: 'tata',
    title: 'Cybersecurity Analyst Job Simulation',
    issuer: 'Tata · Forage',
    year: '2024',
    date: '27 Mar 2024',
    description:
      'Identity and access management (IAM) fundamentals, strategy assessment, and platform integration.',
    image: null,
    imageAlt: 'Tata Cybersecurity Analyst Job Simulation certificate via Forage',
    href: '/assets/tata-iam-simulation.pdf',
    hrefLabel: 'Open PDF',
    tier: 'standard',
  },
];
