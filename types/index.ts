// ─── Enums & unions ───────────────────────────────────────────────

export type JobStatus =
  | 'draft'
  | 'under-review'
  | 'normal-rams'
  | 'no-entry'
  | 'in-progress'
  | 'awaiting-approval'
  | 'approved'
  | 'active'
  | 'in-practical'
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
  | 'sampling-from-outside'
  | 'flushing-or-jetting-from-outside'
  | 'long-reach-tools'
  | 'mechanical-cleaning-from-outside'
  | 'silo-clearance-from-outside'
  | 'cctv-survey'
  | 'remote-camera'
  | 'remote-visual-inspection'
  | 'external-inspection'
  | 'robotic-equipment';

export type SpecifiedRiskType =
  | 'fire-or-explosion'
  | 'heat-loss-of-consciousness'
  | 'gas-fume-vapour-or-lack-of-oxygen'
  | 'drowning-liquid-level'
  | 'free-flowing-solid-or-entrapment';

export interface Figure1Confirmations {
  enclosure: boolean;
  specifiedRisks: boolean;
  workIntroducesRisk: boolean;
  entryDecision: boolean;
}

export const DEFAULT_FIGURE1_CONFIRMATIONS: Figure1Confirmations = {
  enclosure: false,
  specifiedRisks: false,
  workIntroducesRisk: false,
  entryDecision: false,
};

export interface ScopeOfWork {
  workTypes: WorkScopeType[];
  isSubstantiallyEnclosed: boolean | null;
  specifiedRisks: SpecifiedRiskType[];
  workIntroducesSpecifiedRisk: boolean | null;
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
  /** Explicit Confirm taps on the Entry Decision (Figure 1) sub-steps */
  figure1Confirmations: Figure1Confirmations;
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
  l101SectionRef?: string;
  /** Optional approver email when upload requires sign-off */
  approvalEmail?: string | null;
  /** Stub filename from device picker (v1 — no file storage) */
  uploadedFileName?: string | null;
}

// ─── Competence ───────────────────────────────────────────────────

export interface PersonCertification {
  id: string;
  name: string;
  issueDate: string;
  expiryDate: string;
}

export interface CertifiedPerson {
  id: string;
  name: string;
  certifications: PersonCertification[];
}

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
  personId: string;
  personName: string;
  certificateConfirmed: boolean;
}

export interface RoleAppointment {
  role: RoleType;
  personId: string;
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
  /** Client approver email when hold point submitted for sign-off */
  approvalEmail?: string | null;
  /** When the user tapped Submit on this hold point */
  submittedAt?: string | null;
}

// ─── Pre-entry setup ──────────────────────────────────────────────

export interface SetupChecklistItemState {
  complete: boolean;
  photoFileName: string | null;
  notes: string;
  signerName?: string;
  signedAt?: string | null;
  signatureAdded?: boolean;
}

export interface SetupChecklist {
  items: Record<string, SetupChecklistItemState>;
  notes: string;
  finalSignerName: string;
  finalSignedAt: string | null;
  finalSignatureAdded?: boolean;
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
  signedAt?: string | null;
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

export interface PendingRescueConfirmation {
  eventType: 'entry' | 're-entry';
  personName: string;
  supervisorName: string;
  personSignedAt: string;
  photoFileName: string | null;
  signerName: string;
  signedAt: string | null;
  signatureAdded: boolean;
}

export interface EntryLog {
  events: EntryEvent[];
  gasReadings: GasReading[];
  pendingRescueConfirmation: PendingRescueConfirmation | null;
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
  closedBySignatureAdded?: boolean;
}

// ─── Wizard progress ──────────────────────────────────────────────

export type StepOutcome = 'complete' | 'skipped';

export type StepDisplayState = 'current' | 'upcoming' | 'complete' | 'skipped';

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
  schemaVersion: number;
  /** Outcome recorded when the user leaves a step via Next. */
  stepOutcomes: Record<string, StepOutcome>;
  /** Highest wizard step index the user has advanced to (0-based). */
  furthestStepIndex: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;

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
