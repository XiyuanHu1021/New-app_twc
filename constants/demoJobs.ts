import { randomUUID } from 'expo-crypto';
import { CURRENT_SCHEMA_VERSION } from '../constants/schema';
import {
  CERTIFIED_PEOPLE,
  DEFAULT_SESSION_USER,
  ROLE_OPTIONS,
  SETUP_CHECKLIST_OPTIONS,
  TRAINING_OPTIONS,
} from '../constants/seedData';
import type { EntryEvent, GasReading, Job, StepOutcome, TrainingRecord } from '../types';
import { createBaseJob } from '../utils/createJob';
import { syncScopeConfinedSpace } from '../utils/l101';
import { defaultSetupItem, isRescueSetupItem } from '../utils/setup';
import { getStepIndex } from '../utils/wizard';

const now = Date.now();
const justNow = () => new Date().toISOString();
const hoursAgo = (h: number) => new Date(now - h * 60 * 60 * 1000).toISOString();
const minutesAgo = (m: number) => new Date(now - m * 60 * 1000).toISOString();
const daysAgo = (d: number) => new Date(now - d * 24 * 60 * 60 * 1000).toISOString();

const PRE_ENTRY_STEP_IDS = [
  'scope',
  'scope-entry',
  'classification',
  'documents',
  'competence',
  'scenario',
  'hold-rams',
  'setup',
  'hold-entry',
] as const;

export const DEMO_JOB_IDS = {
  tank7: '00000000-0000-4000-8000-000000000001',
  culvert: '00000000-0000-4000-8000-000000000002',
  boiler: '00000000-0000-4000-8000-000000000003',
  sewer: '00000000-0000-4000-8000-000000000004',
  silo: '00000000-0000-4000-8000-000000000005',
  pump: '00000000-0000-4000-8000-000000000006',
} as const;

const DEMO_META = {
  clientName: 'Meridian Energy Ltd',
  contractorName: 'SafeEntry Contractors',
} as const;

function withAllDocsAccepted(job: Job): Job {
  const ts = daysAgo(3);
  return {
    ...job,
    documents: job.documents.map((d) => ({
      ...d,
      status: 'accepted' as const,
      uploadedFileName: d.uploadedFileName ?? 'permit-document.pdf',
      updatedAt: ts,
    })),
  };
}

function withPartialDocsSubmitted(job: Job): Job {
  const ts = daysAgo(2);
  return {
    ...job,
    documents: job.documents.map((d, index) =>
      index < 2
        ? {
            ...d,
            status: 'submitted' as const,
            uploadedFileName: 'permit-document.pdf',
            updatedAt: ts,
          }
        : d,
    ),
  };
}

function withFullCompetence(job: Job): Job {
  const people = CERTIFIED_PEOPLE;
  const trainingRecords: TrainingRecord[] = TRAINING_OPTIONS.map((opt, index) => {
    const person = people[index % people.length];
    return {
      type: opt.id,
      personId: person.id,
      personName: person.name,
      certificateConfirmed: true,
    };
  });

  const roleAppointments = ROLE_OPTIONS.map((opt, index) => {
    const person = people[index % people.length];
    return {
      role: opt.id,
      personId: person.id,
      personName: person.name,
      namedOnPermit: opt.id === 'confined-space-supervisor' || opt.id === 'permit-receiver',
    };
  });

  return {
    ...job,
    competence: { trainingRecords, roleAppointments },
  };
}

function withHoldPointsApproved(
  job: Job,
  ids: Array<'rams-approval' | 'entry-authorisation'> = ['rams-approval', 'entry-authorisation'],
): Job {
  const approvedAt = daysAgo(2);
  return {
    ...job,
    holdPoints: job.holdPoints.map((hp) =>
      ids.includes(hp.id as (typeof ids)[number])
        ? {
            ...hp,
            state: 'approved' as const,
            approverName: 'Client Representative',
            approvedAt,
            submittedAt: approvedAt,
            approvalEmail: hp.approvalEmail ?? 'approver@client.com',
            rejectionReason: '',
          }
        : hp,
    ),
  };
}

function withSetupComplete(job: Job): { job: Job; gasReadings: GasReading[] } {
  const ts = daysAgo(1);
  const signerName = DEFAULT_SESSION_USER.name;
  const items = { ...job.setup.items };

  for (const opt of SETUP_CHECKLIST_OPTIONS) {
    const existing = items[opt.id] ?? defaultSetupItem();
    const photo = { photoFileName: 'setup-photo.jpg', complete: true };
    items[opt.id] = isRescueSetupItem(opt.id)
      ? {
          ...existing,
          ...photo,
          signerName,
          signedAt: ts,
          signatureAdded: true,
        }
      : { ...existing, ...photo };
  }

  const gasReadings: GasReading[] = [
    {
      id: randomUUID(),
      timestamp: ts,
      o2Percent: 20.9,
      lelPercent: 0,
      h2sPpm: 0,
      coPpm: 0,
      recordedBy: signerName,
      notes: 'Pre-entry test',
      signedAt: ts,
    },
  ];

  return {
    job: {
      ...job,
      setup: {
        ...job.setup,
        items,
        notes: job.setup.notes.trim() || 'Demo setup complete.',
        finalSignerName: signerName,
        finalSignedAt: ts,
        finalSignatureAdded: true,
      },
      entryLog: {
        ...job.entryLog,
        gasReadings,
        pendingRescueConfirmation: null,
      },
    },
    gasReadings,
  };
}

function withScopeAndClassification(job: Job): Job {
  return {
    ...job,
    scope: syncScopeConfinedSpace({
      ...job.scope,
      workTypes: ['inspection-only'],
      isSubstantiallyEnclosed: true,
      specifiedRisks: ['gas-fume-vapour-or-lack-of-oxygen'],
      workIntroducesSpecifiedRisk: false,
      entryAvoidable: false,
      noEntryMethods: [],
      entryUnavoidableConfirmed: true,
      preEntryGates: {
        entryUnavoidable: true,
        assessmentCompleted: true,
        methodAcceptedByClient: true,
        safeSystemOfWorkInPlace: true,
        rescueArrangementsReady: true,
      },
      figure1Confirmations: {
        enclosure: true,
        specifiedRisks: true,
        workIntroducesRisk: true,
        entryDecision: true,
      },
    }),
    classification: {
      spaceTypes: ['tank'],
      hazards: ['oxygen-deficiency'],
      riskLevel: 'medium-risk',
      notes: 'Demo risk assessment complete.',
    },
  };
}

function withScenarioSelected(job: Job): Job {
  const firstRouteId = job.scenarioRoutes[0]?.id;
  if (!firstRouteId) return job;
  return {
    ...job,
    scenarioRoutes: job.scenarioRoutes.map((route) => ({
      ...route,
      selected: route.id === firstRouteId,
    })),
  };
}

function withPreEntryStepOutcomes(job: Job): Job {
  const stepOutcomes = PRE_ENTRY_STEP_IDS.reduce(
    (acc, id) => {
      acc[id] = 'complete';
      return acc;
    },
    {} as Record<string, StepOutcome>,
  );
  return { ...job, stepOutcomes };
}

/** Steps 1–9 fully filled — required before a job appears on the Live tab. */
function preEntryWizardComplete(job: Job): Job {
  let j = withScopeAndClassification(job);
  j = withAllDocsAccepted(j);
  j = withFullCompetence(j);
  j = withScenarioSelected(j);
  j = withHoldPointsApproved(j);
  const { job: withSetup, gasReadings } = withSetupComplete(j);
  j = withPreEntryStepOutcomes(withSetup);
  return {
    ...j,
    status: 'active',
    permitStatus: 'active',
    currentStep: 'entry',
    furthestStepIndex: getStepIndex('entry'),
    entryLog: {
      ...j.entryLog,
      gasReadings,
      pendingRescueConfirmation: null,
    },
  };
}

function base(
  id: string,
  meta: Parameters<typeof createBaseJob>[0],
  patch: Partial<Job> = {},
): Job {
  return {
    ...createBaseJob(meta),
    id,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    createdAt: daysAgo(7),
    updatedAt: new Date().toISOString(),
    ...patch,
  };
}

function entryEvent(
  type: EntryEvent['type'],
  timestamp: string,
  personName: string,
  supervisorName = 'James Chen',
): EntryEvent {
  return {
    id: randomUUID(),
    type,
    timestamp,
    personName,
    supervisorName,
    notes: '',
  };
}

function liveJobWithEvents(job: Job, events: EntryEvent[], status: Job['status']): Job {
  const gasReadings = job.entryLog.gasReadings;
  return {
    ...job,
    status,
    permitStatus: 'active',
    entryLog: {
      events,
      gasReadings,
      pendingRescueConfirmation: null,
    },
  };
}

export function buildDemoJobs(): Job[] {
  const tank7 = liveJobWithEvents(
    preEntryWizardComplete(
      base(DEMO_JOB_IDS.tank7, {
        ...DEMO_META,
        title: 'Tank 7 — quarterly inspection',
        location: 'North refinery, Tank farm',
      }),
    ),
    [entryEvent('entry', justNow(), 'James Chen')],
    'active',
  );

  const culvert = liveJobWithEvents(
    preEntryWizardComplete(
      base(DEMO_JOB_IDS.culvert, {
        ...DEMO_META,
        clientName: 'National Highways',
        title: 'Culvert CC-14 — debris clearance',
        location: 'Highway maintenance yard, Section C',
      }),
    ),
    [
      entryEvent('entry', hoursAgo(3), 'Sarah Mitchell'),
      entryEvent('exit', hoursAgo(2.5), 'Sarah Mitchell'),
      entryEvent('re-entry', justNow(), 'Sarah Mitchell'),
    ],
    'active',
  );

  const boiler = liveJobWithEvents(
    preEntryWizardComplete(
      base(DEMO_JOB_IDS.boiler, {
        ...DEMO_META,
        clientName: 'Industrial Heat Solutions',
        title: 'Boiler house pit — valve replacement',
        location: 'Plant B, basement level',
      }),
    ),
    [
      entryEvent('entry', daysAgo(1), 'James Chen'),
      entryEvent('exit', daysAgo(1), 'James Chen'),
    ],
    'in-practical',
  );

  const sewer = (() => {
    let j = base(DEMO_JOB_IDS.sewer, {
      ...DEMO_META,
      clientName: 'City Utilities PLC',
      title: 'Sewer manhole MH-22 — CCTV follow-up',
      location: 'Riverside industrial estate',
    });
    j = withAllDocsAccepted(j);
    j = withHoldPointsApproved(j);
    const { job: withSetup } = withSetupComplete(j);
    return {
      ...withSetup,
      status: 'under-review' as const,
      permitStatus: 'awaiting-approval' as const,
      currentStep: 'entry',
      furthestStepIndex: getStepIndex('entry'),
    };
  })();

  const silo = (() => {
    let j = base(DEMO_JOB_IDS.silo, {
      ...DEMO_META,
      clientName: 'AgriStore Ltd',
      title: 'Storage silo S-04 — internal survey',
      location: 'Grain terminal, Bay 4',
    });
    j = withAllDocsAccepted(j);
    j = withHoldPointsApproved(j);
    const { job: withSetup } = withSetupComplete(j);
    return {
      ...withSetup,
      status: 'under-review' as const,
      permitStatus: 'awaiting-approval' as const,
      currentStep: 'setup',
      furthestStepIndex: getStepIndex('setup'),
    };
  })();

  const pump = (() => {
    let j = base(DEMO_JOB_IDS.pump, {
      clientName: 'AquaServe Municipal',
      contractorName: DEMO_META.contractorName,
      title: 'Pump room PR-2 — annual maintenance',
      location: 'Water treatment plant',
    });
    j = withPartialDocsSubmitted(j);
    return {
      ...j,
      status: 'under-review' as const,
      permitStatus: 'awaiting-approval' as const,
      currentStep: 'documents',
      furthestStepIndex: getStepIndex('documents'),
    };
  })();

  return [tank7, culvert, boiler, sewer, silo, pump];
}

export const DEMO_JOBS = buildDemoJobs();

export function isDemoJobId(id: string): boolean {
  return Object.values(DEMO_JOB_IDS).includes(id as (typeof DEMO_JOB_IDS)[keyof typeof DEMO_JOB_IDS]);
}
