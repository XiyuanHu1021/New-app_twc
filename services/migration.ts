import { getPermitElementForDocument } from '../constants/l101';
import { CURRENT_SCHEMA_VERSION } from '../constants/schema';
import { DEMO_JOBS } from '../constants/demoJobs';
import { CERTIFIED_PEOPLE, DOCUMENT_OPTIONS, SETUP_CHECKLIST_OPTIONS } from '../constants/seedData';
import type { DocumentSubmission, HoldPoint, Job, TrainingRecord } from '../types';
import { DEFAULT_FIGURE1_CONFIRMATIONS } from '../types';
import { syncScopeConfinedSpace } from '../utils/l101';
import { createDefaultSetup, defaultSetupItem } from '../utils/setup';

import { syncJobListStatus } from '../utils/jobStatus';

import { getStepIndex } from '../utils/wizard';

function migrateWizardProgress(job: Job): Pick<Job, 'currentStep' | 'furthestStepIndex' | 'stepOutcomes'> {
  let currentStep = job.currentStep;
  if (currentStep === 'hold-completion') {
    currentStep = 'close';
  }
  if (currentStep === 'rescue-confirmation') {
    currentStep = 'entry';
  }

  const stepOutcomes = { ...job.stepOutcomes };
  if (stepOutcomes['hold-completion']) {
    delete stepOutcomes['hold-completion'];
  }
  if (stepOutcomes['rescue-confirmation']) {
    delete stepOutcomes['rescue-confirmation'];
  }

  const furthestStepIndex = Math.max(
    0,
    Math.min(
      job.furthestStepIndex ?? 0,
      getStepIndex('close'),
    ),
  );

  return { currentStep, furthestStepIndex, stepOutcomes };
}

function migrateEntryLog(entryLog: Job['entryLog']): Job['entryLog'] {
  return {
    events: entryLog.events ?? [],
    gasReadings: entryLog.gasReadings ?? [],
    pendingRescueConfirmation: entryLog.pendingRescueConfirmation ?? null,
  };
}

function migrateSetup(job: Job): Job['setup'] {
  const base = createDefaultSetup();
  const existing = job.setup as Job['setup'] & Record<string, unknown>;

  if (existing.items && typeof existing.items === 'object') {
    const mergedItems = { ...base.items };
    for (const opt of SETUP_CHECKLIST_OPTIONS) {
      const item = (existing.items as Job['setup']['items'])[opt.id];
      if (item) mergedItems[opt.id] = { ...defaultSetupItem(), ...item };
    }
    return {
      items: mergedItems,
      notes: existing.notes ?? '',
      finalSignerName: existing.finalSignerName ?? '',
      finalSignedAt: existing.finalSignedAt ?? null,
      finalSignatureAdded: existing.finalSignatureAdded ?? false,
    };
  }

  const legacy = existing as Record<string, boolean | string>;
  for (const opt of SETUP_CHECKLIST_OPTIONS) {
    if (legacy[opt.id] === true) {
      base.items[opt.id] = {
        ...defaultSetupItem(),
        complete: true,
        photoFileName: 'legacy-photo.jpg',
      };
    }
  }
  base.notes = typeof legacy.notes === 'string' ? legacy.notes : '';
  return base;
}

function migrateScope(job: Job): Job['scope'] {
  const scope = job.scope as Job['scope'] & {
    isSubstantiallyEnclosed?: boolean | null;
    specifiedRisks?: Job['scope']['specifiedRisks'];
    workIntroducesSpecifiedRisk?: boolean | null;
  };

  const migrated = {
    ...scope,
    isSubstantiallyEnclosed: scope.isSubstantiallyEnclosed ?? (scope.isConfinedSpace === false ? false : null),
    specifiedRisks: scope.specifiedRisks ?? (scope.isConfinedSpace === true ? ['gas-fume-vapour-or-lack-of-oxygen' as const] : []),
    workIntroducesSpecifiedRisk: scope.workIntroducesSpecifiedRisk ?? null,
    figure1Confirmations:
      scope.figure1Confirmations ??
      (job.stepOutcomes['scope-entry'] === 'complete' || job.stepOutcomes['scope-entry'] === 'skipped'
        ? {
            enclosure: true,
            specifiedRisks: true,
            workIntroducesRisk: true,
            entryDecision: true,
          }
        : { ...DEFAULT_FIGURE1_CONFIRMATIONS }),
  };

  return syncScopeConfinedSpace(migrated);
}

function migrateDocuments(job: Job): DocumentSubmission[] {
  const byType = new Map(job.documents.map((d) => [d.type, d]));
  return DOCUMENT_OPTIONS.map((opt) => {
    const existing = byType.get(opt.id);
    const element = getPermitElementForDocument(opt.id);
    return {
      type: opt.id,
      status: existing?.status ?? 'not-started',
      notes: existing?.notes ?? '',
      updatedAt: existing?.updatedAt ?? null,
      l101SectionRef: element?.id,
      approvalEmail: existing?.approvalEmail ?? null,
      uploadedFileName: existing?.uploadedFileName ?? null,
    };
  });
}

function migrateTrainingRecords(records: TrainingRecord[]): TrainingRecord[] {
  return records.map((record) => {
    if (record.personId) return record;
    const match = CERTIFIED_PEOPLE.find((p) => p.name === record.personName);
    return {
      ...record,
      personId: match?.id ?? `legacy-${record.personName.trim().toLowerCase().replace(/\s+/g, '-')}`,
    };
  });
}

function migrateRoleAppointments(
  appointments: Job['competence']['roleAppointments'],
  trainingRecords: TrainingRecord[],
): Job['competence']['roleAppointments'] {
  return appointments.map((appointment) => {
    if (appointment.personId) return appointment;
    if (!appointment.personName.trim()) {
      return { ...appointment, personId: '' };
    }
    const fromTraining = trainingRecords.find((r) => r.personName === appointment.personName);
    const fromCertified = CERTIFIED_PEOPLE.find((p) => p.name === appointment.personName);
    return {
      ...appointment,
      personId: fromTraining?.personId ?? fromCertified?.id ?? '',
    };
  });
}

function migrateHoldPoints(holdPoints: HoldPoint[]): HoldPoint[] {
  return holdPoints.map((hp) => ({
    ...hp,
    label: 'CLIENT HOLD POINT',
    approvalEmail: hp.approvalEmail ?? null,
    submittedAt: hp.submittedAt ?? null,
  }));
}

export function migrateJob(job: Job): Job {
  const version = job.schemaVersion ?? 1;
  const withProgress =
    version >= 3
      ? job
      : {
          ...job,
          stepOutcomes: job.stepOutcomes ?? {},
          furthestStepIndex:
            job.furthestStepIndex ?? Math.max(0, getStepIndex(job.currentStep)),
        };

  const wizardProgress = migrateWizardProgress(withProgress);

  if (version >= CURRENT_SCHEMA_VERSION) {
    const migrated = {
      ...withProgress,
      ...wizardProgress,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      completedAt: withProgress.completedAt ?? null,
      scope: syncScopeConfinedSpace(withProgress.scope),
      setup: migrateSetup(withProgress),
      documents: migrateDocuments(withProgress),
      holdPoints: migrateHoldPoints(withProgress.holdPoints),
      competence: {
        ...withProgress.competence,
        trainingRecords: migrateTrainingRecords(withProgress.competence.trainingRecords),
        roleAppointments: migrateRoleAppointments(
          withProgress.competence.roleAppointments,
          migrateTrainingRecords(withProgress.competence.trainingRecords),
        ),
      },
      entryLog: migrateEntryLog(withProgress.entryLog),
      stepOutcomes: wizardProgress.stepOutcomes,
      furthestStepIndex: wizardProgress.furthestStepIndex,
    };
    return { ...migrated, ...syncJobListStatus(migrated) };
  }

  const migrated = {
    ...withProgress,
    ...wizardProgress,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    completedAt:
      withProgress.completedAt ??
      (withProgress.status === 'completed' || withProgress.status === 'closed'
        ? withProgress.updatedAt
        : null),
    scope: migrateScope(withProgress),
    setup: migrateSetup(withProgress),
    documents: migrateDocuments(withProgress),
    holdPoints: migrateHoldPoints(withProgress.holdPoints),
    competence: {
      ...withProgress.competence,
      trainingRecords: migrateTrainingRecords(withProgress.competence.trainingRecords),
      roleAppointments: migrateRoleAppointments(
        withProgress.competence.roleAppointments,
        migrateTrainingRecords(withProgress.competence.trainingRecords),
      ),
    },
    entryLog: migrateEntryLog(withProgress.entryLog),
    stepOutcomes: wizardProgress.stepOutcomes,
    furthestStepIndex: wizardProgress.furthestStepIndex,
  };
  return { ...migrated, ...syncJobListStatus(migrated) };
}

export function migrateJobs(jobs: Job[]): Job[] {
  const needsDemoSeed =
    jobs.length === 0 || jobs.some((j) => (j.schemaVersion ?? 1) < CURRENT_SCHEMA_VERSION);
  if (needsDemoSeed) {
    return DEMO_JOBS.map(migrateJob);
  }
  return jobs.map(migrateJob);
}

export { CURRENT_SCHEMA_VERSION };
