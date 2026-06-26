import { DEFAULT_SESSION_USER } from '../constants/seedData';
import type { Job, PendingRescueConfirmation, SetupChecklistItemState } from '../types';
import { RESCUE_SETUP_KEY } from './setup';

export function getSetupRescueItem(job: Job): SetupChecklistItemState | undefined {
  return job.setup.items[RESCUE_SETUP_KEY];
}

export function isPendingRescueConfirmationComplete(
  pending: PendingRescueConfirmation | null,
): boolean {
  if (!pending) return true;
  return Boolean(
    pending.photoFileName && pending.signedAt && pending.signerName?.trim(),
  );
}

export function pendingRescueEventLabel(pending: PendingRescueConfirmation): string {
  return pending.eventType === 're-entry' ? 'Re-entry' : 'Entry';
}

export function buildPendingRescueConfirmation(
  job: Job,
  fields: Pick<
    PendingRescueConfirmation,
    'eventType' | 'personName' | 'supervisorName' | 'personSignedAt'
  >,
): PendingRescueConfirmation {
  const rescue = getSetupRescueItem(job);
  return {
    ...fields,
    photoFileName: rescue?.photoFileName ?? null,
    signerName: rescue?.signerName?.trim() || DEFAULT_SESSION_USER.name,
    signedAt: null,
    signatureAdded: false,
  };
}

export function mergePendingWithSetupRescue(
  pending: PendingRescueConfirmation,
  job: Job,
): PendingRescueConfirmation {
  const rescue = getSetupRescueItem(job);
  if (!rescue) return pending;

  return {
    ...pending,
    photoFileName: pending.photoFileName ?? rescue.photoFileName,
    signerName: pending.signerName?.trim() || rescue.signerName?.trim() || DEFAULT_SESSION_USER.name,
  };
}
