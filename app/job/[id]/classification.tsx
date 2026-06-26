import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import SingleSelectRadioGroup from '../../../components/SingleSelectRadioGroup';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { HAZARD_OPTIONS, RISK_LEVEL_OPTIONS, SPACE_TYPE_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { HazardType, RiskLevel, SpaceType } from '../../../types';
import { advanceToNextStep, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'classification';

export default function ClassificationScreen() {
  const { id, job, readOnly } = useWizardGuard('classification');
  const updateClassification = useJobStore((s) => s.updateClassification);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  const [spaceTypes, setSpaceTypes] = useState<SpaceType[]>([]);
  const [hazards, setHazards] = useState<HazardType[]>([]);
  const [riskLevel, setRiskLevel] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!job) return;
    setSpaceTypes(job.classification.spaceTypes);
    setHazards(job.classification.hazards);
    setRiskLevel(job.classification.riskLevel);
    setNotes(job.classification.notes);
  }, [job?.id]);

  if (!job) return null;

  const handleNext = () => {
    if (readOnly) {
      advanceToNextStep(id, STEP_ID, setCurrentStep);
      return;
    }
    setError('');
    if (spaceTypes.length === 0) {
      setError('Select at least one space type.');
      return;
    }
    if (hazards.length === 0) {
      setError('Select at least one hazard.');
      return;
    }
    if (!riskLevel) {
      setError('Select a risk classification.');
      return;
    }
    updateClassification(id, {
      spaceTypes,
      hazards,
      riskLevel: riskLevel as RiskLevel,
      notes,
    });
    setCurrentStep(id, 'documents');
    router.push(jobStepPath(id, 'documents'));
  };

  const handleBack = () => {
    setCurrentStep(id, 'scope-entry');
    router.push(jobStepPath(id, 'scope-entry'));
  };

  return (
    <WizardStepLayout
      title="Confined Space Classification"
      stepNumber={getStepNumber('classification')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <MultiSelectChecklist
        title="Space type"
        options={SPACE_TYPE_OPTIONS}
        selected={spaceTypes}
        onChange={(s) => setSpaceTypes(s as SpaceType[])}
        disabled={readOnly}
      />

      <MultiSelectChecklist
        title="Hazards present or possible"
        options={HAZARD_OPTIONS}
        selected={hazards}
        onChange={(s) => setHazards(s as HazardType[])}
        disabled={readOnly}
      />

      <SingleSelectRadioGroup
        title="Risk classification"
        options={RISK_LEVEL_OPTIONS}
        selected={riskLevel}
        onChange={setRiskLevel}
        disabled={readOnly}
      />

      <View>
        <Text style={styles.label}>Notes</Text>
        <TextInput
          style={styles.notes}
          value={notes}
          onChangeText={setNotes}
          placeholder="Additional classification notes..."
          multiline
          editable={!readOnly}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#111' },
  notes: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    fontSize: 15,
  },
  error: { color: '#c00', fontSize: 14 },
});
