import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import {
  CERTIFIED_PEOPLE,
  DEFAULT_SESSION_USER,
  DOCUMENT_OPTIONS,
  HOLD_POINT_LABELS,
  ROLE_OPTIONS,
  SCENARIO_ROUTE_OPTIONS,
  SETUP_CHECKLIST_OPTIONS,
  TRAINING_OPTIONS,
} from '../constants/seedData';
import type { SetupChecklistKey } from '../constants/seedData';
import { getPermitElementForDocument } from '../constants/l101';
import { CURRENT_SCHEMA_VERSION, migrateJobs } from '../services/migration';
import { saveJobs, loadJobs } from '../services/storage';
import type {
  CompetenceRecord,
  ConfinedSpaceClassification,
  DocumentSubmission,
  DocumentType,
  EntryEvent,
  GasReading,
  HoldPoint,
  HoldPointId,
  Job,
  PendingRescueConfirmation,
  PermitClosure,
  RoleAppointment,
  RoleType,
  ScenarioRouteId,
  ScopeOfWork,
  TrainingRecord,
  SetupChecklist,
  StepOutcome,
} from '../types';
import { syncJobListStatus } from '../utils/jobStatus';
import { syncScopeConfinedSpace } from '../utils/l101';
import { createDefaultSetup, defaultSetupItem, isRescueSetupItem } from '../utils/setup';
import { getStepIndex } from '../utils/wizard';

interface JobStore {
  jobs: Job[];
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  createJob: (meta: Pick<Job, 'title' | 'location' | 'clientName' | 'contractorName'>) => Job;
  deleteJob: (id: string) => void;
  updateJob: (id: string, patch: Partial<Job>) => void;
  updateScope: (id: string, scope: Partial<ScopeOfWork>) => void;
  updateClassification: (id: string, classification: Partial<ConfinedSpaceClassification>) => void;
  updateDocument: (id: string, docType: DocumentType, patch: Partial<DocumentSubmission>) => void;
  updateCompetence: (id: string, competence: Partial<CompetenceRecord>) => void;
  selectScenarioRoute: (id: string, routeId: ScenarioRouteId) => void;
  approveHoldPoint: (id: string, holdPointId: HoldPointId, approverName: string) => void;
  rejectHoldPoint: (id: string, holdPointId: HoldPointId, approverName: string, reason: string) => void;
  updateHoldPoint: (id: string, holdPointId: HoldPointId, patch: Partial<HoldPoint>) => void;
  updateSetup: (id: string, setup: Partial<SetupChecklist>) => void;
  updateSetupItem: (
    id: string,
    key: SetupChecklistKey,
    patch: Partial<SetupChecklist['items'][string]>,
  ) => void;
  addGasReading: (id: string, reading: Omit<GasReading, 'id'>) => void;
  addEntryEvent: (id: string, event: Omit<EntryEvent, 'id'>) => void;
  setPendingRescueConfirmation: (id: string, pending: PendingRescueConfirmation) => void;
  updatePendingRescueConfirmation: (
    id: string,
    patch: Partial<PendingRescueConfirmation>,
  ) => void;
  completeRescueConfirmation: (
    id: string,
    signature: Pick<PendingRescueConfirmation, 'signerName' | 'signedAt'>,
  ) => void;
  clearPendingRescueConfirmation: (id: string) => void;
  updateClosure: (id: string, closure: Partial<PermitClosure>) => void;
  setCurrentStep: (id: string, step: string) => void;
  recordStepProgress: (
    id: string,
    stepId: string,
    outcome: StepOutcome,
    furthestIndex: number,
  ) => void;
  mockRamsHoldPoint: (id: string) => void;
  mockSubmitAllDocuments: (id: string) => void;
  mockAssignCompetence: (id: string) => void;
  mockCompleteSetup: (id: string) => void;
  markJobComplete: (id: string) => void;
}

function createEmptyJob(
  meta: Pick<Job, 'title' | 'location' | 'clientName' | 'contractorName'>,
): Job {
  const now = new Date().toISOString();
  const holdPointIds = Object.keys(HOLD_POINT_LABELS) as HoldPointId[];

  return {
    id: randomUUID(),
    ...meta,
    status: 'draft',
    permitStatus: 'draft',
    currentStep: 'scope',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    stepOutcomes: {},
    furthestStepIndex: 0,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
    scope: {
      workTypes: [],
      isSubstantiallyEnclosed: null,
      specifiedRisks: [],
      workIntroducesSpecifiedRisk: null,
      isConfinedSpace: null,
      entryAvoidable: null,
      noEntryMethods: [],
      entryUnavoidableConfirmed: false,
      preEntryGates: {
        entryUnavoidable: false,
        assessmentCompleted: false,
        methodAcceptedByClient: false,
        safeSystemOfWorkInPlace: false,
        rescueArrangementsReady: false,
      },
    },
    classification: {
      spaceTypes: [],
      hazards: [],
      riskLevel: null,
      notes: '',
    },
    documents: DOCUMENT_OPTIONS.map(
      (doc): DocumentSubmission => ({
        type: doc.id,
        status: 'not-started',
        notes: '',
        updatedAt: null,
        l101SectionRef: getPermitElementForDocument(doc.id)?.id,
        approvalEmail: null,
        uploadedFileName: null,
      }),
    ),
    competence: {
      trainingRecords: [],
      roleAppointments: [],
    },
    scenarioRoutes: SCENARIO_ROUTE_OPTIONS.map((route) => ({
      id: route.id,
      label: route.label,
      selected: false,
    })),
    holdPoints: holdPointIds.map(
      (id): HoldPoint => ({
        id,
        label: HOLD_POINT_LABELS[id],
        state: 'pending',
        approverName: '',
        approvedAt: null,
        rejectionReason: '',
        approvalEmail: null,
        submittedAt: null,
      }),
    ),
    setup: createDefaultSetup(),
    entryLog: {
      events: [],
      gasReadings: [],
      pendingRescueConfirmation: null,
    },
    closure: {
      workCompleted: false,
      areaLeftSafe: false,
      equipmentRemoved: false,
      isolationsRemoved: false,
      handoverNotes: '',
      closedBy: '',
      closedAt: null,
      closedBySignatureAdded: false,
    },
  };
}

async function persist(jobs: Job[]) {
  await saveJobs(jobs);
}

function patchJob(jobs: Job[], id: string, patch: Partial<Job>): Job[] {
  return jobs.map((job) =>
    job.id === id ? { ...job, ...patch, updatedAt: new Date().toISOString() } : job,
  );
}

export const useJobStore = create<JobStore>((set, get) => ({
  jobs: [],
  isHydrated: false,

  hydrate: async () => {
    const raw = await loadJobs();
    const jobs = migrateJobs(raw);
    set({ jobs, isHydrated: true });
    void persist(jobs);
  },

  createJob: (meta) => {
    const job = createEmptyJob(meta);
    const jobs = [...get().jobs, job];
    set({ jobs });
    void persist(jobs);
    return job;
  },

  deleteJob: (id) => {
    const jobs = get().jobs.filter((job) => job.id !== id);
    set({ jobs });
    void persist(jobs);
  },

  updateJob: (id, patch) => {
    const jobs = patchJob(get().jobs, id, patch);
    set({ jobs });
    void persist(jobs);
  },

  updateScope: (id, scope) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      const merged = syncScopeConfinedSpace({ ...job.scope, ...scope });
      return { ...job, scope: merged, updatedAt: new Date().toISOString() };
    });
    set({ jobs });
    void persist(jobs);
  },

  updateClassification: (id, classification) => {
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? {
            ...job,
            classification: { ...job.classification, ...classification },
            updatedAt: new Date().toISOString(),
          }
        : job,
    );
    set({ jobs });
    void persist(jobs);
  },

  updateDocument: (id, docType, patch) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      const updated = {
        ...job,
        documents: job.documents.map((doc) =>
          doc.type === docType ? { ...doc, ...patch, updatedAt: new Date().toISOString() } : doc,
        ),
        updatedAt: new Date().toISOString(),
      };
      return { ...updated, ...syncJobListStatus(updated) };
    });
    set({ jobs });
    void persist(jobs);
  },

  updateCompetence: (id, competence) => {
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? {
            ...job,
            competence: { ...job.competence, ...competence },
            updatedAt: new Date().toISOString(),
          }
        : job,
    );
    set({ jobs });
    void persist(jobs);
  },

  selectScenarioRoute: (id, routeId) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      return {
        ...job,
        scenarioRoutes: job.scenarioRoutes.map((route) => ({
          ...route,
          selected: route.id === routeId,
        })),
        updatedAt: new Date().toISOString(),
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  approveHoldPoint: (id, holdPointId, approverName) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      return {
        ...job,
        holdPoints: job.holdPoints.map((hp) =>
          hp.id === holdPointId
            ? { ...hp, state: 'approved' as const, approverName, approvedAt: new Date().toISOString() }
            : hp,
        ),
        updatedAt: new Date().toISOString(),
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  rejectHoldPoint: (id, holdPointId, approverName, reason) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      return {
        ...job,
        holdPoints: job.holdPoints.map((hp) =>
          hp.id === holdPointId
            ? { ...hp, state: 'rejected' as const, approverName, rejectionReason: reason }
            : hp,
        ),
        updatedAt: new Date().toISOString(),
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  updateHoldPoint: (id, holdPointId, patch) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      return {
        ...job,
        holdPoints: job.holdPoints.map((hp) =>
          hp.id === holdPointId ? { ...hp, ...patch } : hp,
        ),
        updatedAt: new Date().toISOString(),
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  updateSetup: (id, setup) => {
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? { ...job, setup: { ...job.setup, ...setup }, updatedAt: new Date().toISOString() }
        : job,
    );
    set({ jobs });
    void persist(jobs);
  },

  updateSetupItem: (id, key, patch) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      const current = job.setup.items[key] ?? defaultSetupItem();
      return {
        ...job,
        setup: {
          ...job.setup,
          items: {
            ...job.setup.items,
            [key]: { ...current, ...patch },
          },
        },
        updatedAt: new Date().toISOString(),
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  addGasReading: (id, reading) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      return {
        ...job,
        entryLog: {
          ...job.entryLog,
          gasReadings: [...job.entryLog.gasReadings, { ...reading, id: randomUUID() }],
        },
        updatedAt: new Date().toISOString(),
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  addEntryEvent: (id, event) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      return {
        ...job,
        entryLog: {
          ...job.entryLog,
          events: [...job.entryLog.events, { ...event, id: randomUUID() }],
        },
        updatedAt: new Date().toISOString(),
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  setPendingRescueConfirmation: (id, pending) => {
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? {
            ...job,
            entryLog: { ...job.entryLog, pendingRescueConfirmation: pending },
            updatedAt: new Date().toISOString(),
          }
        : job,
    );
    set({ jobs });
    void persist(jobs);
  },

  updatePendingRescueConfirmation: (id, patch) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id || !job.entryLog.pendingRescueConfirmation) return job;
      return {
        ...job,
        entryLog: {
          ...job.entryLog,
          pendingRescueConfirmation: {
            ...job.entryLog.pendingRescueConfirmation,
            ...patch,
          },
        },
        updatedAt: new Date().toISOString(),
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  completeRescueConfirmation: (id, signature) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id || !job.entryLog.pendingRescueConfirmation) return job;

      const pending = {
        ...job.entryLog.pendingRescueConfirmation,
        ...signature,
      };
      const now = new Date().toISOString();
      const isSuspended = job.status === 'suspended';

      return {
        ...job,
        entryLog: {
          ...job.entryLog,
          events: [
            ...job.entryLog.events,
            {
              id: randomUUID(),
              type: pending.eventType,
              timestamp: now,
              personName: pending.personName,
              supervisorName: pending.supervisorName,
              notes: 'Rescue arrangements confirmed',
            },
          ],
          pendingRescueConfirmation: null,
        },
        status:
          pending.eventType === 're-entry' && isSuspended
            ? ('active' as const)
            : job.status,
        permitStatus:
          pending.eventType === 're-entry' && isSuspended
            ? ('active' as const)
            : job.permitStatus,
        updatedAt: now,
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  clearPendingRescueConfirmation: (id) => {
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? {
            ...job,
            entryLog: { ...job.entryLog, pendingRescueConfirmation: null },
            updatedAt: new Date().toISOString(),
          }
        : job,
    );
    set({ jobs });
    void persist(jobs);
  },

  updateClosure: (id, closure) => {
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? { ...job, closure: { ...job.closure, ...closure }, updatedAt: new Date().toISOString() }
        : job,
    );
    set({ jobs });
    void persist(jobs);
  },

  setCurrentStep: (id, step) => {
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? {
            ...job,
            currentStep: step,
            furthestStepIndex: Math.max(job.furthestStepIndex, getStepIndex(step)),
            updatedAt: new Date().toISOString(),
          }
        : job,
    );
    set({ jobs });
    void persist(jobs);
  },

  recordStepProgress: (id, stepId, outcome, furthestIndex) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      const updated = {
        ...job,
        stepOutcomes: { ...job.stepOutcomes, [stepId]: outcome },
        furthestStepIndex: Math.max(job.furthestStepIndex, furthestIndex),
        updatedAt: new Date().toISOString(),
      };
      return { ...updated, ...syncJobListStatus(updated, furthestIndex) };
    });
    set({ jobs });
    void persist(jobs);
  },

  mockRamsHoldPoint: (id) => {
    const now = new Date().toISOString();
    const requiredRoles: RoleType[] = ['confined-space-supervisor', 'permit-receiver'];

    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;

      const roleAppointments = [...job.competence.roleAppointments];
      for (const role of requiredRoles) {
        const appointment: RoleAppointment = {
          role,
          personId: '',
          personName: 'Mock Appointee',
          namedOnPermit: true,
        };
        const idx = roleAppointments.findIndex((r) => r.role === role);
        if (idx >= 0) roleAppointments[idx] = appointment;
        else roleAppointments.push(appointment);
      }

      return {
        ...job,
        documents: job.documents.map((doc) => ({
          ...doc,
          status: 'submitted' as const,
          updatedAt: now,
        })),
        competence: { ...job.competence, roleAppointments },
        holdPoints: job.holdPoints.map((hp) =>
          hp.id === 'rams-approval'
            ? {
                ...hp,
                state: 'approved' as const,
                approverName: 'Mock Client',
                approvedAt: now,
                rejectionReason: '',
              }
            : hp,
        ),
        status: 'approved' as const,
        permitStatus: 'approved' as const,
        updatedAt: now,
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  mockSubmitAllDocuments: (id) => {
    const now = new Date().toISOString();
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      const updated = {
        ...job,
        documents: job.documents.map((doc) => ({
          ...doc,
          status: 'accepted' as const,
          uploadedFileName: doc.uploadedFileName ?? 'mock-document.pdf',
          approvalEmail: null,
          updatedAt: now,
        })),
        updatedAt: now,
      };
      return { ...updated, ...syncJobListStatus(updated) };
    });
    set({ jobs });
    void persist(jobs);
  },

  mockAssignCompetence: (id) => {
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

    const roleAppointments: RoleAppointment[] = ROLE_OPTIONS.map((opt, index) => {
      const person = people[index % people.length];
      return {
        role: opt.id,
        personId: person.id,
        personName: person.name,
        namedOnPermit: opt.id === 'confined-space-supervisor' || opt.id === 'permit-receiver',
      };
    });

    const jobs = get().jobs.map((job) =>
      job.id === id
        ? {
            ...job,
            competence: { trainingRecords, roleAppointments },
            updatedAt: new Date().toISOString(),
          }
        : job,
    );
    set({ jobs });
    void persist(jobs);
  },

  mockCompleteSetup: (id) => {
    const now = new Date().toISOString();
    const signerName = DEFAULT_SESSION_USER.name;

    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;

      const items = { ...job.setup.items };
      for (const opt of SETUP_CHECKLIST_OPTIONS) {
        const existing = items[opt.id] ?? defaultSetupItem();
        const photo = { photoFileName: 'mock-setup-photo.jpg', complete: true };
        items[opt.id] = isRescueSetupItem(opt.id)
          ? {
              ...existing,
              ...photo,
              signerName,
              signedAt: now,
              signatureAdded: true,
            }
          : { ...existing, ...photo };
      }

      const gasReadings =
        job.entryLog.gasReadings.length > 0
          ? job.entryLog.gasReadings
          : [
              ...job.entryLog.gasReadings,
              {
                id: randomUUID(),
                timestamp: now,
                o2Percent: 20.9,
                lelPercent: 0,
                h2sPpm: 0,
                coPpm: 0,
                recordedBy: signerName,
                notes: 'Mock initial gas test',
                signedAt: now,
              },
            ];

      return {
        ...job,
        setup: {
          ...job.setup,
          items,
          notes: job.setup.notes.trim() || 'Mock setup complete.',
          finalSignerName: signerName,
          finalSignedAt: now,
          finalSignatureAdded: true,
        },
        entryLog: { ...job.entryLog, gasReadings },
        updatedAt: now,
      };
    });
    set({ jobs });
    void persist(jobs);
  },

  markJobComplete: (id) => {
    const now = new Date().toISOString();
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? {
            ...job,
            status: 'completed' as const,
            permitStatus: 'completed' as const,
            completedAt: now,
            updatedAt: now,
          }
        : job,
    );
    set({ jobs });
    void persist(jobs);
  },
}));
