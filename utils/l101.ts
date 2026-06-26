import type { ScopeOfWork, SpecifiedRiskType } from '../types';

/** HSE L101 Figure 1 + Reg 1 — derive confined space status from scope answers. */
export function deriveConfinedSpaceStatus(scope: ScopeOfWork): boolean | null {
  if (scope.isSubstantiallyEnclosed === null) return scope.isConfinedSpace;

  if (!scope.isSubstantiallyEnclosed) {
    return false;
  }

  const hasSpecifiedRisk = scope.specifiedRisks.length > 0;

  if (hasSpecifiedRisk) {
    return true;
  }

  if (scope.workIntroducesSpecifiedRisk === null) {
    return scope.isConfinedSpace;
  }

  if (scope.workIntroducesSpecifiedRisk) {
    return true;
  }

  return false;
}

export function syncScopeConfinedSpace(scope: ScopeOfWork): ScopeOfWork {
  return {
    ...scope,
    isConfinedSpace: deriveConfinedSpaceStatus(scope),
  };
}

export function isFigure1Complete(scope: ScopeOfWork): boolean {
  if (scope.isSubstantiallyEnclosed === null) return false;
  if (!scope.isSubstantiallyEnclosed) return true;
  if (scope.specifiedRisks.length > 0) return true;
  return scope.workIntroducesSpecifiedRisk !== null;
}

export type Figure1SubStep = 'enclosure' | 'specified-risks' | 'work-introduces-risk' | 'reg4-entry';

export function getFigure1SubStep(scope: ScopeOfWork): Figure1SubStep {
  if (scope.isSubstantiallyEnclosed === null) return 'enclosure';
  if (!scope.isSubstantiallyEnclosed) return 'reg4-entry';
  if (scope.specifiedRisks.length > 0) return 'reg4-entry';
  if (scope.workIntroducesSpecifiedRisk !== null) return 'reg4-entry';
  return 'specified-risks';
}

export const SPECIFIED_RISK_LABELS: Record<SpecifiedRiskType, string> = {
  'fire-or-explosion': 'Serious injury due to fire or explosion',
  'heat-loss-of-consciousness': 'Loss of consciousness from increased body temperature',
  'gas-fume-vapour-or-lack-of-oxygen':
    'Loss of consciousness or asphyxiation from gas, fume, vapour, or lack of oxygen',
  'drowning-liquid-level': 'Drowning from an increase in the level of a liquid',
  'free-flowing-solid-or-entrapment':
    'Asphyxiation from a free-flowing solid or entrapment preventing a respirable environment',
};
