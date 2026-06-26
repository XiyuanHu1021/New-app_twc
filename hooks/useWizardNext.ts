import { useCallback, useState } from 'react';
import { useWizardGuard } from './useWizardGuard';
import { useJobStore } from '../store/jobStore';
import { attemptWizardNext } from '../utils/wizard';

export function useWizardNext(stepId: string) {
  const { id, job, readOnly } = useWizardGuard(stepId);
  const recordStepProgress = useJobStore((s) => s.recordStepProgress);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
  const [error, setError] = useState('');

  const goNext = useCallback(() => {
    if (!job) return false;
    setError('');
    const result = attemptWizardNext(
      job,
      id,
      stepId,
      readOnly,
      recordStepProgress,
      setCurrentStep,
    );
    if (!result.ok && result.error) {
      setError(result.error);
      return false;
    }
    return result.ok;
  }, [job, id, stepId, readOnly, recordStepProgress, setCurrentStep]);

  return { goNext, error, setError, job, id, readOnly };
}
