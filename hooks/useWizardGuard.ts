import { useJob, useJobId } from './useJob';
import { isStepReadOnly } from '../utils/jobAccess';

export function useWizardGuard(stepId: string) {
  const id = useJobId();
  const job = useJob();
  const readOnly = job ? isStepReadOnly(job, stepId) : true;
  return { id, job, readOnly };
}
