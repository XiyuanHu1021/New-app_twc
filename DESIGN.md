# Confined Space Entry App — Design Document

> **Purpose:** Build spec for Cursor to scaffold and implement a frontend-only, offline-capable mobile app that digitizes the Confined Space Entry workflow — aligned to **HSE L101** (*Safe work in confined spaces*, Confined Spaces Regulations 1997 ACOP), contractor requirements, ITP hold points, and entry checklist.
>
> **Regulatory source:** HSE publication **L101** (3rd ed. 2014), bundled at `assets/reference/hse-l101.pdf` for in-app viewing via `app/reference/l101.tsx`.
>
> **Target:** Expo (React Native) + TypeScript. No backend in v1. Local persistence only.

---

## 1. Overview & Goals

### What the app does

Guides a contractor crew through the full confined space entry decision and permit lifecycle in the field, following **L101 Figure 1** and permit-to-work elements:

1. Confirm scope of work and location context
2. Apply **Figure 1** confined space test (substantially enclosed + specified risks)
3. Apply **Regulation 4(1)** — can entry be avoided? (para 72 no-entry methods)
4. Risk assessment — space types, hazards, risk level (L101 paras 17–20)
5. Written safe system of work — document checklist grouped by L101 permit elements (para 82 a–t)
6. Competence and supervision (paras 82–85)
7. Scenario route A–K (contractor routes; follows risk assessment)
8. Gate progress at three **client hold points** (ITP) — permit authorisation (paras 138–139)
9. Pre-entry setup — permit precautions (gas test order para 96, isolation, ventilation, rescue)
10. Entry authorisation hold point
11. Entry, monitoring (paras 90–91, 136), Reg 5 emergency summary
12. Permit cancellation and handover (para 140)

### Primary users

| Role | In-app responsibility |
|------|----------------------|
| Confined Space Supervisor | Owns the job, drives the wizard, records setup and entry |
| Permit Receiver (contractor) | Submits documents, records competence |
| Permit Issuer (client / principal contractor) | Approves hold points |
| Entrant / Topman / Attendant | Named on permit; entry log references them |
| Client representative | Named on permit; approves hold points |

### Goals (v1)

- Offline-first: all data saved locally on device
- Step-by-step wizard aligned to **HSE L101** decision logic (Figure 1, Reg 4, permit elements)
- **Bundled L101 PDF** reference viewer on every wizard step (`L101ReferencePanel`)
- Checklists for scope, hazards, documents, and competence
- Three client hold points as hard gates before proceeding
- Gas reading log during active entry
- Job list with status badges

### Non-goals (v1)

- No backend, authentication, or multi-device sync
- No PDF **export** or contractor document **upload** (status tracking only; L101 reference PDF is bundled for viewing — upload is v2)
- No remote PDF fetch (bundled offline copy only in v1)
- No push notifications
- No biometric or digital signature capture (use name + timestamp stub)

---

## 2. Tech Stack & Conventions

### Stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Framework | Expo SDK (latest stable) | Managed workflow |
| Language | TypeScript (strict) | All domain types in `types/` |
| Navigation | `expo-router` | File-based routing |
| State | `zustand` | Single `jobStore` |
| Persistence | `@react-native-async-storage/async-storage` | Via `services/storage.ts` |
| UI | React Native core + minimal custom components | No heavy UI library required in v1 |
| IDs | `expo-crypto` `randomUUID()` | Job and event IDs |

### Project layout

```
/
├── app/                          # expo-router screens
│   ├── _layout.tsx               # root layout, store hydration
│   ├── index.tsx                 # job list (home)
│   ├── reference/
│   │   ├── _layout.tsx
│   │   └── l101.tsx              # bundled HSE L101 PDF viewer
│   └── job/
│       ├── [id]/
│       │   ├── _layout.tsx       # wizard stepper shell
│       │   ├── index.tsx         # job overview / resume wizard
│       │   ├── scope.tsx         # step 1: scope of work
│       │   ├── scope-entry.tsx   # step 2: L101 Figure 1 + Reg 4 entry decision
│       │   ├── classification.tsx# step 3: risk assessment
│       │   ├── documents.tsx     # step 4: safe system of work (permit elements)
│       │   ├── competence.tsx    # step 5: competence & supervision
│       │   ├── scenario.tsx      # step 6: scenario route A–K
│       │   ├── hold-rams.tsx     # step 7: hold point 1 — permit authorisation
│       │   ├── setup.tsx         # step 8: pre-entry setup
│       │   ├── hold-entry.tsx    # step 9: hold point 2
│       │   ├── entry.tsx         # step 10: entry & monitoring
│       │   ├── hold-completion.tsx # step 11: hold point 3
│       │   └── close.tsx         # step 12: cancel permit & handover
│       └── new.tsx               # create new job
├── components/
│   ├── MultiSelectChecklist.tsx
│   ├── SingleSelectRadioGroup.tsx
│   ├── HoldPointCard.tsx
│   ├── WizardStepLayout.tsx
│   ├── StatusBadge.tsx
│   ├── GasReadingRow.tsx
│   ├── L101ReferencePanel.tsx    # contextual "View L101 guidance" per step
│   └── SignatureStub.tsx
├── assets/reference/
│   └── hse-l101.pdf              # bundled HSE L101 (offline)
├── constants/
│   ├── l101.ts                   # L101 section metadata + permit element mapping
│   └── seedData.ts               # all option lists (section 9)
├── services/
│   ├── migration.ts              # schema migration on hydrate (v2 L101 fields)
│   └── storage.ts                # AsyncStorage read/write abstraction
├── store/
│   └── jobStore.ts               # zustand store + hydration
├── types/
│   └── index.ts                  # all domain interfaces
├── utils/
│   └── l101.ts                   # Figure 1 logic, confined space derivation
└── DESIGN.md                     # this file
```

### Naming conventions

- Screens: kebab-case files under `app/job/[id]/`
- Components: PascalCase
- Store actions: verb + noun (`createJob`, `updateScope`, `approveHoldPoint`)
- Constants: SCREAMING_SNAKE_CASE for option arrays

### Swappability

- `services/storage.ts` is the only persistence touchpoint — replace with API calls in v2 without changing screens.
- `expo-router` and `zustand` are defaults; either can be swapped if the implementer prefers alternatives.

---

## 3. Information Architecture / Navigation

### Screen map

```
Home (job list)
  └── New Job
  └── Job [id] — Overview (shows current step, status badge, resume button)
        ├── Step 1: Scope of Work
        ├── Step 2: L101 Figure 1 & Entry Decision (scope-entry)
        ├── Step 3: Risk Assessment
        ├── Step 4: Safe System of Work (documents grouped by L101 permit elements)
        ├── Step 5: Competence & Supervision
        ├── Step 6: Scenario Route
        ├── Step 7: [HOLD POINT 1] Permit Authorisation
        ├── Step 8: Pre-Entry Setup
        ├── Step 9: [HOLD POINT 2] Entry Authorisation
        ├── Step 10: Entry & Monitoring
        ├── Step 11: [HOLD POINT 3] Completion Inspection
        └── Step 12: Cancel Permit & Handover
  └── Reference: HSE L101 PDF (`/reference/l101`)
```

### Decision flow (wizard routing logic)

```mermaid
flowchart TD
  start[Receive scope / request] --> figure1{L101 Figure 1: substantially enclosed?}
  figure1 -->|No| normal[Normal RAMS — not a confined space]
  figure1 -->|Yes| risks{Specified risks present or foreseeable?}
  risks -->|Yes| reg4{Reg 4: entry avoidable?}
  risks -->|No| workRisk{Work introduces specified risk?}
  workRisk -->|No| normal
  workRisk -->|Yes| reg4
  reg4 -->|Yes| noEntry[Record no-entry method para 72]
  reg4 -->|No| classify[Risk assessment + hazards]
  classify --> sssw[Safe system of work — permit elements]
  sssw --> competence[Competence & supervision]
  competence --> route[Scenario route A-K]
  route --> hp1[CLIENT HOLD POINT: permit authorisation]
  hp1 --> setup[Pre-entry setup + gas test]
  setup --> hp2[CLIENT HOLD POINT: entry authorisation]
  hp2 --> entry[Enter, monitor, supervise]
  entry --> hp3[CLIENT HOLD POINT: completion inspection]
  hp3 --> close[Cancel permit para 140]
```

### Routing rules

| Condition | Next screen after current step |
|-----------|-------------------------------|
| `isSubstantiallyEnclosed === false` (Figure 1) | Job status → `normal-rams`; wizard ends |
| `deriveConfinedSpaceStatus() === false` (enclosed, no risks, work won't introduce) | Job status → `normal-rams` |
| `entryAvoidable === true` (Reg 4) | Job status → `no-entry`; wizard ends with para 72 method recorded |
| `entryAvoidable === false` | Continue through classification → documents → competence → scenario |
| Hold point not `approved` | Block forward navigation; show `HoldPointCard` |
| `permitStatus === active` | Entry screen accessible; gas readings enabled |
| `permitStatus === suspended` | Entry screen read-only; show re-entry flow on resume |

### Wizard step order (12 steps, when entry is required)

1. `scope` — work scope
2. `scope-entry` — L101 Figure 1 sub-flow + Reg 4 entry decision
3. `classification` — risk assessment
4. `documents` — safe system of work (grouped by L101 permit elements)
5. `competence`
6. `scenario`
7. `hold-rams` (Hold Point 1)
8. `setup`
9. `hold-entry` (Hold Point 2)
10. `entry`
11. `hold-completion` (Hold Point 3)
12. `close`

### L101 Figure 1 logic (`utils/l101.ts`)

`isConfinedSpace` is **derived**, not manually set:

| Substantially enclosed | Specified risks (Reg 1) | Work introduces risk | Result |
|---------------------|-------------------------|----------------------|--------|
| No | — | — | Not a confined space |
| Yes | Any selected | — | Confined space |
| Yes | None | Yes | Confined space |
| Yes | None | No | Not a confined space |

`scope-entry.tsx` sub-steps: `enclosure` → `specified-risks` → `work-introduces-risk` → `reg4-entry` (no-entry methods / pre-entry gates).

### L101 PDF reference

- `L101ReferencePanel` on every wizard step links to `/reference/l101?section=<id>&page=<n>`
- Web: embedded `iframe`; native: `expo-asset` + `Linking.openURL`
- Section metadata in `constants/l101.ts`; document rows optionally tagged with `l101SectionRef` for permit-element grouping

---

## 4. Data Models

All types live in `types/index.ts`.

```typescript
// ─── Enums & unions ───────────────────────────────────────────────

export type JobStatus =
  | 'draft'
  | 'normal-rams'          // not a confined space
  | 'no-entry'             // entry avoidable — remote method used
  | 'in-progress'          // wizard in progress
  | 'awaiting-approval'    // at a hold point
  | 'approved'             // hold point 1 passed, pre-entry setup
  | 'active'               // entry authorised, permit active
  | 'suspended'            // emergency or temporary stop
  | 'completed'            // work done, awaiting completion hold point
  | 'closed';

export type PermitStatus =
  | 'draft'
  | 'awaiting-approval'
  | 'approved'
  | 'active'
  | 'suspended'
  | 'completed'
  | 'closed';

export type HoldPointState = 'pending' | 'approved' | 'rejected';

export type DocumentStatus = 'not-started' | 'submitted' | 'accepted';

export type RiskLevel =
  | 'low-risk'
  | 'medium-risk'
  | 'high-risk'
  | 'dsear'
  | 'rescue-standby';

export type ScenarioRouteId =
  | 'A' | 'B' | 'C' | 'D' | 'E'
  | 'F' | 'G' | 'H' | 'I' | 'J' | 'K';

// ─── Scope of work ────────────────────────────────────────────────

export type WorkScopeType =
  | 'inspection-only'
  | 'cleaning'
  | 'repair'
  | 'welding-hot-works'
  | 'installation'
  | 'survey'
  | 'testing'
  | 'maintenance'
  | 'removal-of-blockage'
  | 'decontamination';

export type NoEntryMethod =
  | 'cctv-survey'
  | 'remote-camera'
  | 'long-reach-tools'
  | 'external-inspection'
  | 'mechanical-cleaning-from-outside'
  | 'robotic-equipment'
  | 'flushing-or-jetting-from-outside'
  | 'sampling-from-outside';

export interface ScopeOfWork {
  workTypes: WorkScopeType[];
  /** L101 Figure 1 — substantially enclosed? */
  isSubstantiallyEnclosed: boolean | null;
  /** L101 Reg 1 (a)–(d) specified risks */
  specifiedRisks: SpecifiedRiskType[];
  /** Figure 1: will work introduce a specified risk? */
  workIntroducesSpecifiedRisk: boolean | null;
  isConfinedSpace: boolean | null;       // derived via utils/l101.ts
  entryAvoidable: boolean | null;        // Reg 4(1)
  noEntryMethods: NoEntryMethod[];      // para 72 methods when entryAvoidable === true
  entryUnavoidableConfirmed: boolean;
  preEntryGates: {
    entryUnavoidable: boolean;
    assessmentCompleted: boolean;
    methodAcceptedByClient: boolean;
    safeSystemOfWorkInPlace: boolean;
    rescueArrangementsReady: boolean;
  };
}

// ─── Confined space classification ──────────────────────────────

export type SpaceType =
  | 'tank'
  | 'vessel'
  | 'chamber'
  | 'manhole'
  | 'sewer'
  | 'shaft'
  | 'pit'
  | 'excavation'
  | 'duct'
  | 'silo'
  | 'culvert'
  | 'basement-void'
  | 'service-tunnel'
  | 'pipework'
  | 'pump-station'
  | 'wet-well'
  | 'valve-chamber';

export type HazardType =
  | 'oxygen-deficiency'
  | 'oxygen-enrichment'
  | 'toxic-gas'
  | 'flammable-gas-or-vapour'
  | 'explosive-atmosphere'
  | 'dust-atmosphere'
  | 'fumes'
  | 'sludge-or-residue'
  | 'flooding'
  | 'engulfment'
  | 'entrapment'
  | 'excessive-heat'
  | 'restricted-access-or-egress'
  | 'poor-ventilation'
  | 'biological-hazards'
  | 'mechanical-hazards'
  | 'electrical-hazards'
  | 'chemical-exposure'
  | 'uncontrolled-energy-release';

export interface ConfinedSpaceClassification {
  spaceTypes: SpaceType[];
  hazards: HazardType[];
  riskLevel: RiskLevel | null;
  notes: string;
}

// ─── Document submission ──────────────────────────────────────────

export type DocumentType =
  | 'confined-space-risk-assessment'
  | 'method-statement'
  | 'safe-system-of-work'
  | 'confined-space-entry-procedure'
  | 'confined-space-permit-to-work-proposal'
  | 'emergency-rescue-plan'
  | 'communication-plan'
  | 'gas-monitoring-plan'
  | 'ventilation-plan'
  | 'isolation-plan'
  | 'lock-off-tag-off-procedure'
  | 'access-and-egress-plan'
  | 'lighting-plan'
  | 'welfare-and-first-aid-arrangements'
  | 'coshh-assessments'
  | 'dsear-assessment'
  | 'hot-works-permit-proposal'
  | 'lifting-plan'
  | 'task-specific-itp'
  | 'inspection-checklists'
  | 'training-certificates'
  | 'equipment-calibration-certificates'
  | 'rescue-equipment-inspection-certificates'
  | 'gas-monitor-bump-test-and-calibration-records'
  | 'ppe-register'
  | 'harness-and-fall-arrest-inspection-records'
  | 'insurance-details'
  | 'competence-matrix';

export interface DocumentSubmission {
  type: DocumentType;
  status: DocumentStatus;
  notes: string;
  updatedAt: string | null;  // ISO 8601
  l101SectionRef?: string;     // maps to L101 permit element group
}

// ─── Competence ───────────────────────────────────────────────────

export type TrainingType =
  | 'confined-space-entrant-training'
  | 'confined-space-topman-attendant-training'
  | 'confined-space-supervisor-training'
  | 'confined-space-rescue-training'
  | 'emergency-first-aid-training'
  | 'gas-testing-gas-monitor-user-training'
  | 'permit-to-work-training'
  | 'harness-training'
  | 'breathing-apparatus-training'
  | 'escape-set-training'
  | 'dsear-atex-awareness'
  | 'hot-works-training'
  | 'loto-isolation-training';

export type RoleType =
  | 'confined-space-supervisor'
  | 'permit-issuer'
  | 'permit-receiver'
  | 'entrant'
  | 'topman-attendant'
  | 'rescue-team'
  | 'gas-tester'
  | 'first-aider'
  | 'client-representative';

export interface TrainingRecord {
  type: TrainingType;
  personName: string;
  certificateConfirmed: boolean;
}

export interface RoleAppointment {
  role: RoleType;
  personName: string;
  namedOnPermit: boolean;
}

export interface CompetenceRecord {
  trainingRecords: TrainingRecord[];
  roleAppointments: RoleAppointment[];
}

// ─── Scenario route ───────────────────────────────────────────────

export interface ScenarioRoute {
  id: ScenarioRouteId;
  label: string;
  selected: boolean;
}

// ─── Hold points ──────────────────────────────────────────────────

export type HoldPointId =
  | 'rams-approval'
  | 'entry-authorisation'
  | 'completion-inspection';

export interface HoldPoint {
  id: HoldPointId;
  label: string;
  state: HoldPointState;
  approverName: string;
  approvedAt: string | null;  // ISO 8601
  rejectionReason: string;
}

// ─── Pre-entry setup ──────────────────────────────────────────────

export interface SetupChecklist {
  areaSetUp: boolean;
  isolationComplete: boolean;
  ventilationInPlace: boolean;
  initialGasTestComplete: boolean;
  rescueEquipmentReady: boolean;
  communicationTested: boolean;
  lightingVerified: boolean;
  notes: string;
}

// ─── Gas readings & entry log ─────────────────────────────────────

export interface GasReading {
  id: string;
  timestamp: string;       // ISO 8601
  o2Percent: number | null;
  lelPercent: number | null;
  h2sPpm: number | null;
  coPpm: number | null;
  recordedBy: string;
  notes: string;
}

export type EntryEventType = 'entry' | 'exit' | 'suspension' | 're-entry' | 'emergency';

export interface EntryEvent {
  id: string;
  type: EntryEventType;
  timestamp: string;
  personName: string;
  supervisorName: string;
  notes: string;
}

export interface EntryLog {
  events: EntryEvent[];
  gasReadings: GasReading[];
}

// ─── Permit closure ───────────────────────────────────────────────

export interface PermitClosure {
  workCompleted: boolean;
  areaLeftSafe: boolean;
  equipmentRemoved: boolean;
  isolationsRemoved: boolean;
  handoverNotes: string;
  closedBy: string;
  closedAt: string | null;
}

// ─── Top-level Job ────────────────────────────────────────────────

export interface Job {
  id: string;
  schemaVersion?: number;        // migration marker (v2 = L101 fields)
  title: string;
  location: string;
  clientName: string;
  contractorName: string;
  status: JobStatus;
  permitStatus: PermitStatus;
  currentStep: string;           // route segment name, e.g. 'scope'
  createdAt: string;
  updatedAt: string;

  scope: ScopeOfWork;
  classification: ConfinedSpaceClassification;
  documents: DocumentSubmission[];
  competence: CompetenceRecord;
  scenarioRoutes: ScenarioRoute[];
  holdPoints: HoldPoint[];
  setup: SetupChecklist;
  entryLog: EntryLog;
  closure: PermitClosure;
}
```

### Factory defaults

When `createJob()` is called, initialise:

- `status: 'draft'`, `permitStatus: 'draft'`, `currentStep: 'scope'`
- `documents`: one `DocumentSubmission` per `DocumentType`, all `status: 'not-started'`
- `scenarioRoutes`: all 11 routes from seed data, `selected: false`
- `holdPoints`: three hold points, all `state: 'pending'`
- Empty arrays / null fields everywhere else

---

## 5. Screen Specs

Each screen uses `WizardStepLayout` (title, step indicator, back/next buttons). Next button validates required fields before navigating.

---

### 5.1 Home — `app/index.tsx`

**Purpose:** List all jobs; create new job.

| UI element | Behaviour |
|------------|-----------|
| Job cards | Show `title`, `location`, `StatusBadge`, `updatedAt` |
| FAB / "New Job" button | Navigate to `app/job/new.tsx` |
| Tap job card | Navigate to `app/job/[id]/index.tsx` |

**Reads:** `jobStore.jobs`

---

### 5.2 New Job — `app/job/new.tsx`

**Purpose:** Capture basic job metadata.

| Field | Type | Required | Writes to |
|-------|------|----------|-----------|
| Job title | text | yes | `Job.title` |
| Location | text | yes | `Job.location` |
| Client name | text | yes | `Job.clientName` |
| Contractor name | text | yes | `Job.contractorName` |

On save: call `createJob()`, navigate to `app/job/[id]/scope.tsx`.

---

### 5.3 Job Overview — `app/job/[id]/index.tsx`

**Purpose:** Dashboard for a single job; resume wizard at `currentStep`.

| UI element | Behaviour |
|------------|-----------|
| Status badge | `Job.status` + `Job.permitStatus` |
| Step progress list | All wizard steps with done/current/locked state |
| Resume button | Navigate to `currentStep` |
| Hold point summary | Three `HoldPointCard` components |

---

### 5.4 Scope of Work — `app/job/[id]/scope.tsx`

**Purpose:** Step 1 — confirm work types. L101 reference panel links to Figure 1 guidance.

Multi-select work types → `Job.scope.workTypes`. Next navigates to `scope-entry`.

---

### 5.5 L101 Figure 1 & Entry Decision — `app/job/[id]/scope-entry.tsx`

**Purpose:** Step 2 — L101 Figure 1 confined space test and Regulation 4 entry avoidance.

#### Sub-flow A: Figure 1 (pages 8–9)

1. **Substantially enclosed?** → `Job.scope.isSubstantiallyEnclosed`
2. If yes: **Specified risks** (Reg 1 multi-select) → `Job.scope.specifiedRisks`
3. If no risks: **Will work introduce a specified risk?** → `Job.scope.workIntroducesSpecifiedRisk`
4. `isConfinedSpace` derived via `syncScopeConfinedSpace()` in store

> Not enclosed, or enclosed with no risks and work won't introduce → `normal-rams`, wizard ends.

#### Sub-flow B: Regulation 4 (page 21)

When confined space confirmed:

- **Can entry be avoided?** → `Job.scope.entryAvoidable`
- If yes: **No-entry methods** (para 72) → `Job.scope.noEntryMethods` → `no-entry`
- If no: **Pre-entry gates** → `Job.scope.preEntryGates` → continue to classification

---

### 5.6 Risk Assessment — `app/job/[id]/classification.tsx`

**Purpose:** Step 3 — L101 paras 17–20: space types, supplementary hazards, risk level.

#### Space type (multi-select)

- Tank
- Vessel
- Chamber
- Manhole
- Sewer
- Shaft
- Pit
- Excavation
- Duct
- Silo
- Culvert
- Basement void
- Service tunnel
- Pipework
- Pump station
- Wet well
- Valve chamber

**Writes to:** `Job.classification.spaceTypes`

#### Hazards (multi-select)

- Oxygen deficiency
- Oxygen enrichment
- Toxic gas
- Flammable gas or vapour
- Explosive atmosphere
- Dust atmosphere
- Fumes
- Sludge or residue
- Flooding
- Engulfment
- Entrapment
- Excessive heat
- Restricted access or egress
- Poor ventilation
- Biological hazards
- Mechanical hazards
- Electrical hazards
- Chemical exposure
- Uncontrolled energy release

**Writes to:** `Job.classification.hazards`

#### Risk classification (single select)

- Low risk confined space
- Medium risk confined space
- High risk confined space
- Confined space with DSEAR / hazardous area implications
- Confined space requiring rescue team standby

**Writes to:** `Job.classification.riskLevel`

#### Notes

Free text field. **Writes to:** `Job.classification.notes`

---

### 5.7 Safe System of Work — `app/job/[id]/documents.tsx`

**Purpose:** Step 4 — written safe system of work (L101 para 80). Rows grouped under permit elements (para 82 a–t) via `constants/l101.ts`.

Each document row shows label + status picker (`not-started` / `submitted` / `accepted`) + optional notes.

#### Documents (all rows pre-seeded)

- Confined Space Risk Assessment
- Method Statement
- Safe System of Work
- Confined Space Entry Procedure
- Confined Space Permit-to-Work proposal
- Emergency Rescue Plan
- Communication Plan
- Gas Monitoring Plan
- Ventilation Plan
- Isolation Plan
- Lock-off / tag-off procedure
- Access and egress plan
- Lighting plan
- Welfare and first aid arrangements
- COSHH assessments
- DSEAR assessment, where applicable
- Hot Works Permit proposal, where applicable
- Lifting plan, where rescue tripod / winch / davit system is required
- Task-specific ITP
- Inspection checklists
- Training certificates
- Equipment calibration certificates
- Rescue equipment inspection certificates
- Gas monitor bump test and calibration records
- PPE register
- Harness and fall arrest inspection records
- Insurance details, where requested
- Competence matrix for all personnel involved

**Writes to:** `Job.documents[]`

**Validation for Hold Point 1:** All documents must be at least `submitted` before hold point can be requested.

---

### 5.8 Competence & Supervision — `app/job/[id]/competence.tsx`

**Purpose:** Step 5 — L101 paras 82–85: training records and role appointments.

#### Training records

For each training type, allow adding one or more persons with a certificate-confirmed toggle:

- Confined space entrant training
- Confined space topman / attendant training
- Confined space supervisor training
- Confined space rescue training, where applicable
- Emergency first aid training
- Gas testing / gas monitor user training
- Permit-to-work training, where applicable
- Harness training, where applicable
- Breathing apparatus training, where applicable
- Escape set training, where applicable
- DSEAR / ATEX awareness, where applicable
- Hot works training, where applicable
- LOTO / isolation training, where applicable

**Writes to:** `Job.competence.trainingRecords`

#### Role appointments (each requires a named person + "named on permit" toggle)

- Confined Space Supervisor appointed
- Permit Issuer appointed by client or principal contractor
- Permit Receiver appointed by contractor
- Entrants named on the permit
- Topman / Attendant named on the permit
- Rescue team identified
- Gas tester identified
- First aider identified
- Client representative identified

**Writes to:** `Job.competence.roleAppointments`

---

### 5.9 Scenario Route — `app/job/[id]/scenario.tsx`

**Purpose:** Step 6 — select scenario route based on risk assessment (contractor routes A–K).

Single-select from routes A–K (labels in section 9). Show recommended route hint based on `classification.riskLevel` and selected `hazards` (logic in section 8).

**Writes to:** `Job.scenarioRoutes` (exactly one `selected: true`)

---

### 5.10 Hold Point 1 — Permit Authorisation — `app/job/[id]/hold-rams.tsx`

**Purpose:** Step 7 — L101 paras 138–139: client hold before setup.

| UI element | Behaviour |
|------------|-----------|
| `HoldPointCard` | Shows hold point state |
| Document summary | Count of submitted/accepted docs |
| Competence summary | Roles filled vs required |
| `SignatureStub` | Approver name + approve / reject |
| Rejection reason | Text field, required on reject |

**Writes to:** `Job.holdPoints[0]`

**Gate:** `state === 'approved'` required to proceed to `setup`.

On approve: `Job.status = 'approved'`, `Job.permitStatus = 'approved'`.

---

### 5.11 Pre-Entry Setup — `app/job/[id]/setup.tsx`

**Purpose:** Step 8 — permit precautions (L101 paras 82 d–s subset). Checklist grouped by section; gas test order note (O₂ → flammable → toxic, para 96).

| Checklist item | Writes to |
|----------------|-----------|
| Area set up and cordoned | `Job.setup.areaSetUp` |
| Isolation complete (LOTO) | `Job.setup.isolationComplete` |
| Ventilation in place and running | `Job.setup.ventilationInPlace` |
| Initial gas test complete | `Job.setup.initialGasTestComplete` |
| Rescue equipment ready and inspected | `Job.setup.rescueEquipmentReady` |
| Communication system tested | `Job.setup.communicationTested` |
| Lighting verified | `Job.setup.lightingVerified` |
| Notes | `Job.setup.notes` |

#### Initial gas reading (required)

Use `GasReadingRow` component. **Writes to:** `Job.entryLog.gasReadings`

**Validation:** All checklist items checked + at least one gas reading before proceeding.

---

### 5.12 Hold Point 2 — Entry Authorisation — `app/job/[id]/hold-entry.tsx`

**Purpose:** Step 9 — formal permit issue before entry.

| UI element | Behaviour |
|------------|-----------|
| Setup summary | Read-only checklist status |
| Latest gas reading | Read-only |
| `SignatureStub` | Permit Issuer approves or rejects |

**Writes to:** `Job.holdPoints[1]`

**Gate:** `state === 'approved'` required to proceed to `entry`.

On approve: `Job.permitStatus = 'active'`, `Job.status = 'active'`.

---

### 5.13 Entry & Monitoring — `app/job/[id]/entry.tsx`

**Purpose:** Step 10 — L101 paras 90–91, 136: entry log, continuous monitoring, working time limits; Reg 5 emergency reminder.

| UI element | Behaviour |
|------------|-----------|
| Entry / Exit / Re-entry / Emergency buttons | Create `EntryEvent` |
| Gas reading form | Append to `Job.entryLog.gasReadings` |
| Event timeline | List `EntryEvent`s chronologically |
| Suspend permit button | Set `permitStatus = 'suspended'`, `status = 'suspended'` |

**Writes to:** `Job.entryLog`, `Job.permitStatus`, `Job.status`

**Validation to proceed:** At least one `entry` event recorded; user confirms work complete.

On work complete: `Job.status = 'completed'`, `Job.permitStatus = 'completed'`.

---

### 5.14 Hold Point 3 — Completion Inspection — `app/job/[id]/hold-completion.tsx`

**Purpose:** Step 11 — client completion hold; Reg 5 emergency arrangements summary.

| UI element | Behaviour |
|------------|-----------|
| Entry log summary | Read-only event count |
| `SignatureStub` | Client rep approves or rejects |

**Writes to:** `Job.holdPoints[2]`

**Gate:** `state === 'approved'` required to proceed to `close`.

---

### 5.15 Cancel Permit & Handover — `app/job/[id]/close.tsx`

**Purpose:** Step 12 — L101 para 140 permit cancellation and handover.

| Checklist item | Writes to |
|----------------|-----------|
| Work completed satisfactorily | `Job.closure.workCompleted` |
| Area left in a safe condition | `Job.closure.areaLeftSafe` |
| Equipment removed | `Job.closure.equipmentRemoved` |
| Isolations removed / restored | `Job.closure.isolationsRemoved` |
| Handover notes | `Job.closure.handoverNotes` |
| Closed by (name) | `Job.closure.closedBy` |

On submit: `Job.status = 'closed'`, `Job.permitStatus = 'closed'`, `Job.closure.closedAt = now()`.

Navigate back to home.

---

## 6. Reusable Components

### `WizardStepLayout`

```typescript
interface WizardStepLayoutProps {
  title: string;
  stepNumber: number;
  totalSteps: number;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  children: React.ReactNode;
}
```

- Fixed header with step progress bar (`stepNumber / totalSteps`)
- Scrollable content area
- Bottom bar with Back / Next buttons

---

### `MultiSelectChecklist`

```typescript
interface MultiSelectChecklistProps {
  options: { id: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  title?: string;
}
```

- Checkbox list; tapping toggles selection
- Used for work types, hazards, space types, no-entry methods, documents (if needed)

---

### `SingleSelectRadioGroup`

```typescript
interface SingleSelectRadioGroupProps {
  options: { id: string; label: string }[];
  selected: string | null;
  onChange: (selected: string) => void;
  title?: string;
}
```

- Radio button list
- Used for confined space yes/no/unknown, entry avoidable, risk level, scenario route

---

### `HoldPointCard`

```typescript
interface HoldPointCardProps {
  holdPoint: HoldPoint;
  onApprove: (approverName: string) => void;
  onReject: (approverName: string, reason: string) => void;
  readOnly?: boolean;
}
```

- Shows hold point label, state badge (pending / approved / rejected)
- Approve button opens `SignatureStub`
- Reject button requires reason text
- When `readOnly`, shows status only (no action buttons)

---

### `StatusBadge`

```typescript
interface StatusBadgeProps {
  status: JobStatus | PermitStatus | HoldPointState;
}
```

- Colour-coded pill: draft=grey, active=green, suspended=amber, closed=blue, rejected=red, etc.

---

### `GasReadingRow`

```typescript
interface GasReadingRowProps {
  reading?: GasReading;
  onSave?: (reading: Omit<GasReading, 'id'>) => void;
  readOnly?: boolean;
}
```

- Fields: O₂ (%), LEL (%), H₂S (ppm), CO (ppm), recorded by, notes, timestamp (auto)
- Display mode when `readOnly`

---

### `SignatureStub`

```typescript
interface SignatureStubProps {
  label: string;           // e.g. "Approver name"
  onConfirm: (name: string) => void;
}
```

- Text input for name + Confirm button
- v2: replace with actual signature capture

---

## 7. State & Persistence

### Store shape — `store/jobStore.ts`

```typescript
interface JobStore {
  jobs: Job[];
  isHydrated: boolean;

  // Lifecycle
  hydrate: () => Promise<void>;
  createJob: (meta: Pick<Job, 'title' | 'location' | 'clientName' | 'contractorName'>) => Job;
  deleteJob: (id: string) => void;

  // Partial updates (all persist after each call)
  updateJob: (id: string, patch: Partial<Job>) => void;
  updateScope: (id: string, scope: Partial<ScopeOfWork>) => void;
  updateClassification: (id: string, classification: Partial<ConfinedSpaceClassification>) => void;
  updateDocument: (id: string, docType: DocumentType, patch: Partial<DocumentSubmission>) => void;
  updateCompetence: (id: string, competence: Partial<CompetenceRecord>) => void;
  selectScenarioRoute: (id: string, routeId: ScenarioRouteId) => void;
  approveHoldPoint: (id: string, holdPointId: HoldPointId, approverName: string) => void;
  rejectHoldPoint: (id: string, holdPointId: HoldPointId, approverName: string, reason: string) => void;
  updateSetup: (id: string, setup: Partial<SetupChecklist>) => void;
  addGasReading: (id: string, reading: Omit<GasReading, 'id'>) => void;
  addEntryEvent: (id: string, event: Omit<EntryEvent, 'id'>) => void;
  updateClosure: (id: string, closure: Partial<PermitClosure>) => void;
  setCurrentStep: (id: string, step: string) => void;
}
```

### Persistence — `services/storage.ts`

```typescript
const STORAGE_KEY = '@confined_space_jobs';

export async function loadJobs(): Promise<Job[]>;
export async function saveJobs(jobs: Job[]): Promise<void>;
```

- `hydrate()` called in `app/_layout.tsx` on mount
- Every store mutation calls `saveJobs()` after updating in-memory state
- Show loading spinner until `isHydrated === true`

### ID generation

```typescript
import { randomUUID } from 'expo-crypto';
// Use for Job.id, GasReading.id, EntryEvent.id
```

---

## 8. ITP Hold Points & Permit Lifecycle

### Hold points

| ID | Label | Screen | Prerequisite to request approval |
|----|-------|--------|----------------------------------|
| `rams-approval` | CLIENT HOLD POINT: RAMS / rescue / permit approval | `hold-rams` | All documents ≥ `submitted`; supervisor + permit receiver roles appointed |
| `entry-authorisation` | CLIENT HOLD POINT: Permit issue / entry authorisation | `hold-entry` | Hold point 1 approved; all setup checklist items checked; initial gas reading recorded |
| `completion-inspection` | CLIENT HOLD POINT: Completion inspection | `hold-completion` | Work marked complete; at least one entry event logged |

### Permit status transitions

```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> awaiting-approval: submit for HP1
  awaiting-approval --> approved: HP1 approved
  awaiting-approval --> draft: HP1 rejected
  approved --> active: HP2 approved
  active --> suspended: emergency / suspend
  suspended --> active: re-entry authorised
  active --> completed: work complete
  completed --> closed: HP3 approved + closure checklist
  approved --> draft: HP2 rejected
  completed --> active: HP3 rejected
```

### Scenario route selection hints

Use these rules to pre-highlight a recommended route on `scenario.tsx` (user can override):

| Route | ID | Recommend when |
|-------|----|----------------|
| Low-risk entry | A | `riskLevel === 'low-risk'`, no high-priority hazards |
| Medium-risk entry | B | `riskLevel === 'medium-risk'` |
| High-risk entry | C | `riskLevel === 'high-risk'` |
| DSEAR / explosive atmosphere risk | D | `riskLevel === 'dsear'` or hazard includes `explosive-atmosphere` or `flammable-gas-or-vapour` |
| Toxic / oxygen-deficient atmosphere | E | hazards include `toxic-gas`, `oxygen-deficiency`, or `fumes` |
| Flooding / engulfment risk | F | hazards include `flooding` or `engulfment` |
| Mechanical / electrical isolation risk | G | hazards include `mechanical-hazards`, `electrical-hazards`, or `uncontrolled-energy-release` |
| Hot works inside confined space | H | `workTypes` includes `welding-hot-works` |
| Cleaning / sludge / chemical residue works | I | `workTypes` includes `cleaning` or `decontamination`, or hazard `sludge-or-residue` |
| Entry with breathing apparatus | J | `riskLevel === 'high-risk'` or hazard `oxygen-deficiency` |
| Rescue standby / specialist rescue required | K | `riskLevel === 'rescue-standby'` |

### Job status mapping

| Wizard phase | `Job.status` | `Job.permitStatus` |
|--------------|-------------|-------------------|
| Wizard in progress (steps 1–5) | `in-progress` | `draft` |
| Awaiting HP1 | `awaiting-approval` | `awaiting-approval` |
| HP1 approved, setup phase | `approved` | `approved` |
| Awaiting HP2 | `awaiting-approval` | `approved` |
| Active entry | `active` | `active` |
| Suspended | `suspended` | `suspended` |
| Work done, awaiting HP3 | `completed` | `completed` |
| Closed | `closed` | `closed` |
| Not a confined space | `normal-rams` | `draft` |
| No entry required | `no-entry` | `draft` |

---

## 9. Seed / Reference Data

Export all constants from `constants/seedData.ts`. Each item has `{ id, label }` matching the TypeScript union types.

```typescript
export const WORK_SCOPE_OPTIONS = [
  { id: 'inspection-only', label: 'Inspection only' },
  { id: 'cleaning', label: 'Cleaning' },
  { id: 'repair', label: 'Repair' },
  { id: 'welding-hot-works', label: 'Welding / hot works' },
  { id: 'installation', label: 'Installation' },
  { id: 'survey', label: 'Survey' },
  { id: 'testing', label: 'Testing' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'removal-of-blockage', label: 'Removal of blockage' },
  { id: 'decontamination', label: 'Decontamination' },
];

export const NO_ENTRY_METHOD_OPTIONS = [
  { id: 'cctv-survey', label: 'CCTV survey' },
  { id: 'remote-camera', label: 'Remote camera' },
  { id: 'long-reach-tools', label: 'Long-reach tools' },
  { id: 'external-inspection', label: 'External inspection' },
  { id: 'mechanical-cleaning-from-outside', label: 'Mechanical cleaning from outside' },
  { id: 'robotic-equipment', label: 'Robotic equipment' },
  { id: 'flushing-or-jetting-from-outside', label: 'Flushing or jetting from outside' },
  { id: 'sampling-from-outside', label: 'Sampling from outside' },
];

export const SPACE_TYPE_OPTIONS = [
  { id: 'tank', label: 'Tank' },
  { id: 'vessel', label: 'Vessel' },
  { id: 'chamber', label: 'Chamber' },
  { id: 'manhole', label: 'Manhole' },
  { id: 'sewer', label: 'Sewer' },
  { id: 'shaft', label: 'Shaft' },
  { id: 'pit', label: 'Pit' },
  { id: 'excavation', label: 'Excavation' },
  { id: 'duct', label: 'Duct' },
  { id: 'silo', label: 'Silo' },
  { id: 'culvert', label: 'Culvert' },
  { id: 'basement-void', label: 'Basement void' },
  { id: 'service-tunnel', label: 'Service tunnel' },
  { id: 'pipework', label: 'Pipework' },
  { id: 'pump-station', label: 'Pump station' },
  { id: 'wet-well', label: 'Wet well' },
  { id: 'valve-chamber', label: 'Valve chamber' },
];

export const HAZARD_OPTIONS = [
  { id: 'oxygen-deficiency', label: 'Oxygen deficiency' },
  { id: 'oxygen-enrichment', label: 'Oxygen enrichment' },
  { id: 'toxic-gas', label: 'Toxic gas' },
  { id: 'flammable-gas-or-vapour', label: 'Flammable gas or vapour' },
  { id: 'explosive-atmosphere', label: 'Explosive atmosphere' },
  { id: 'dust-atmosphere', label: 'Dust atmosphere' },
  { id: 'fumes', label: 'Fumes' },
  { id: 'sludge-or-residue', label: 'Sludge or residue' },
  { id: 'flooding', label: 'Flooding' },
  { id: 'engulfment', label: 'Engulfment' },
  { id: 'entrapment', label: 'Entrapment' },
  { id: 'excessive-heat', label: 'Excessive heat' },
  { id: 'restricted-access-or-egress', label: 'Restricted access or egress' },
  { id: 'poor-ventilation', label: 'Poor ventilation' },
  { id: 'biological-hazards', label: 'Biological hazards' },
  { id: 'mechanical-hazards', label: 'Mechanical hazards' },
  { id: 'electrical-hazards', label: 'Electrical hazards' },
  { id: 'chemical-exposure', label: 'Chemical exposure' },
  { id: 'uncontrolled-energy-release', label: 'Uncontrolled energy release' },
];

export const RISK_LEVEL_OPTIONS = [
  { id: 'low-risk', label: 'Low risk confined space' },
  { id: 'medium-risk', label: 'Medium risk confined space' },
  { id: 'high-risk', label: 'High risk confined space' },
  { id: 'dsear', label: 'Confined space with DSEAR / hazardous area implications' },
  { id: 'rescue-standby', label: 'Confined space requiring rescue team standby' },
];

export const DOCUMENT_OPTIONS = [
  { id: 'confined-space-risk-assessment', label: 'Confined Space Risk Assessment' },
  { id: 'method-statement', label: 'Method Statement' },
  { id: 'safe-system-of-work', label: 'Safe System of Work' },
  { id: 'confined-space-entry-procedure', label: 'Confined Space Entry Procedure' },
  { id: 'confined-space-permit-to-work-proposal', label: 'Confined Space Permit-to-Work proposal' },
  { id: 'emergency-rescue-plan', label: 'Emergency Rescue Plan' },
  { id: 'communication-plan', label: 'Communication Plan' },
  { id: 'gas-monitoring-plan', label: 'Gas Monitoring Plan' },
  { id: 'ventilation-plan', label: 'Ventilation Plan' },
  { id: 'isolation-plan', label: 'Isolation Plan' },
  { id: 'lock-off-tag-off-procedure', label: 'Lock-off / tag-off procedure' },
  { id: 'access-and-egress-plan', label: 'Access and egress plan' },
  { id: 'lighting-plan', label: 'Lighting plan' },
  { id: 'welfare-and-first-aid-arrangements', label: 'Welfare and first aid arrangements' },
  { id: 'coshh-assessments', label: 'COSHH assessments' },
  { id: 'dsear-assessment', label: 'DSEAR assessment, where applicable' },
  { id: 'hot-works-permit-proposal', label: 'Hot Works Permit proposal, where applicable' },
  { id: 'lifting-plan', label: 'Lifting plan, where rescue tripod / winch / davit system is required' },
  { id: 'task-specific-itp', label: 'Task-specific ITP' },
  { id: 'inspection-checklists', label: 'Inspection checklists' },
  { id: 'training-certificates', label: 'Training certificates' },
  { id: 'equipment-calibration-certificates', label: 'Equipment calibration certificates' },
  { id: 'rescue-equipment-inspection-certificates', label: 'Rescue equipment inspection certificates' },
  { id: 'gas-monitor-bump-test-and-calibration-records', label: 'Gas monitor bump test and calibration records' },
  { id: 'ppe-register', label: 'PPE register' },
  { id: 'harness-and-fall-arrest-inspection-records', label: 'Harness and fall arrest inspection records' },
  { id: 'insurance-details', label: 'Insurance details, where requested' },
  { id: 'competence-matrix', label: 'Competence matrix for all personnel involved' },
];

export const TRAINING_OPTIONS = [
  { id: 'confined-space-entrant-training', label: 'Confined space entrant training' },
  { id: 'confined-space-topman-attendant-training', label: 'Confined space topman / attendant training' },
  { id: 'confined-space-supervisor-training', label: 'Confined space supervisor training' },
  { id: 'confined-space-rescue-training', label: 'Confined space rescue training, where applicable' },
  { id: 'emergency-first-aid-training', label: 'Emergency first aid training' },
  { id: 'gas-testing-gas-monitor-user-training', label: 'Gas testing / gas monitor user training' },
  { id: 'permit-to-work-training', label: 'Permit-to-work training, where applicable' },
  { id: 'harness-training', label: 'Harness training, where applicable' },
  { id: 'breathing-apparatus-training', label: 'Breathing apparatus training, where applicable' },
  { id: 'escape-set-training', label: 'Escape set training, where applicable' },
  { id: 'dsear-atex-awareness', label: 'DSEAR / ATEX awareness, where applicable' },
  { id: 'hot-works-training', label: 'Hot works training, where applicable' },
  { id: 'loto-isolation-training', label: 'LOTO / isolation training, where applicable' },
];

export const ROLE_OPTIONS = [
  { id: 'confined-space-supervisor', label: 'Confined Space Supervisor appointed' },
  { id: 'permit-issuer', label: 'Permit Issuer appointed by client or principal contractor' },
  { id: 'permit-receiver', label: 'Permit Receiver appointed by contractor' },
  { id: 'entrant', label: 'Entrants named on the permit' },
  { id: 'topman-attendant', label: 'Topman / Attendant named on the permit' },
  { id: 'rescue-team', label: 'Rescue team identified' },
  { id: 'gas-tester', label: 'Gas tester identified' },
  { id: 'first-aider', label: 'First aider identified' },
  { id: 'client-representative', label: 'Client representative identified' },
];

export const SCENARIO_ROUTE_OPTIONS = [
  { id: 'A', label: 'Low-risk entry' },
  { id: 'B', label: 'Medium-risk entry' },
  { id: 'C', label: 'High-risk entry' },
  { id: 'D', label: 'DSEAR / explosive atmosphere risk' },
  { id: 'E', label: 'Toxic / oxygen-deficient atmosphere' },
  { id: 'F', label: 'Flooding / engulfment risk' },
  { id: 'G', label: 'Mechanical / electrical isolation risk' },
  { id: 'H', label: 'Hot works inside confined space' },
  { id: 'I', label: 'Cleaning / sludge / chemical residue works' },
  { id: 'J', label: 'Entry with breathing apparatus' },
  { id: 'K', label: 'Rescue standby / specialist rescue required' },
];

export const PRE_ENTRY_GATE_OPTIONS = [
  { id: 'entryUnavoidable', label: 'Entry is unavoidable' },
  { id: 'assessmentCompleted', label: 'A confined space assessment has been completed' },
  { id: 'methodAcceptedByClient', label: 'The client / principal contractor has accepted the proposed method' },
  { id: 'safeSystemOfWorkInPlace', label: 'A safe system of work is in place' },
  { id: 'rescueArrangementsReady', label: 'Emergency rescue arrangements are ready before entry' },
];

export const SETUP_CHECKLIST_OPTIONS = [
  { id: 'areaSetUp', label: 'Area set up and cordoned' },
  { id: 'isolationComplete', label: 'Isolation complete (LOTO)' },
  { id: 'ventilationInPlace', label: 'Ventilation in place and running' },
  { id: 'initialGasTestComplete', label: 'Initial gas test complete' },
  { id: 'rescueEquipmentReady', label: 'Rescue equipment ready and inspected' },
  { id: 'communicationTested', label: 'Communication system tested' },
  { id: 'lightingVerified', label: 'Lighting verified' },
];

export const CLOSURE_CHECKLIST_OPTIONS = [
  { id: 'workCompleted', label: 'Work completed satisfactorily' },
  { id: 'areaLeftSafe', label: 'Area left in a safe condition' },
  { id: 'equipmentRemoved', label: 'Equipment removed' },
  { id: 'isolationsRemoved', label: 'Isolations removed / restored' },
];

export const WIZARD_STEPS = [
  { id: 'scope', label: 'Scope of Work', step: 1 },
  { id: 'scope-entry', label: 'L101 Figure 1 & Entry Decision', step: 2 },
  { id: 'classification', label: 'Risk Assessment', step: 3 },
  { id: 'documents', label: 'Safe System of Work', step: 4 },
  { id: 'competence', label: 'Competence & Supervision', step: 5 },
  { id: 'scenario', label: 'Scenario Route', step: 6 },
  { id: 'hold-rams', label: 'Hold Point 1: Permit Authorisation', step: 7 },
  { id: 'setup', label: 'Pre-Entry Setup', step: 8 },
  { id: 'hold-entry', label: 'Hold Point 2: Entry Authorisation', step: 9 },
  { id: 'entry', label: 'Entry & Monitoring', step: 10 },
  { id: 'hold-completion', label: 'Hold Point 3: Completion Inspection', step: 11 },
  { id: 'close', label: 'Cancel Permit & Handover', step: 12 },
];
```

---

## 10. Build Steps / Milestones

Execute in order. Each milestone should be runnable on a simulator/device before moving on.

### Milestone 1 — Scaffold

- [ ] `npx create-expo-app@latest . --template tabs` (or blank) with TypeScript
- [ ] Install dependencies: `expo-router`, `zustand`, `@react-native-async-storage/async-storage`, `expo-crypto`
- [ ] Configure `expo-router` in `app.json` / `package.json`
- [ ] Create folder structure from section 2
- [ ] Add `types/index.ts` with all interfaces from section 4
- [ ] Add `constants/seedData.ts` with all option arrays from section 9

### Milestone 2 — Persistence & store

- [ ] Implement `services/storage.ts`
- [ ] Implement `store/jobStore.ts` with `hydrate`, `createJob`, and all update actions
- [ ] Wire `hydrate()` in `app/_layout.tsx` with loading state
- [ ] Verify: create a job in memory, reload app, job persists

### Milestone 3 — Reusable components

- [ ] `StatusBadge`
- [ ] `MultiSelectChecklist`
- [ ] `SingleSelectRadioGroup`
- [ ] `WizardStepLayout`
- [ ] `SignatureStub`
- [ ] `GasReadingRow`
- [ ] `HoldPointCard`

### Milestone 4 — Home & job creation

- [ ] `app/index.tsx` — job list with `StatusBadge`
- [ ] `app/job/new.tsx` — create job form
- [ ] `app/job/[id]/index.tsx` — job overview with step progress

### Milestone 5 — Wizard steps 1–2 (scope & classification)

- [ ] `scope.tsx` — full section 1 UI, routing logic for normal-rams / no-entry exits
- [ ] `classification.tsx` — full section 2 UI
- [ ] Step navigation with `setCurrentStep`

### Milestone 6 — Wizard steps 3–5 (documents, competence, scenario)

- [ ] `documents.tsx` — document checklist with status picker
- [ ] `competence.tsx` — training records + role appointments
- [ ] `scenario.tsx` — route selection with recommendation hints

### Milestone 7 — Hold points & setup

- [ ] `hold-rams.tsx` — Hold Point 1 with gating validation
- [ ] `setup.tsx` — setup checklist + initial gas reading
- [ ] `hold-entry.tsx` — Hold Point 2

### Milestone 8 — Entry & closure

- [ ] `entry.tsx` — entry events, gas readings, suspend flow
- [ ] `hold-completion.tsx` — Hold Point 3
- [ ] `close.tsx` — closure checklist, set status to `closed`

### Milestone 9 — Polish

- [ ] Step progress indicator on all wizard screens
- [ ] Validation messages on Next button
- [ ] Read-only mode for completed/closed jobs
- [ ] Empty state on home screen
- [ ] Confirm delete job (long-press or swipe)

### Milestone 10 — Smoke test

- [ ] Full happy-path walkthrough: create job → scope (entry required) → classification → documents (all submitted) → competence → scenario → HP1 approve → setup → HP2 approve → entry + gas reading → complete → HP3 approve → close
- [ ] Test no-entry path: scope → entry avoidable → job status `no-entry`
- [ ] Test normal-rams path: not a confined space → job status `normal-rams`
- [ ] Test rejection flow: HP1 reject → returns to documents step
- [ ] Kill and relaunch app — all data intact

---

## Appendix: v2 considerations (out of scope for v1)

- Backend API + multi-user sync
- PDF export of permit and checklists
- Photo / document attachment per submission item
- Digital signature capture
- Push notifications for hold point approvals
- QR code on permit for quick status lookup
- Role-based login (supervisor vs client rep)
