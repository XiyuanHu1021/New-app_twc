import type { Job } from '../types';
import { getStepIndex } from './wizard';

/** Whole job wizard is view-only (terminal outcomes). */
export function isTerminalJobReadOnly(job: Job): boolean {
  return job.status === 'closed' || job.status === 'normal-rams' || job.status === 'no-entry';
}

/** Per DESIGN.md §9 — completed/closed jobs are read-only except allowed steps. */
export function isStepReadOnly(job: Job, stepId: string): boolean {
  if (isTerminalJobReadOnly(job)) return true;

  if (job.status === 'completed') {
    return stepId !== 'hold-completion' && stepId !== 'close';
  }

  if (job.status === 'active' || job.status === 'suspended') {
    return getStepIndex(stepId) < getStepIndex('entry') && stepId !== job.currentStep;
  }

  if (job.status === 'approved' || job.status === 'awaiting-approval') {
    const idx = getStepIndex(stepId);
    const hp1 = job.holdPoints.find((h) => h.id === 'rams-approval');
    if (hp1?.state === 'approved' && idx < getStepIndex('setup') && stepId !== job.currentStep) {
      return true;
    }
  }

  return false;
}
