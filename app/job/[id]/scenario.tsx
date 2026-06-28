import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import SingleSelectRadioGroup from '../../../components/SingleSelectRadioGroup';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { SCENARIO_ROUTE_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import type { ScenarioRouteId } from '../../../types';
import { recommendScenarioRoute } from '../../../utils/scenario';
import { attemptWizardNext, getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'scenario';

export default function ScenarioScreen() {
  const { id, job, readOnly } = useWizardGuard('scenario');
  const selectScenarioRoute = useJobStore((s) => s.selectScenarioRoute);
  const updateJob = useJobStore((s) => s.updateJob);
  const recordStepProgress = useJobStore((s) => s.recordStepProgress);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
  const mockSelectScenarioRoute = useJobStore((s) => s.mockSelectScenarioRoute);
  const { error, setError } = useWizardNext(STEP_ID);

  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!job) return;
    const current = job.scenarioRoutes.find((r) => r.selected);
    if (current) setSelected(current.id);
    else {
      const rec = recommendScenarioRoute(job);
      if (rec) setSelected(rec);
    }
  }, [job?.scenarioRoutes]);

  if (!job) return null;

  const recommended = recommendScenarioRoute(job);
  const routeOptions = SCENARIO_ROUTE_OPTIONS.map((r) => ({
    id: r.id,
    label: `${r.id}. ${r.label}`,
  }));

  const handleNext = () => {
    if (!job) return;
    setError('');
    if (selected) {
      selectScenarioRoute(id, selected as ScenarioRouteId);
      updateJob(id, { status: 'awaiting-approval', permitStatus: 'awaiting-approval' });
    }
    const updatedJob = selected
      ? {
          ...job,
          scenarioRoutes: job.scenarioRoutes.map((r) => ({
            ...r,
            selected: r.id === selected,
          })),
        }
      : job;
    const result = attemptWizardNext(
      updatedJob,
      id,
      STEP_ID,
      readOnly,
      recordStepProgress,
      setCurrentStep,
    );
    if (!result.ok && result.error) setError(result.error);
  };

  const handleBack = () => {
    const prev = getPrevStepId('scenario');
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Scenario Route"
      stepNumber={getStepNumber('scenario')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.l101Note}>
        Select the scenario route based on the risk assessment and hazard profile.
      </Text>

      {recommended && (
        <View style={styles.hint}>
          <Text style={styles.hintText}>
            Recommended route: {recommended} —{' '}
            {SCENARIO_ROUTE_OPTIONS.find((r) => r.id === recommended)?.label}
          </Text>
        </View>
      )}

      <SingleSelectRadioGroup
        title="Select scenario route"
        options={routeOptions}
        selected={selected}
        onChange={setSelected}
        disabled={readOnly}
      />

      {!readOnly ? (
        <Pressable style={styles.mockBtn} onPress={() => mockSelectScenarioRoute(id)}>
          <Text style={styles.mockBtnText}>Mock select route</Text>
        </Pressable>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  l101Note: { fontSize: 14, color: '#666', lineHeight: 20 },
  hint: { backgroundColor: '#e8f5e9', padding: 12, borderRadius: 8 },
  hintText: { color: '#2e7d32', fontSize: 14 },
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
