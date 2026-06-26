import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import SingleSelectRadioGroup from '../../../components/SingleSelectRadioGroup';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { HAZARD_OPTIONS, RISK_LEVEL_OPTIONS, SPACE_TYPE_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import type { HazardType, RiskLevel, SpaceType } from '../../../types';
import { attemptWizardNext, getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'classification';

export default function ClassificationScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const updateClassification = useJobStore((s) => s.updateClassification);
  const recordStepProgress = useJobStore((s) => s.recordStepProgress);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
  const { error, setError } = useWizardNext(STEP_ID);

  const [spaceTypes, setSpaceTypes] = useState<SpaceType[]>([]);
  const [hazards, setHazards] = useState<HazardType[]>([]);
  const [riskLevel, setRiskLevel] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!job) return;
    setSpaceTypes(job.classification.spaceTypes);
    setHazards(job.classification.hazards);
    setRiskLevel(job.classification.riskLevel);
    setNotes(job.classification.notes);
  }, [job?.id]);

  if (!job) return null;

  const handleNext = () => {
    if (!job) return;
    setError('');
    if (readOnly) {
      attemptWizardNext(job, id, STEP_ID, true, recordStepProgress, setCurrentStep);
      return;
    }
    updateClassification(id, {
      spaceTypes,
      hazards,
      riskLevel: riskLevel as RiskLevel | null,
      notes,
    });
    const updatedJob = {
      ...job,
      classification: {
        spaceTypes,
        hazards,
        riskLevel: riskLevel as RiskLevel | null,
        notes,
      },
    };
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

  const handleBack = () => {
    const prev = getPrevStepId(STEP_ID);
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Risk Assessment"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.hint}>
        L101 paras 17–20: assess the space, contaminants, hazards from the work, and hazards from
        outside the space. Examples include ducts, manholes, sewers, tanks, vessels, and silos.
      </Text>

      <MultiSelectChecklist
        title="Space type (L101 examples)"
        options={SPACE_TYPE_OPTIONS}
        selected={spaceTypes}
        onChange={(s) => setSpaceTypes(s as SpaceType[])}
        disabled={readOnly}
      />

      <MultiSelectChecklist
        title="Supplementary hazards present or possible"
        options={HAZARD_OPTIONS}
        selected={hazards}
        onChange={(s) => setHazards(s as HazardType[])}
        disabled={readOnly}
      />

      <SingleSelectRadioGroup
        title="Overall risk classification"
        options={RISK_LEVEL_OPTIONS}
        selected={riskLevel}
        onChange={setRiskLevel}
        disabled={readOnly}
      />

      <View>
        <Text style={styles.label}>Risk assessment notes</Text>
        <TextInput
          style={styles.notes}
          value={notes}
          onChangeText={setNotes}
          placeholder="Factors assessed, residual risks, control measures..."
          multiline
          editable={!readOnly}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14, color: '#666', lineHeight: 20 },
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
