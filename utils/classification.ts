export type ClassificationField = 'spaceTypes' | 'hazards' | 'riskLevel';

export function getClassificationFieldErrors(classification: {
  spaceTypes: unknown[];
  hazards: unknown[];
  riskLevel: string | null;
}): Record<ClassificationField, boolean> {
  return {
    spaceTypes: classification.spaceTypes.length === 0,
    hazards: classification.hazards.length === 0,
    riskLevel: classification.riskLevel === null,
  };
}

export function hasClassificationErrors(
  classification: Parameters<typeof getClassificationFieldErrors>[0],
): boolean {
  const errors = getClassificationFieldErrors(classification);
  return errors.spaceTypes || errors.hazards || errors.riskLevel;
}
