import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import GasReadingRow from '../../../components/GasReadingRow';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { SETUP_CHECKLIST_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { SetupChecklistKey } from '../../../constants/seedData';
import { advanceToNextStep, getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'setup';

export default function SetupScreen() {
  const { id, job, readOnly } = useWizardGuard('setup');
  const updateSetup = useJobStore((s) => s.updateSetup);
  const addGasReading = useJobStore((s) => s.addGasReading);
  const updateJob = useJobStore((s) => s.updateJob);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
  const [error, setError] = useState('');

  if (!job) return null;

  const setup = job.setup;
  const checklistSelected = SETUP_CHECKLIST_OPTIONS.filter(
    (opt) => setup[opt.id as SetupChecklistKey],
  ).map((opt) => opt.id);
  const allChecked = checklistSelected.length === SETUP_CHECKLIST_OPTIONS.length;
  const hasGasReading = job.entryLog.gasReadings.length > 0;

  const toggleCheck = (key: string) => {
    const k = key as SetupChecklistKey;
    updateSetup(id, { [k]: !setup[k] });
  };

  const handleNext = () => {
    if (readOnly) {
      advanceToNextStep(id, STEP_ID, setCurrentStep);
      return;
    }
    if (!allChecked) {
      setError('Complete all setup checklist items.');
      return;
    }
    if (!hasGasReading) {
      setError('Record at least one initial gas reading.');
      return;
    }
    setError('');
    updateJob(id, { status: 'awaiting-approval' });
    setCurrentStep(id, 'hold-entry');
    router.push(jobStepPath(id, 'hold-entry'));
  };
  const handleBack = () => {
    const prev = getPrevStepId('setup');
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Pre-Entry Setup"
      stepNumber={getStepNumber('setup')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <MultiSelectChecklist
        title="Setup checklist"
        options={SETUP_CHECKLIST_OPTIONS}
        selected={checklistSelected}
        disabled={readOnly}
        onChange={(sel) => {
          if (readOnly) return;
          SETUP_CHECKLIST_OPTIONS.forEach((opt) => {
            const shouldBe = sel.includes(opt.id);
            if (setup[opt.id as SetupChecklistKey] !== shouldBe) {
              toggleCheck(opt.id);
            }
          });
        }}
      />

      <View>
        <Text style={styles.label}>Setup notes</Text>
        <TextInput
          style={styles.notes}
          value={setup.notes}
          onChangeText={(notes) => !readOnly && updateSetup(id, { notes })}
          editable={!readOnly}
          placeholder="Additional setup notes..."
          multiline
        />
      </View>

      <Text style={styles.label}>Initial gas reading (required)</Text>
      {!readOnly && <GasReadingRow onSave={(reading) => addGasReading(id, reading)} />}

      {job.entryLog.gasReadings.map((r) => (
        <GasReadingRow key={r.id} reading={r} readOnly />
      ))}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 16, fontWeight: '600', color: '#111', marginBottom: 8 },
  notes: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  error: { color: '#c00', fontSize: 14 },
});
