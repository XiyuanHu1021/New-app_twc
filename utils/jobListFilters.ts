import type { Job } from '../types';
import { getActiveEntrySession } from './entrySession';
import { isActiveJob } from './jobStatus';
import { isPreEntryWizardComplete } from './wizard';

export type JobsHomeTab = 'live' | 'pre-entry';

export function hasRecordedEntry(job: Job): boolean {
  return job.entryLog.events.some((e) => e.type === 'entry' || e.type === 're-entry');
}

export function isLivePermitJob(job: Job): boolean {
  if (!isActiveJob(job)) return false;
  if (!isPreEntryWizardComplete(job)) return false;
  if (getActiveEntrySession(job)) return true;
  if (job.status === 'in-practical') return true;
  if (job.status === 'active' && hasRecordedEntry(job)) return true;
  return false;
}

export function isPreEntryPermitJob(job: Job): boolean {
  if (!isActiveJob(job)) return false;
  if (isLivePermitJob(job)) return false;
  return !hasRecordedEntry(job);
}

export function sortLivePermitJobs(jobs: Job[]): Job[] {
  return [...jobs].sort((a, b) => {
    const sessionA = getActiveEntrySession(a);
    const sessionB = getActiveEntrySession(b);
    if (sessionA && sessionB) {
      return new Date(sessionA.enteredAt).getTime() - new Date(sessionB.enteredAt).getTime();
    }
    if (sessionA) return -1;
    if (sessionB) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function sortPreEntryPermitJobs(jobs: Job[]): Job[] {
  return [...jobs].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export function filterJobsForTab(jobs: Job[], tab: JobsHomeTab): Job[] {
  const filtered = jobs.filter(tab === 'live' ? isLivePermitJob : isPreEntryPermitJob);
  return tab === 'live' ? sortLivePermitJobs(filtered) : sortPreEntryPermitJobs(filtered);
}
