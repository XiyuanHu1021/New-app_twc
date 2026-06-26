import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import SingleSelectRadioGroup from '../../../components/SingleSelectRadioGroup';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { WORK_SCOPE_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { WorkScopeType } from '../../../types';
import { getStepNumber, jobStepPath } from '../../../utils/wizard';

const CS_OPTIONS = [
  { id: 'yes', label: 'Yes' },
  { id: 'no', label: 'No' },
  { id: 'unknown', label: 'Unknown' },
];

export default function ScopeScreen() {
  const { id, job, readOnly } = useWizardGuard('scope');
  const updateScope = useJobStore((s) => s.updateScope);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  const [workTypes, setWorkTypes] = useState<WorkScopeType[]>([]);
  const [csAnswer, setCsAnswer] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!job) return;
    setWorkTypes(job.scope.workTypes);
    setCsAnswer(
      job.scope.isConfinedSpace === null
        ? null
        : job.scope.isConfinedSpace
          ? 'yes'
          : 'no',
    );
  }, [job?.id]);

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

  const handleConfinedSpaceSelect = (answer: string) => {
    if (readOnly) return;

    if (workTypes.length === 0) {
      setError('Select at least one scope of work first.');
      return;
    }

    setError('');
    setCsAnswer(answer);

    const isConfinedSpace =
      answer === 'yes' ? true : answer === 'no' ? false : null;

    updateScope(id, {
      workTypes,
      isConfinedSpace,
    });
    setCurrentStep(id, 'scope-entry');
    router.push(jobStepPath(id, 'scope-entry'));
  };

  return (
    <WizardStepLayout
      title="Scope of Work"
      stepNumber={getStepNumber('scope')}
      readOnly={readOnly}
      onBack={() => router.push(`/job/${id}`)}
    >
      <Text style={styles.hint}>
        Select the work scope, then answer the confined space question to continue.
      </Text>

      <MultiSelectChecklist
        title="Confirm the exact scope of work"
        options={WORK_SCOPE_OPTIONS}
        selected={workTypes}
        onChange={(s) => persistWorkTypes(s as WorkScopeType[])}
        disabled={readOnly}
      />

      <SingleSelectRadioGroup
        title="Is this a confined space?"
        options={CS_OPTIONS}
        selected={csAnswer}
        onChange={handleConfinedSpaceSelect}
        disabled={readOnly}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: { fontSize: 14, color: '#666', lineHeight: 20 },
  error: { color: '#c00', fontSize: 14 },
});
