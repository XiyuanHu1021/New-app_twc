import type { Job, JobStatus } from '../types';
import { getStepIndex, isTerminalJob } from './wizard';

export type JobDisplayStatus = JobStatus;

export function isDocumentsSubmitted(job: Job): boolean {
  return job.documents.every((d) => d.status !== 'not-started');
}

export function isBeforeHoldPointOne(job: Job): boolean {
  return job.furthestStepIndex < getStepIndex('hold-rams');
}

export function getJobDisplayStatus(job: Job): JobDisplayStatus {
  if (job.status === 'closed' || job.status === 'completed') return job.status;
  if (job.status === 'normal-rams' || job.status === 'no-entry') return job.status;
  if (isDocumentsSubmitted(job)) return 'approved';
  if (isBeforeHoldPointOne(job) && job.furthestStepIndex > 0) return 'under-review';
  return job.status;
}

export function syncJobListStatus(job: Job, furthestIndex?: number): Partial<Job> {
  const furthest = furthestIndex ?? job.furthestStepIndex;

  if (['closed', 'completed', 'normal-rams', 'no-entry'].includes(job.status)) {
    return {};
  }

  if (isDocumentsSubmitted(job)) {
    return { status: 'approved', permitStatus: 'approved' };
  }

  if (furthest < getStepIndex('hold-rams') && furthest > 0) {
    return { status: 'under-review', permitStatus: 'awaiting-approval' };
  }

  if (job.status === 'draft' || job.status === 'under-review') {
    return { status: 'in-progress', permitStatus: job.permitStatus === 'draft' ? 'awaiting-approval' : job.permitStatus };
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
