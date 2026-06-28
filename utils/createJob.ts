import { randomUUID } from 'expo-crypto';
import { CURRENT_SCHEMA_VERSION } from '../constants/schema';
import { DOCUMENT_OPTIONS, HOLD_POINT_LABELS, SCENARIO_ROUTE_OPTIONS } from '../constants/seedData';
import { getPermitElementForDocument } from '../constants/l101';
import type { DocumentSubmission, HoldPoint, HoldPointId, Job } from '../types';
import { DEFAULT_FIGURE1_CONFIRMATIONS } from '../types';
import { createDefaultSetup } from '../utils/setup';

export function createBaseJob(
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
      figure1Confirmations: { ...DEFAULT_FIGURE1_CONFIRMATIONS },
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
