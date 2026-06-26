import { SETUP_CHECKLIST_OPTIONS } from '../constants/seedData';
import type { SetupChecklistKey } from '../constants/seedData';
import type { SetupChecklist, SetupChecklistItemState } from '../types';

export const RESCUE_SETUP_KEY: SetupChecklistKey = 'rescueEquipmentReady';

export function defaultSetupItem(): SetupChecklistItemState {
  return {
    complete: false,
    photoFileName: null,
    notes: '',
    signerName: '',
    signedAt: null,
    signatureAdded: false,
  };
}

export function createDefaultSetup(): SetupChecklist {
  const items = {} as Record<SetupChecklistKey, SetupChecklistItemState>;
  for (const opt of SETUP_CHECKLIST_OPTIONS) {
    items[opt.id] = defaultSetupItem();
  }
  return {
    items,
    notes: '',
    finalSignerName: '',
    finalSignedAt: null,
    finalSignatureAdded: false,
  };
}

export function isRescueSetupItem(key: SetupChecklistKey): boolean {
  return key === RESCUE_SETUP_KEY;
}

export function isSetupItemVerified(
  item: SetupChecklistItemState,
  key: SetupChecklistKey,
): boolean {
  if (!item.photoFileName) return false;
  if (isRescueSetupItem(key)) {
    return Boolean(item.signedAt && item.signerName?.trim());
  }
  return item.complete;
}

export function isSetupChecklistComplete(setup: SetupChecklist): boolean {
  return SETUP_CHECKLIST_OPTIONS.every((opt) =>
    isSetupItemVerified(setup.items[opt.id], opt.id),
  );
}
