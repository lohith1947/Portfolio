# Lohith Mudadla — SOC Analyst Portfolio PRD

**Status:** Current approved design direction  
**Audience:** SOC recruiters, security hiring managers, and technical peers  
**Format:** Single-page, responsive portfolio  
**Theme:** Dark editorial security with glass interactions

## 1. Product goal

Create a portfolio that communicates, within a short scan, that Lohith is a final-year Computer Science student with practical SOC-focused cybersecurity experience. The page should feel personal, credible, and hands-on—not like a generic developer template or a claim-heavy recruiter profile.

The site should foreground proof:

- Alert triage, log analysis, PCAP investigation, threat detection, and incident-response learning.
- A home SOC lab using Splunk, Kali Linux, Windows 7, VirtualBox, and Wireshark.
- OpenVPN traffic fingerprinting research/project work.
- Completed simulations, certifications, a one-month cybersecurity internship, CTF/lab practice, and projects.

## 2. Positioning and voice

### Primary positioning

**SOC analyst in training. Ready to investigate what matters.**

### Hero description

> Final-year Computer Science student at IIIT Jabalpur, building hands-on SOC skills across alert triage, log analysis, PCAP investigation, threat detection, and incident response.

### Voice rules

- Direct, practical, and specific.
- Security-focused without exaggeration.
- Use evidence and outcomes rather than broad claims.
- Avoid corporate phrases such as “passionate,” “results-driven,” or “industry-leading.”
- Keep technical language readable for a recruiter’s first scan.

## 3. Audience and success criteria

### Primary audience

1. SOC / security analyst recruiters.
2. Security hiring managers.
3. Security-minded peers and mentors.

### Success criteria

- A recruiter understands the target role and key evidence in under 20 seconds.
- The page immediately highlights the SOC lab, OpenVPN project, Redynox internship, LetsDefend certification, and skills.
- Certificates are presented as a curated credential trail, not as a cluttered badge wall.
- All project, credential, and personal-interest interactions work with hover and keyboard focus.
- Motion is disabled or reduced when `prefers-reduced-motion` is enabled.

## 4. Information architecture

The page is one scrollable narrative with a floating navigation bar.

| Navigation label | Section purpose |
| --- | --- |
| Overview | Introduce Lohith, his target role, and his strongest evidence. |
| SOC Lab | Show the home-lab environment and hands-on tools. |
| Case Files | Present projects as investigations with stack and outcome. |
| Credentials | Show internship, certifications, simulations, and achievements. |
| Beyond Security | Humanize Lohith through interests and learning habits. |
| Contact | Provide a clear, low-friction way to reach him. |

No code-comment prefixes (`//`) appear in headings, labels, or navigation.

## 5. Section specifications

### 5.1 Overview

**Purpose:** Establish role fit quickly.

**Content:**

- Headline: “SOC analyst in training. Ready to investigate what matters.”
- Hero description from Section 2.
- Circular hero portrait using `Resume_photo.jpg`.
- Primary call to action: `Explore the SOC Lab`.
- Secondary call to action: `View case files`.
- Proof strip: `LetsDefend SOC Analyst certified · 50+ alerts investigated · 100+ security challenges`.

### 5.2 SOC Lab

**Heading:** “Built in the lab.”

**Purpose:** Make practical learning visible.

**Content:**

- Splunk: log analysis, SIEM investigations, and alert triage.
- Kali Linux: attack and security-testing environment.
- Windows 7 VM: isolated malware-analysis target.
- Wireshark: PCAP capture and traffic investigation.
- CTF/lab practice: LetsDefend, TryHackMe, CyLabs, and OverTheWire.

**Interaction:** Each lab node is a glass card. Hover/focus reveals a short first-person note, such as “Splunk: where I chase logs.”

### 5.3 Security work and case files

**Heading:** “Security work, in progress.”

**Purpose:** Show applied work rather than a static project grid.

**Cards:**

1. **OpenVPN Traffic Fingerprinting using Python**
   - Detects OpenVPN traffic in PCAP files with opcode analysis, entropy analysis, and active server probing.
   - Validated through Wireshark packet analysis.
   - Stack: Python, Wireshark, PCAP analysis, networking.

2. **Creovo — Marketplace for Local Artisans**
   - Full-stack marketplace for local artisans to showcase and sell handmade products.
   - Stack: React, Express, PostgreSQL, Git/GitHub.

3. **AI-Integrated Smart Power Management Hub**
   - Modular architecture for multiple smart switches, designed for reliable offline operation and future expansion.
   - Stack: systems design, smart-device architecture.

4. **Career Advisor AI**
   - Active project with a Python backend and `POST /ask` API.
   - Presented as an in-progress iteration, not an overstated production system.

**Card interaction:**

- On hover or keyboard focus, the active card lifts 12px, scales subtly, gains a brighter glass edge, and reveals a concise “Why I made this” or “Evidence” panel.
- Non-active cards recede slightly.
- Keyboard focus reproduces the hover state.
- Reduced-motion mode preserves the visible detail without movement.

### 5.4 Skills evidence

**Heading:** “Tools I use to investigate.”

Do not display a generic technology-logo wall. Present skills in grouped evidence cards:

| Focus | Skills |
| --- | --- |
| Operating systems | Kali Linux, Ubuntu, Windows |
| Programming | Python, C, C++ |
| Security practice | Threat detection, log analysis, malware analysis, incident response, web application security, OpenVPN fingerprinting |
| Networking | TCP/IP, DNS, DHCP, HTTP/HTTPS, SSH, PCAP analysis |
| Tools | Splunk, VirtualBox, Wireshark, Burp Suite, Nmap |
| Data and delivery | PostgreSQL, MongoDB, Git, GitHub |
| Web development | HTML5, CSS3, React, Express |

### 5.5 Credentials and experience

**Heading:** “Proof of practice.”

**Featured experience card:**

- **Cybersecurity Intern · Redynox**
- One-month cybersecurity internship: **21 June 2025 – 20 July 2025**.
- Certificate issued: **21 July 2025**.
- Display the Redynox certificate in a glass document frame with accessible zoom/detail affordance.

**Credential gallery:**

| Credential | Verified detail |
| --- | --- |
| LetsDefend SOC Analyst Learning Path | Certified 16 July 2026; practical SOC analyst work including alert investigation. |
| MasterCard Cybersecurity Job Simulation · Forage | Completed 18 May 2024; phishing-email simulation design and result interpretation. |
| Tata Cybersecurity Analyst Job Simulation · Forage | Completed 27 March 2024; IAM fundamentals, IAM strategy assessment, custom IAM solutions, and platform integration. |
| YBI AI and Data Skills Internship Cum Certificate Program | Two-week program completed 18 June 2024. |
| Gen AI Exchange Hackathon · Google Cloud × Hack2Skill | Participated 14 January 2026 with a “Personalized Career and Skills Advisor” prototype. |
| Hack2Skill 72-Hour National Hackathon | Runner-up. |

**Credential interaction:** Cards lift gently on hover/focus and reveal date, issuer, and one concise practical takeaway. Security credentials appear first; AI/data credentials remain secondary.

### 5.6 Beyond Security

**Heading:** “Beyond security.”

**Purpose:** Show the person behind the security work without diluting the career focus.

**Content cards:**

- Badminton and cricket — active reset.
- Chess and carrom — strategy away from the terminal.
- Story-mode and competitive gaming — curiosity and focus in different modes.

**Interaction:** Each glass card rises subtly and exposes a small human detail on hover/focus. Keep language natural and short.

### 5.7 Current focus

**Heading:** “What I’m sharpening now.”

Show a concise log-style list:

- Building depth in SOC alert triage and log investigation.
- Continuing PCAP and network-traffic analysis.
- Working on Career Advisor AI.
- Completing security labs and CTF challenges.
- Open to entry-level SOC analyst, security analyst, and security engineering opportunities.

### 5.8 Contact

**Heading:** “Let’s talk security.”

**Content:**

- Email: `mudadlalohith@gmail.com`.
- GitHub: `github.com/lohith1947`.
- LinkedIn link, once confirmed.
- Closing line: “Especially if there’s an alert, a log, or a packet capture worth investigating.”

## 6. Visual design system

### Theme

- Default: dark midnight editorial security.
- Background: `#080D18`.
- Surfaces: low-opacity glass with backdrop blur.
- Primary text: `#F6F7FB`.
- Muted text: `#A5ADBD`.
- Technical green: `#93F5B3`.
- Milestone amber: `#FFC978`.
- Call-to-action coral: `#FF7AA7`.
- Atmospheric violet: `#BBA7FF`.

### Typography

| Role | Font | Use |
| --- | --- | --- |
| Editorial headlines | DM Serif Display | Hero and large section headings |
| Body and descriptions | Manrope | Recruiter-friendly scanning and content |
| Navigation | Space Grotesk, 13px/600 | Floating navigation labels |
| Technical labels | JetBrains Mono | Tags, evidence, dates, and log lines |

### Glass language

- Translucent midnight surfaces with 1px hairlines.
- Soft backdrop blur and a restrained ambient glow.
- Bright edge reflection appears only on hover/focus.
- Never use opaque dashboard-style cards or excessive neon.

## 7. Navigation and interaction requirements

### Floating top bar

- Fixed or sticky floating glass bar with `Overview`, `SOC Lab`, `Case Files`, `Credentials`, `Beyond Security`, and `Contact`.
- Space Grotesk 13px/600 desktop labels; 12px/600 on compact layouts.
- Active-section indicator follows scroll position.
- Each link has a clear hover and keyboard-focus state.
- Mobile view may use a compact menu, but all sections remain reachable.

### Motion

- Use gentle ease-out transitions (approximately 250–350ms for hover, 500–600ms for section reveal).
- No bouncing, rapid flicker, or “hacker movie” effects.
- Respect `prefers-reduced-motion`; remove movement while keeping every detail accessible.

## 8. Assets

| Asset | Intended use |
| --- | --- |
| `Resume_photo.jpg` | Hero portrait |
| LetsDefend_SOC.png | Featured LetsDefend credential |
| `Redynox.pdf` | Featured internship certificate |
| `MASTER CARD (cyber simulation).pdf` | MasterCard/Forage credential |
| `TATA CS COURSE(IAM).pdf` | Tata/Forage IAM credential |
| `YBI (AI and Data skills).pdf` | YBI credential |
| `GEN AI.jpeg` | Gen AI Exchange Hackathon credential |

## 9. Accessibility and performance

- Semantic page landmarks and descriptive image alt text.
- All hover content available by keyboard focus.
- Visible focus indicators with sufficient contrast.
- WCAG AA text contrast target.
- Lazy-load certificate/document previews below the fold.
- Avoid autoplay, sound, and high-cost visual effects.

## 10. Out of scope for this version

- Blog or writeup pages.
- Certificate verification API integration.
- Live GitHub activity feed.
- Resume download until the final PDF is confirmed.
- CMS, authentication, or contact form backend.

## 11. Acceptance checklist

- [ ] No `//` prefixes remain in the UI.
- [ ] The hero positions Lohith for SOC/security analyst roles.
- [ ] The SOC lab and OpenVPN fingerprinting work are visible without excessive scrolling.
- [ ] All four project cards have the specified glass hover/focus lift.
- [ ] Redynox is presented as a one-month cybersecurity internship with correct dates.
- [ ] All five supplied credentials are included with correct issuer/date/detail.
- [ ] Navigation labels and the “Beyond Security” section replace older labels.
- [ ] Hover effects remain accessible with keyboard and reduced-motion settings.
- [ ] Page feels human, focused, and original—not like a SaaS template or copied reference portfolio.
