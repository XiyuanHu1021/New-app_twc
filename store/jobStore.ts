import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import {
  DOCUMENT_OPTIONS,
  HOLD_POINT_LABELS,
  SCENARIO_ROUTE_OPTIONS,
} from '../constants/seedData';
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
  PermitClosure,
  RoleAppointment,
  RoleType,
  ScenarioRouteId,
  ScopeOfWork,
  SetupChecklist,
} from '../types';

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
  updateSetup: (id: string, setup: Partial<SetupChecklist>) => void;
  addGasReading: (id: string, reading: Omit<GasReading, 'id'>) => void;
  addEntryEvent: (id: string, event: Omit<EntryEvent, 'id'>) => void;
  updateClosure: (id: string, closure: Partial<PermitClosure>) => void;
  setCurrentStep: (id: string, step: string) => void;
  mockRamsHoldPoint: (id: string) => void;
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
    createdAt: now,
    updatedAt: now,
    scope: {
      workTypes: [],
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
      }),
    ),
    setup: {
      areaSetUp: false,
      isolationComplete: false,
      ventilationInPlace: false,
      initialGasTestComplete: false,
      rescueEquipmentReady: false,
      communicationTested: false,
      lightingVerified: false,
      notes: '',
    },
    entryLog: {
      events: [],
      gasReadings: [],
    },
    closure: {
      workCompleted: false,
      areaLeftSafe: false,
      equipmentRemoved: false,
      isolationsRemoved: false,
      handoverNotes: '',
      closedBy: '',
      closedAt: null,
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
    const jobs = await loadJobs();
    set({ jobs, isHydrated: true });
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
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? { ...job, scope: { ...job.scope, ...scope }, updatedAt: new Date().toISOString() }
        : job,
    );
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
      return {
        ...job,
        documents: job.documents.map((doc) =>
          doc.type === docType ? { ...doc, ...patch, updatedAt: new Date().toISOString() } : doc,
        ),
        updatedAt: new Date().toISOString(),
      };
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

  updateSetup: (id, setup) => {
    const jobs = get().jobs.map((job) =>
      job.id === id
        ? { ...job, setup: { ...job.setup, ...setup }, updatedAt: new Date().toISOString() }
        : job,
    );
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
    const jobs = patchJob(get().jobs, id, { currentStep: step });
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
}));
