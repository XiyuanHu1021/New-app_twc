// ─── Enums & unions ───────────────────────────────────────────────

export type JobStatus =
  | 'draft'
  | 'normal-rams'
  | 'no-entry'
  | 'in-progress'
  | 'awaiting-approval'
  | 'approved'
  | 'active'
  | 'suspended'
  | 'completed'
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
  isConfinedSpace: boolean | null;
  entryAvoidable: boolean | null;
  noEntryMethods: NoEntryMethod[];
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
  updatedAt: string | null;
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
  approvedAt: string | null;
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
  timestamp: string;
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
  title: string;
  location: string;
  clientName: string;
  contractorName: string;
  status: JobStatus;
  permitStatus: PermitStatus;
  currentStep: string;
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
