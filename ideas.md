# APC CSM Dashboard — Design Brief

## Three Approaches Considered

**1. Command Centre** — Military-grade dark UI, dense data tables, monospace type. Probability: 0.04
**2. Clinical White** — Hospital-clean whites, pastel status chips, minimal chrome. Probability: 0.03
**3. Warm Operations** — Chosen. Probability: 0.07

---

## Chosen Approach: Warm Operations

**Design Movement:** Modern internal tool meets premium SaaS — think Linear meets Notion. Warm off-white base, not cold grey. Purposeful, not decorative.

**Core Principles:**
- Information density without cognitive overload — every pixel earns its place
- Status is communicated instantly through colour, not text alone
- The daily view is the hero — CSMs should know what to do in 10 seconds
- Confidence through clarity — no ambiguity in what a number means

**Color Philosophy:**
- Base: warm off-white `oklch(0.98 0.005 80)` — not clinical white, not grey
- Sidebar: deep charcoal `oklch(0.14 0.01 250)` — grounds the layout
- Churn Red: `oklch(0.58 0.22 25)` — urgent but not alarming
- Ascension Green: `oklch(0.62 0.18 145)` — earned, not cheap
- Amber: `oklch(0.72 0.16 75)` — caution, not panic
- Primary accent: deep indigo `oklch(0.42 0.18 265)` — trust and authority

**Layout Paradigm:** Persistent left sidebar (tier/filter nav) + main content area. No top nav. The sidebar is the spine. Main area adapts: list view for daily triage, detail view for individual members.

**Signature Elements:**
- Circular engagement gauge (0–100%) per member — instantly readable
- Tier badge pill (T1–T5) with tier-specific colour
- Flag strip at top of daily view: Churn risks | Onboarding stalls | Ascension ready

**Interaction Philosophy:** Hover reveals detail. Click drills down. No modals for reading — only for writing. The dashboard should feel like it's always one step ahead of the CSM.

**Animation:** 150ms ease-out for state transitions. Gauge fills animate on load (600ms). Row hover: subtle left border accent slides in (100ms). No bounce, no spring — this is a work tool.

**Typography System:**
- Display/Headers: `DM Sans` 600–700 — warm, geometric, professional
- Body/Data: `Inter` 400–500 — maximum legibility for dense data
- Monospace (IDs, scores): `JetBrains Mono` — precision signals

**Brand Essence:** The single source of truth for client success. For CSMs who need to act, not analyse.
**Brand Voice:** Direct, confident, zero padding. "3 members need attention today." Not "Please review the following members who may require your attention."
**Signature Brand Color:** Deep indigo `oklch(0.42 0.18 265)`

## Style Decisions
- Dark sidebar, warm off-white main area
- Engagement score shown as circular gauge + percentage number
- Flags shown as coloured chips at the top of every view
- Member rows show: name, tier badge, engagement %, last activity, top flag, quick action
- Settings panel for global stall threshold (CSM-adjustable)
