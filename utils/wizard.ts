import { router } from 'expo-router';
import { WIZARD_STEPS } from '../constants/seedData';
import type { Job, JobStatus } from '../types';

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

/** Move to the next wizard step without saving (e.g. read-only review). */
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

export function jobStepPath(jobId: string, stepId: string): string {
  return `/job/${jobId}/${stepId}`;
}

export function isTerminalJob(status: JobStatus): boolean {
  return status === 'normal-rams' || status === 'no-entry' || status === 'closed';
}

export function canAccessWizard(job: Job): boolean {
  return !isTerminalJob(job.status);
}

export type StepStatus = 'done' | 'current' | 'available' | 'locked';

function isBlockedByHoldPoint(job: Job, stepIdx: number): boolean {
  const hp1 = job.holdPoints.find((h) => h.id === 'rams-approval');
  const hp2 = job.holdPoints.find((h) => h.id === 'entry-authorisation');
  const hp3 = job.holdPoints.find((h) => h.id === 'completion-inspection');

  if (stepIdx >= getStepIndex('setup') && hp1?.state !== 'approved') return true;
  if (stepIdx >= getStepIndex('entry') && hp2?.state !== 'approved') return true;
  if (stepIdx >= getStepIndex('close') && hp3?.state !== 'approved') return true;
  return false;
}

export function getStepStatus(job: Job, stepId: string): StepStatus {
  const currentIdx = getStepIndex(job.currentStep);
  const stepIdx = getStepIndex(stepId);
  if (stepIdx < 0) return 'locked';

  if (isTerminalJob(job.status)) {
    if (stepIdx < currentIdx) return 'done';
    if (stepId === job.currentStep) return 'current';
    return 'locked';
  }

  if (stepId === job.currentStep) return 'current';
  if (stepIdx < currentIdx) return 'done';
  if (isBlockedByHoldPoint(job, stepIdx)) return 'locked';
  if (stepIdx === currentIdx + 1) return 'available';

  return 'locked';
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
