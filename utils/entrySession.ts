import type { EntryEvent, Job } from '../types';

export interface ActiveEntrySession {
  personName: string;
  enteredAt: string;
  eventId: string;
  eventType: 'entry' | 're-entry';
}

export type EntryStepMode = 'first-visit' | 'active' | 'between-sessions' | 'permit-closed';

export function isEntryPermitClosed(job: Job): boolean {
  return job.permitStatus === 'closed';
}

export function getActiveEntrySession(job: Job): ActiveEntrySession | null {
  const events = job.entryLog.events;
  for (let i = events.length - 1; i >= 0; i -= 1) {
    const event = events[i];
    if (event.type !== 'entry' && event.type !== 're-entry') continue;
    const hasExitAfter = events
      .slice(i + 1)
      .some((e) => e.type === 'exit' || e.type === 'emergency');
    if (!hasExitAfter) {
      return {
        personName: event.personName,
        enteredAt: event.timestamp,
        eventId: event.id,
        eventType: event.type,
      };
    }
  }
  return null;
}

export function getEntryStepMode(job: Job): EntryStepMode {
  if (isEntryPermitClosed(job)) return 'permit-closed';
  if (getActiveEntrySession(job)) return 'active';
  if (job.entryLog.events.some((e) => e.type === 'exit')) return 'between-sessions';
  return 'first-visit';
}

export function getLatestExitEvent(job: Job): EntryEvent | null {
  for (let i = job.entryLog.events.length - 1; i >= 0; i -= 1) {
    if (job.entryLog.events[i].type === 'exit') return job.entryLog.events[i];
  }
  return null;
}

export function formatElapsedDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

export function getEntryResumePath(job: Job): string {
  if (job.permitStatus === 'closed') return `/job/${job.id}/close`;
  if (getActiveEntrySession(job) || job.status === 'in-practical') {
    return `/job/${job.id}/entry`;
  }
  return `/job/${job.id}`;
}
