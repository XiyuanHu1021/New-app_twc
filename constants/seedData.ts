import type {
  DocumentType,
  HazardType,
  NoEntryMethod,
  RiskLevel,
  RoleType,
  ScenarioRouteId,
  SpaceType,
  TrainingType,
  WorkScopeType,
} from '../types';

export interface SeedOption<T extends string = string> {
  id: T;
  label: string;
}

export const WORK_SCOPE_OPTIONS: SeedOption<WorkScopeType>[] = [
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

export const NO_ENTRY_METHOD_OPTIONS: SeedOption<NoEntryMethod>[] = [
  { id: 'cctv-survey', label: 'CCTV survey' },
  { id: 'remote-camera', label: 'Remote camera' },
  { id: 'long-reach-tools', label: 'Long-reach tools' },
  { id: 'external-inspection', label: 'External inspection' },
  { id: 'mechanical-cleaning-from-outside', label: 'Mechanical cleaning from outside' },
  { id: 'robotic-equipment', label: 'Robotic equipment' },
  { id: 'flushing-or-jetting-from-outside', label: 'Flushing or jetting from outside' },
  { id: 'sampling-from-outside', label: 'Sampling from outside' },
];

export const SPACE_TYPE_OPTIONS: SeedOption<SpaceType>[] = [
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

export const HAZARD_OPTIONS: SeedOption<HazardType>[] = [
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

export const RISK_LEVEL_OPTIONS: SeedOption<RiskLevel>[] = [
  { id: 'low-risk', label: 'Low risk confined space' },
  { id: 'medium-risk', label: 'Medium risk confined space' },
  { id: 'high-risk', label: 'High risk confined space' },
  { id: 'dsear', label: 'Confined space with DSEAR / hazardous area implications' },
  { id: 'rescue-standby', label: 'Confined space requiring rescue team standby' },
];

export const DOCUMENT_OPTIONS: SeedOption<DocumentType>[] = [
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

export const TRAINING_OPTIONS: SeedOption<TrainingType>[] = [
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

export const ROLE_OPTIONS: SeedOption<RoleType>[] = [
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

export const SCENARIO_ROUTE_OPTIONS: SeedOption<ScenarioRouteId>[] = [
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

export type PreEntryGateKey =
  | 'entryUnavoidable'
  | 'assessmentCompleted'
  | 'methodAcceptedByClient'
  | 'safeSystemOfWorkInPlace'
  | 'rescueArrangementsReady';

export const PRE_ENTRY_GATE_OPTIONS: SeedOption<PreEntryGateKey>[] = [
  { id: 'entryUnavoidable', label: 'Entry is unavoidable' },
  { id: 'assessmentCompleted', label: 'A confined space assessment has been completed' },
  { id: 'methodAcceptedByClient', label: 'The client / principal contractor has accepted the proposed method' },
  { id: 'safeSystemOfWorkInPlace', label: 'A safe system of work is in place' },
  { id: 'rescueArrangementsReady', label: 'Emergency rescue arrangements are ready before entry' },
];

export type SetupChecklistKey =
  | 'areaSetUp'
  | 'isolationComplete'
  | 'ventilationInPlace'
  | 'initialGasTestComplete'
  | 'rescueEquipmentReady'
  | 'communicationTested'
  | 'lightingVerified';

export const SETUP_CHECKLIST_OPTIONS: SeedOption<SetupChecklistKey>[] = [
  { id: 'areaSetUp', label: 'Area set up and cordoned' },
  { id: 'isolationComplete', label: 'Isolation complete (LOTO)' },
  { id: 'ventilationInPlace', label: 'Ventilation in place and running' },
  { id: 'initialGasTestComplete', label: 'Initial gas test complete' },
  { id: 'rescueEquipmentReady', label: 'Rescue equipment ready and inspected' },
  { id: 'communicationTested', label: 'Communication system tested' },
  { id: 'lightingVerified', label: 'Lighting verified' },
];

export type ClosureChecklistKey =
  | 'workCompleted'
  | 'areaLeftSafe'
  | 'equipmentRemoved'
  | 'isolationsRemoved';

export const CLOSURE_CHECKLIST_OPTIONS: SeedOption<ClosureChecklistKey>[] = [
  { id: 'workCompleted', label: 'Work completed satisfactorily' },
  { id: 'areaLeftSafe', label: 'Area left in a safe condition' },
  { id: 'equipmentRemoved', label: 'Equipment removed' },
  { id: 'isolationsRemoved', label: 'Isolations removed / restored' },
];

export const WIZARD_STEPS = [
  { id: 'scope', label: 'Scope of Work', step: 1 },
  { id: 'scope-entry', label: 'Entry Decision', step: 2 },
  { id: 'classification', label: 'Confined Space Classification', step: 3 },
  { id: 'documents', label: 'Document Submission', step: 4 },
  { id: 'competence', label: 'Competence & Certification', step: 5 },
  { id: 'scenario', label: 'Scenario Route', step: 6 },
  { id: 'hold-rams', label: 'Hold Point 1: RAMS Approval', step: 7 },
  { id: 'setup', label: 'Pre-Entry Setup', step: 8 },
  { id: 'hold-entry', label: 'Hold Point 2: Entry Authorisation', step: 9 },
  { id: 'entry', label: 'Entry & Monitoring', step: 10 },
  { id: 'hold-completion', label: 'Hold Point 3: Completion Inspection', step: 11 },
  { id: 'close', label: 'Close Permit & Handover', step: 12 },
] as const;

export const HOLD_POINT_LABELS = {
  'rams-approval': 'CLIENT HOLD POINT: RAMS / rescue / permit approval',
  'entry-authorisation': 'CLIENT HOLD POINT: Permit issue / entry authorisation',
  'completion-inspection': 'CLIENT HOLD POINT: Completion inspection',
} as const;
