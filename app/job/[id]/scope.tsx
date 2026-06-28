import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { WORK_SCOPE_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { WorkScopeType } from '../../../types';
import { advanceToNextStep, attemptWizardNext, getStepNumber } from '../../../utils/wizard';

const STEP_ID = 'scope';

export default function ScopeScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const updateScope = useJobStore((s) => s.updateScope);
  const mockFillScope = useJobStore((s) => s.mockFillScope);
  const recordStepProgress = useJobStore((s) => s.recordStepProgress);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  const [workTypes, setWorkTypes] = useState<WorkScopeType[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!job) return;
    setWorkTypes(job.scope.workTypes);
  }, [job?.id, job?.scope.workTypes]);

  if (!job) {
    return (
      <View style={styles.center}>
        <Text>Job not found</Text>
      </View>
    );
  }

  const persistWorkTypes = (types: WorkScopeType[]) => {
    setWorkTypes(types);
    updateScope(id, { workTypes: types });
  };

  const handleNext = () => {
    setError('');
    if (readOnly) {
      advanceToNextStep(id, STEP_ID, setCurrentStep);
      return;
    }
    updateScope(id, { workTypes });
    const updatedJob = { ...job, scope: { ...job.scope, workTypes } };
    const result = attemptWizardNext(
      updatedJob,
      id,
      STEP_ID,
      false,
      recordStepProgress,
      setCurrentStep,
    );
    if (!result.ok && result.error) setError(result.error);
  };

  return (
    <WizardStepLayout
      title="Scope of Work"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={() => router.push(`/job/${id}`)}
      onNext={handleNext}
    >
      <Text style={styles.hint}>
        Confirm the work to be done. On the next step you will decide whether entry to a confined
        space is required.
      </Text>

      <MultiSelectChecklist
        title="Confirm the exact scope of work"
        options={WORK_SCOPE_OPTIONS}
        selected={workTypes}
        onChange={(s) => persistWorkTypes(s as WorkScopeType[])}
        disabled={readOnly}
      />

      {!readOnly ? (
        <Pressable style={styles.mockBtn} onPress={() => mockFillScope(id)}>
          <Text style={styles.mockBtnText}>Mock fill scope</Text>
        </Pressable>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: { fontSize: 14, color: '#666', lineHeight: 20 },
  mockBtn: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  mockBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },
  error: { color: '#c00', fontSize: 14 },
});
