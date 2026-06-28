import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import SingleSelectRadioGroup from '../../../components/SingleSelectRadioGroup';
import WizardAccordionSection from '../../../components/WizardAccordionSection';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { HAZARD_OPTIONS, RISK_LEVEL_OPTIONS, SPACE_TYPE_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { ClassificationField } from '../../../utils/classification';
import { getClassificationFieldErrors, hasClassificationErrors } from '../../../utils/classification';
import type { HazardType, RiskLevel, SpaceType } from '../../../types';
import { attemptWizardNext, getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'classification';

export default function ClassificationScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const updateClassification = useJobStore((s) => s.updateClassification);
  const recordStepProgress = useJobStore((s) => s.recordStepProgress);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
  const mockFillClassification = useJobStore((s) => s.mockFillClassification);

  const [spaceTypes, setSpaceTypes] = useState<SpaceType[]>([]);
  const [hazards, setHazards] = useState<HazardType[]>([]);
  const [riskLevel, setRiskLevel] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [expandedSection, setExpandedSection] = useState<ClassificationField | null>(null);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!job) return;
    setSpaceTypes(job.classification.spaceTypes);
    setHazards(job.classification.hazards);
    setRiskLevel(job.classification.riskLevel);
    setNotes(job.classification.notes);
  }, [job?.classification]);

  if (!job) return null;

  const fieldErrors = getClassificationFieldErrors({ spaceTypes, hazards, riskLevel });

  const toggleSection = (field: ClassificationField) => {
    setExpandedSection((prev) => (prev === field ? null : field));
  };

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

    const errors = getClassificationFieldErrors({ spaceTypes, hazards, riskLevel });
    setShowValidationErrors(true);
    if (hasClassificationErrors({ spaceTypes, hazards, riskLevel })) {
      const firstFail = (['spaceTypes', 'hazards', 'riskLevel'] as ClassificationField[]).find(
        (f) => errors[f],
      );
      if (firstFail) setExpandedSection(firstFail);
      setError('Some required sections are incomplete — they are highlighted below.');
    }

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

  const riskLabel =
    RISK_LEVEL_OPTIONS.find((o) => o.id === riskLevel)?.label ?? 'Not selected';

  return (
    <WizardStepLayout
      title="Risk Assessment"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.hint}>
        Assess the space, contaminants, hazards from the work, and hazards from outside the space.
      </Text>

      <WizardAccordionSection
        title="Space type"
        summary={`${spaceTypes.length}/${SPACE_TYPE_OPTIONS.length} selected`}
        complete={spaceTypes.length > 0}
        hasError={showValidationErrors && fieldErrors.spaceTypes}
        expanded={expandedSection === 'spaceTypes'}
        onToggle={() => toggleSection('spaceTypes')}
      >
        <MultiSelectChecklist
          options={SPACE_TYPE_OPTIONS}
          selected={spaceTypes}
          onChange={(s) => setSpaceTypes(s as SpaceType[])}
          disabled={readOnly}
        />
      </WizardAccordionSection>

      <WizardAccordionSection
        title="Supplementary hazards present or possible"
        summary={`${hazards.length}/${HAZARD_OPTIONS.length} selected`}
        complete={hazards.length > 0}
        hasError={showValidationErrors && fieldErrors.hazards}
        expanded={expandedSection === 'hazards'}
        onToggle={() => toggleSection('hazards')}
      >
        <MultiSelectChecklist
          options={HAZARD_OPTIONS}
          selected={hazards}
          onChange={(s) => setHazards(s as HazardType[])}
          disabled={readOnly}
        />
      </WizardAccordionSection>

      <WizardAccordionSection
        title="Overall risk classification"
        summary={riskLabel}
        complete={riskLevel !== null}
        hasError={showValidationErrors && fieldErrors.riskLevel}
        expanded={expandedSection === 'riskLevel'}
        onToggle={() => toggleSection('riskLevel')}
      >
        <SingleSelectRadioGroup
          options={RISK_LEVEL_OPTIONS}
          selected={riskLevel}
          onChange={setRiskLevel}
          disabled={readOnly}
        />
      </WizardAccordionSection>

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

      {!readOnly ? (
        <Pressable style={styles.mockBtn} onPress={() => mockFillClassification(id)}>
          <Text style={styles.mockBtnText}>Mock fill classification</Text>
        </Pressable>
      ) : null}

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
});
