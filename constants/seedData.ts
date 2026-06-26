import type {
  CertifiedPerson,
  DocumentType,
  HazardType,
  NoEntryMethod,
  PersonCertification,
  RiskLevel,
  RoleType,
  ScenarioRouteId,
  SpaceType,
  SpecifiedRiskType,
  TrainingType,
  WorkScopeType,
} from '../types';
import { SPECIFIED_RISK_LABELS } from '../utils/l101';

export interface SeedOption<T extends string = string> {
  id: T;
  label: string;
}

/** Demo logged-in operator for signatures and audit trail. */
export const DEFAULT_SESSION_USER = {
  id: 'session-user',
  name: 'Sarah Mitchell',
  email: 'sarah.mitchell@contractor.co.uk',
  profileImageUri: 'https://i.pravatar.cc/192?u=session-user-sarah-mitchell',
} as const;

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
  {
    id: 'sampling-from-outside',
    label: 'Atmosphere testing / sampling from outside (L101 para 72a)',
  },
  {
    id: 'flushing-or-jetting-from-outside',
    label: 'Cleaning from outside — water jetting / flushing (L101 para 72b)',
  },
  {
    id: 'long-reach-tools',
    label: 'Cleaning / work from outside using long-reach tools (L101 para 72b)',
  },
  {
    id: 'mechanical-cleaning-from-outside',
    label: 'Mechanical cleaning from outside (L101 para 72b)',
  },
  {
    id: 'silo-clearance-from-outside',
    label: 'Silo blockage clearance — flail, vibrators, air purgers (L101 para 72c)',
  },
  {
    id: 'cctv-survey',
    label: 'CCTV / sight-glass / porthole inspection (L101 para 72d)',
  },
  {
    id: 'remote-camera',
    label: 'Remote camera with lighting (L101 para 72d)',
  },
  {
    id: 'remote-visual-inspection',
    label: 'Remote visual inspection (RVI) (L101 para 72e)',
  },
  { id: 'external-inspection', label: 'External inspection only' },
  { id: 'robotic-equipment', label: 'Robotic equipment from outside' },
];

export const SPECIFIED_RISK_OPTIONS: SeedOption<SpecifiedRiskType>[] = (
  Object.entries(SPECIFIED_RISK_LABELS) as [SpecifiedRiskType, string][]
).map(([id, label]) => ({ id, label }));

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

/** Pre-existing database of certified individuals for training records. */
export const CERTIFIED_PEOPLE: CertifiedPerson[] = [
  {
    id: 'cp-sarah-mitchell',
    name: 'Sarah Mitchell',
    certifications: [
      {
        id: 'cert-cse',
        name: 'Confined space entrant',
        issueDate: '2024-03-15',
        expiryDate: '2027-03-15',
      },
      {
        id: 'cert-gas',
        name: 'Gas monitor user',
        issueDate: '2024-01-10',
        expiryDate: '2026-01-10',
      },
    ],
  },
  {
    id: 'cp-james-chen',
    name: 'James Chen',
    certifications: [
      {
        id: 'cert-css',
        name: 'Confined space supervisor',
        issueDate: '2023-09-01',
        expiryDate: '2026-09-01',
      },
      {
        id: 'cert-ptw',
        name: 'Permit to work',
        issueDate: '2023-06-20',
        expiryDate: '2026-06-20',
      },
    ],
  },
  {
    id: 'cp-emma-walsh',
    name: 'Emma Walsh',
    certifications: [
      {
        id: 'cert-csta',
        name: 'Confined space topman / attendant',
        issueDate: '2024-05-22',
        expiryDate: '2027-05-22',
      },
      {
        id: 'cert-efa',
        name: 'Emergency first aid',
        issueDate: '2024-02-14',
        expiryDate: '2027-02-14',
      },
    ],
  },
  {
    id: 'cp-david-okonkwo',
    name: 'David Okonkwo',
    certifications: [
      {
        id: 'cert-csr',
        name: 'Confined space rescue',
        issueDate: '2023-11-08',
        expiryDate: '2026-11-08',
      },
      {
        id: 'cert-harness',
        name: 'Harness and fall arrest',
        issueDate: '2024-04-03',
        expiryDate: '2027-04-03',
      },
    ],
  },
  {
    id: 'cp-lisa-patel',
    name: 'Lisa Patel',
    certifications: [
      {
        id: 'cert-ba',
        name: 'Breathing apparatus',
        issueDate: '2023-12-01',
        expiryDate: '2026-12-01',
      },
      {
        id: 'cert-escape',
        name: 'Escape set',
        issueDate: '2024-01-18',
        expiryDate: '2027-01-18',
      },
    ],
  },
  {
    id: 'cp-mark-thompson',
    name: 'Mark Thompson',
    certifications: [
      {
        id: 'cert-loto',
        name: 'LOTO / isolation',
        issueDate: '2024-06-10',
        expiryDate: '2027-06-10',
      },
      {
        id: 'cert-hotworks',
        name: 'Hot works',
        issueDate: '2023-08-25',
        expiryDate: '2026-08-25',
      },
    ],
  },
  {
    id: 'cp-rachel-foster',
    name: 'Rachel Foster',
    certifications: [
      {
        id: 'cert-dsear',
        name: 'DSEAR / ATEX awareness',
        issueDate: '2024-07-01',
        expiryDate: '2027-07-01',
      },
      {
        id: 'cert-gas2',
        name: 'Gas testing',
        issueDate: '2023-10-12',
        expiryDate: '2026-10-12',
      },
    ],
  },
  {
    id: 'cp-tom-hughes',
    name: 'Tom Hughes',
    certifications: [
      {
        id: 'cert-cse2',
        name: 'Confined space entrant',
        issueDate: '2024-08-05',
        expiryDate: '2027-08-05',
      },
      {
        id: 'cert-efa2',
        name: 'Emergency first aid',
        issueDate: '2024-03-28',
        expiryDate: '2027-03-28',
      },
    ],
  },
];

export function getCertifiedPerson(personId: string): CertifiedPerson | undefined {
  return CERTIFIED_PEOPLE.find((p) => p.id === personId);
}

export function findCertification(
  certId: string,
): { person: CertifiedPerson; cert: PersonCertification } | undefined {
  for (const person of CERTIFIED_PEOPLE) {
    const cert = person.certifications.find((c) => c.id === certId);
    if (cert) return { person, cert };
  }
  return undefined;
}

export function formatCertDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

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
  | 'residuesRemoved'
  | 'communicationTested'
  | 'accessEgressVerified'
  | 'lightingVerified'
  | 'firePreventionChecked'
  | 'rescueEquipmentReady'
  | 'limitedTimeAgreed'
  | 'ppeRpeReady';

export const SETUP_CHECKLIST_SECTIONS = [
  {
    title: 'Atmosphere (L101 para 82d)',
    keys: ['initialGasTestComplete', 'ventilationInPlace'] as SetupChecklistKey[],
  },
  {
    title: 'Isolation & residues (L101 paras 82g–h)',
    keys: ['isolationComplete', 'residuesRemoved'] as SetupChecklistKey[],
  },
  {
    title: 'Access, communications & area (L101 paras 82c, 82n)',
    keys: ['areaSetUp', 'accessEgressVerified', 'communicationTested'] as SetupChecklistKey[],
  },
  {
    title: 'Fire, lighting & PPE (L101 paras 82k, 82o–p)',
    keys: ['firePreventionChecked', 'lightingVerified', 'ppeRpeReady'] as SetupChecklistKey[],
  },
  {
    title: 'Emergency & time limits (L101 paras 82s, 82t)',
    keys: ['rescueEquipmentReady', 'limitedTimeAgreed'] as SetupChecklistKey[],
  },
] as const;

export const SETUP_CHECKLIST_OPTIONS: SeedOption<SetupChecklistKey>[] = [
  { id: 'areaSetUp', label: 'Area set up, cordoned, and unauthorised entry prevented' },
  { id: 'isolationComplete', label: 'Isolation from gases, liquids, mechanical and electrical (LOTO)' },
  { id: 'ventilationInPlace', label: 'Ventilation in place and running (no oxygen enrichment)' },
  {
    id: 'initialGasTestComplete',
    label: 'Initial gas test complete — O₂, then flammable, then toxic (L101 para 96)',
  },
  { id: 'residuesRemoved', label: 'Residues removed or controlled where required' },
  { id: 'communicationTested', label: 'Communications tested inside, outside, and for emergency' },
  { id: 'accessEgressVerified', label: 'Access and egress adequate for rescue' },
  { id: 'lightingVerified', label: 'Adequate and suitable lighting verified' },
  { id: 'firePreventionChecked', label: 'Fire prevention measures in place' },
  { id: 'rescueEquipmentReady', label: 'Emergency rescue arrangements and equipment ready' },
  { id: 'limitedTimeAgreed', label: 'Working time limits agreed and logging in place' },
  { id: 'ppeRpeReady', label: 'PPE and RPE selected, inspected, and ready' },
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

export interface ApprovalEmailOption {
  id: string;
  label: string;
  email: string;
}

/** Predefined approver emails for document upload (optional). */
export const APPROVAL_EMAIL_OPTIONS: ApprovalEmailOption[] = [
  { id: 'client-rep', label: 'Client representative', email: 'client.approvals@example.com' },
  { id: 'permit-issuer', label: 'Permit issuer', email: 'permit.issuer@example.com' },
  { id: 'hse-advisor', label: 'HSE advisor', email: 'hse.advisor@example.com' },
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
  { id: 'rescue-confirmation', label: 'Emergency Rescue Confirmation', step: 11 },
  { id: 'close', label: 'Cancel Permit & Handover', step: 12 },
] as const;

export const HOLD_POINT_LABELS = {
  'rams-approval': 'CLIENT HOLD POINT: RAMS / rescue / permit approval',
  'entry-authorisation': 'CLIENT HOLD POINT: Permit issue / entry authorisation',
  'completion-inspection': 'CLIENT HOLD POINT: Completion inspection',
} as const;
