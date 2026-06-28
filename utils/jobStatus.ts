import type { Job, JobStatus } from '../types';
import { getStepIndex, isPreEntryWizardComplete, isTerminalJob } from './wizard';

export type JobDisplayStatus = JobStatus;

/** Every document has been submitted (submitted or accepted). */
export function isDocumentsSubmitted(job: Job): boolean {
  return job.documents.every((d) => d.status !== 'not-started');
}

/** Every document has passed review (accepted). */
export function areAllDocumentsAccepted(job: Job): boolean {
  return job.documents.length > 0 && job.documents.every((d) => d.status === 'accepted');
}

export function isBeforeHoldPointOne(job: Job): boolean {
  return job.furthestStepIndex < getStepIndex('hold-rams');
}

const PRESERVE_LIST_STATUS: JobStatus[] = [
  'closed',
  'completed',
  'normal-rams',
  'no-entry',
  'active',
  'in-practical',
  'suspended',
];

/** Ready for entry: all documents accepted and wizard steps 1–9 complete. */
export function isPermitApproved(job: Job): boolean {
  return areAllDocumentsAccepted(job) && isPreEntryWizardComplete(job);
}

export function getJobDisplayStatus(job: Job): JobDisplayStatus {
  if (job.status === 'closed' || job.status === 'completed') return job.status;
  if (job.status === 'in-practical') return 'in-practical';
  if (job.status === 'normal-rams' || job.status === 'no-entry') return job.status;
  if (job.status === 'active' || job.status === 'suspended') return job.status;

  if (isPermitApproved(job)) return 'approved';

  const hasDocProgress = job.documents.some((d) => d.status !== 'not-started');
  if (job.furthestStepIndex > 0 || hasDocProgress) return 'under-review';

  return job.status;
}

export function syncJobListStatus(job: Job, furthestIndex?: number): Partial<Job> {
  const furthest = furthestIndex ?? job.furthestStepIndex;

  if (PRESERVE_LIST_STATUS.includes(job.status)) {
    return {};
  }

  if (isPermitApproved(job)) {
    return { status: 'approved', permitStatus: 'approved' };
  }

  const hasDocProgress = job.documents.some((d) => d.status !== 'not-started');
  if (furthest > 0 || hasDocProgress) {
    return { status: 'under-review', permitStatus: 'awaiting-approval' };
  }

  return {};
}

export function isHistoryJob(job: Job): boolean {
  return job.status === 'completed' || job.status === 'closed';
}

export function isActiveJob(job: Job): boolean {
  return !isHistoryJob(job) && !isTerminalJob(job.status);
}

export function isJobReadyToComplete(job: Job): boolean {
  if (isHistoryJob(job) || isTerminalJob(job.status)) return false;
  return (
    job.entryLog.events.length > 0 ||
    job.furthestStepIndex >= getStepIndex('entry') ||
    job.status === 'active' ||
    job.status === 'suspended' ||
    job.status === 'completed'
  );
}
