import { router } from 'expo-router';
import { CLOSURE_CHECKLIST_OPTIONS, WIZARD_STEPS } from '../constants/seedData';
import type { ClosureChecklistKey } from '../constants/seedData';
import { deriveConfinedSpaceStatus, isFigure1Complete } from './l101';
import { isPendingRescueConfirmationComplete } from './rescueConfirmation';
import { isSetupChecklistComplete } from './setup';
import type { Job, JobStatus, StepDisplayState, StepOutcome } from '../types';

export const TOTAL_WIZARD_STEPS = WIZARD_STEPS.length;

export function getStepNumber(stepId: string): number {
  return WIZARD_STEPS.find((s) => s.id === stepId)?.step ?? 1;
}

export function getStepIndex(stepId: string): number {
  return WIZARD_STEPS.findIndex((s) => s.id === stepId);
}

export function getNextStepId(currentStepId: string): string | null {
  const idx = getStepIndex(currentStepId);
  if (idx < 0 || idx >= WIZARD_STEPS.length - 1) return null;
  return WIZARD_STEPS[idx + 1].id;
}

export function getPrevStepId(currentStepId: string): string | null {
  const idx = getStepIndex(currentStepId);
  if (idx <= 0) return null;
  return WIZARD_STEPS[idx - 1].id;
}

export function jobStepPath(jobId: string, stepId: string): string {
  return `/job/${jobId}/${stepId}`;
}

export function isTerminalJob(status: JobStatus): boolean {
  return status === 'normal-rams' || status === 'no-entry' || status === 'closed';
}

export function canAccessWizard(job: Job): boolean {
  return !isTerminalJob(job.status);
}

/** Gated steps block Next until requirements are met. */
const GATED_STEP_IDS = new Set([
  'hold-rams',
  'setup',
  'hold-entry',
  'rescue-confirmation',
  'close',
]);

export function isStepRequirementsMet(job: Job, stepId: string): boolean {
  switch (stepId) {
    case 'scope':
      return job.scope.workTypes.length > 0;
    case 'scope-entry':
      return isScopeEntryComplete(job);
    case 'classification':
      return isClassificationComplete(job);
    case 'documents':
      return isDocumentsComplete(job);
    case 'competence':
      return isCompetenceComplete(job);
    case 'scenario':
      return isScenarioComplete(job);
    case 'hold-rams':
      return job.holdPoints.find((h) => h.id === 'rams-approval')?.state === 'approved';
    case 'setup':
      return isSetupComplete(job);
    case 'hold-entry':
      return job.holdPoints.find((h) => h.id === 'entry-authorisation')?.state === 'approved';
    case 'entry':
      return job.entryLog.events.some((e) => e.type === 'entry');
    case 'rescue-confirmation':
      return isPendingRescueConfirmationComplete(job.entryLog.pendingRescueConfirmation);
    case 'close':
      return isCloseComplete(job);
    default:
      return false;
  }
}

function isScopeEntryComplete(job: Job): boolean {
  const s = job.scope;
  if (s.isSubstantiallyEnclosed === null) return false;
  if (!s.isSubstantiallyEnclosed) return true;
  if (!isFigure1Complete(s)) return false;
  if (deriveConfinedSpaceStatus(s) === false) return true;
  if (s.entryAvoidable === null) return false;
  if (s.entryAvoidable) return s.noEntryMethods.length > 0;
  return (
    s.entryUnavoidableConfirmed && Object.values(s.preEntryGates).every(Boolean)
  );
}

function isClassificationComplete(job: Job): boolean {
  const c = job.classification;
  return c.spaceTypes.length > 0 && c.hazards.length > 0 && c.riskLevel !== null;
}

function isDocumentsComplete(job: Job): boolean {
  return job.documents.every((d) => d.status !== 'not-started');
}

function isCompetenceComplete(job: Job): boolean {
  const supervisor = job.competence.roleAppointments.find(
    (r) => r.role === 'confined-space-supervisor',
  );
  const permitReceiver = job.competence.roleAppointments.find((r) => r.role === 'permit-receiver');
  return Boolean(supervisor?.personName.trim() && permitReceiver?.personName.trim());
}

function isScenarioComplete(job: Job): boolean {
  return job.scenarioRoutes.some((r) => r.selected);
}

function isSetupComplete(job: Job): boolean {
  const checklistDone = isSetupChecklistComplete(job.setup);
  const finalSigned = Boolean(job.setup.finalSignedAt && job.setup.finalSignerName?.trim());
  return checklistDone && finalSigned && job.entryLog.gasReadings.length > 0;
}

function isCloseComplete(job: Job): boolean {
  if (job.status === 'closed') return true;
  const allChecked = CLOSURE_CHECKLIST_OPTIONS.every(
    (opt) => job.closure[opt.id as ClosureChecklistKey],
  );
  return allChecked && Boolean(job.closure.closedAt && job.closure.closedBy.trim());
}

function holdPointApproved(job: Job, id: 'rams-approval' | 'entry-authorisation' | 'completion-inspection') {
  return job.holdPoints.find((h) => h.id === id)?.state === 'approved';
}

/** Blocks leaving a gated step via Next. */
export function getStepLeaveGateError(job: Job, stepId: string): string | null {
  if (!GATED_STEP_IDS.has(stepId)) return null;

  switch (stepId) {
    case 'hold-rams': {
      const submitted = job.documents.filter((d) => d.status !== 'not-started').length;
      const total = job.documents.length;
      const supervisor = job.competence.roleAppointments.find(
        (r) => r.role === 'confined-space-supervisor',
      );
      const permitReceiver = job.competence.roleAppointments.find(
        (r) => r.role === 'permit-receiver',
      );
      if (submitted < total) {
        return 'All documents must be submitted before Hold Point 1 can be approved.';
      }
      if (!supervisor?.personName.trim() || !permitReceiver?.personName.trim()) {
        return 'Appoint Supervisor and Permit Receiver before approval.';
      }
      const hp = job.holdPoints.find((h) => h.id === 'rams-approval');
      if (!holdPointApproved(job, 'rams-approval')) {
        if (!hp?.submittedAt) {
          return 'Send the client hold point for approval before you can continue.';
        }
        return 'Hold Point 1 must be approved before you can continue.';
      }
      return null;
    }
    case 'setup':
      if (!isSetupComplete(job)) {
        return 'Complete all checklist items (with photos), record an initial gas reading, and sign off the checklist.';
      }
      return null;
    case 'hold-entry': {
      const hp = job.holdPoints.find((h) => h.id === 'entry-authorisation');
      if (!holdPointApproved(job, 'entry-authorisation')) {
        if (!hp?.submittedAt) {
          return 'Send the hold point for client approval (or use Mock approve) before you can continue.';
        }
        return 'Hold Point 2 must be approved before you can continue.';
      }
      return null;
    }
    case 'rescue-confirmation':
      if (!isPendingRescueConfirmationComplete(job.entryLog.pendingRescueConfirmation)) {
        return 'Complete emergency rescue confirmation before you can continue.';
      }
      return null;
    case 'close':
      if (!isCloseComplete(job)) {
        return 'Complete the closure checklist and sign to close the permit.';
      }
      return null;
    default:
      return null;
  }
}

/** Blocks entering a step when prior gated steps are not complete. */
export function getStepEnterGateError(job: Job, targetStepId: string): string | null {
  switch (targetStepId) {
    case 'setup':
      if (!isStepRequirementsMet(job, 'hold-rams')) {
        return 'Complete Hold Point 1 (Step 7) before pre-entry setup.';
      }
      return null;
    case 'hold-entry':
      if (!isStepRequirementsMet(job, 'hold-rams')) {
        return 'Complete Hold Point 1 (Step 7) before entry authorisation.';
      }
      if (!isStepRequirementsMet(job, 'setup')) {
        return 'Complete pre-entry setup (Step 8) before entry authorisation.';
      }
      return null;
    case 'entry':
      if (!isStepRequirementsMet(job, 'hold-entry')) {
        return 'Complete Hold Point 2 (Step 9) before entry.';
      }
      return null;
    case 'rescue-confirmation':
      if (!isStepRequirementsMet(job, 'hold-entry')) {
        return 'Complete Hold Point 2 (Step 9) before rescue confirmation.';
      }
      return null;
    case 'close':
      if (!isStepRequirementsMet(job, 'rescue-confirmation')) {
        return 'Complete emergency rescue confirmation (Step 11) before closing the permit.';
      }
      return null;
    default:
      return null;
  }
}

export function getStepDisplayState(job: Job, stepId: string): StepDisplayState {
  if (stepId === job.currentStep) return 'current';

  const idx = getStepIndex(stepId);
  if (idx < 0) return 'upcoming';
  if (idx > job.furthestStepIndex) return 'upcoming';

  const outcome = job.stepOutcomes[stepId];
  if (outcome === 'complete') return 'complete';
  if (outcome === 'skipped') return 'skipped';

  return isStepRequirementsMet(job, stepId) ? 'complete' : 'skipped';
}

export function getStepDisplayColor(state: StepDisplayState): string {
  switch (state) {
    case 'current':
      return '#0066cc';
    case 'upcoming':
      return '#bdbdbd';
    case 'complete':
      return '#2e7d32';
    case 'skipped':
      return '#c62828';
  }
}

export function getStepDisplayTextColor(state: StepDisplayState): string {
  return state === 'upcoming' ? '#757575' : '#fff';
}

export type AttemptWizardNextResult = { ok: true } | { ok: false; error?: string };

export function attemptWizardNext(
  job: Job,
  jobId: string,
  currentStepId: string,
  readOnly: boolean,
  recordStepProgress: (
    id: string,
    stepId: string,
    outcome: StepOutcome,
    furthestIndex: number,
  ) => void,
  setCurrentStep: (id: string, step: string) => void,
): AttemptWizardNextResult {
  const next = getNextStepId(currentStepId);
  if (!next) return { ok: false };

  if (readOnly) {
    setCurrentStep(jobId, next);
    router.push(jobStepPath(jobId, next));
    return { ok: true };
  }

  const leaveError = getStepLeaveGateError(job, currentStepId);
  if (leaveError) return { ok: false, error: leaveError };

  const enterError = getStepEnterGateError(job, next);
  if (enterError) return { ok: false, error: enterError };

  const outcome: StepOutcome = isStepRequirementsMet(job, currentStepId) ? 'complete' : 'skipped';
  recordStepProgress(jobId, currentStepId, outcome, getStepIndex(next));
  setCurrentStep(jobId, next);
  router.push(jobStepPath(jobId, next));
  return { ok: true };
}

/** Record progress and navigate without gate checks (e.g. scope-entry terminal paths). */
export function recordStepAndNavigate(
  job: Job,
  jobId: string,
  fromStepId: string,
  toStepId: string,
  recordStepProgress: (
    id: string,
    stepId: string,
    outcome: StepOutcome,
    furthestIndex: number,
  ) => void,
  setCurrentStep: (id: string, step: string) => void,
): void {
  const outcome: StepOutcome = isStepRequirementsMet(job, fromStepId) ? 'complete' : 'skipped';
  recordStepProgress(jobId, fromStepId, outcome, getStepIndex(toStepId));
  setCurrentStep(jobId, toStepId);
  router.push(jobStepPath(jobId, toStepId));
}

/** Move to the next wizard step without saving (read-only review). */
export function advanceToNextStep(
  jobId: string,
  currentStepId: string,
  setCurrentStep: (jobId: string, step: string) => void,
): void {
  const next = getNextStepId(currentStepId);
  if (!next) return;
  setCurrentStep(jobId, next);
  router.push(jobStepPath(jobId, next));
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
