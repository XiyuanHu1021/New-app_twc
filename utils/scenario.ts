import type { Job, ScenarioRouteId } from '../types';

export function recommendScenarioRoute(job: Job): ScenarioRouteId | null {
  const { classification, scope } = job;
  const hazards = classification.hazards;
  const workTypes = scope.workTypes;

  if (classification.riskLevel === 'rescue-standby') return 'K';
  if (classification.riskLevel === 'dsear') return 'D';
  if (
    hazards.includes('explosive-atmosphere') ||
    hazards.includes('flammable-gas-or-vapour')
  ) {
    return 'D';
  }
  if (
    hazards.includes('toxic-gas') ||
    hazards.includes('oxygen-deficiency') ||
    hazards.includes('fumes')
  ) {
    return 'E';
  }
  if (hazards.includes('flooding') || hazards.includes('engulfment')) return 'F';
  if (
    hazards.includes('mechanical-hazards') ||
    hazards.includes('electrical-hazards') ||
    hazards.includes('uncontrolled-energy-release')
  ) {
    return 'G';
  }
  if (workTypes.includes('welding-hot-works')) return 'H';
  if (
    workTypes.includes('cleaning') ||
    workTypes.includes('decontamination') ||
    hazards.includes('sludge-or-residue')
  ) {
    return 'I';
  }
  if (classification.riskLevel === 'high-risk' || hazards.includes('oxygen-deficiency')) {
    return 'J';
  }
  if (classification.riskLevel === 'medium-risk') return 'B';
  if (classification.riskLevel === 'low-risk') return 'A';
  if (classification.riskLevel === 'high-risk') return 'C';
  return null;
}
