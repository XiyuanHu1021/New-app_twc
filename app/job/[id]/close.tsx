import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { CLOSURE_CHECKLIST_OPTIONS } from '../../../constants/seedData';
import type { ClosureChecklistKey } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import { getPrevStepId, getStepNumber } from '../../../utils/wizard';

export default function CloseScreen() {
  const { id, job, readOnly } = useWizardGuard('close');
  const updateClosure = useJobStore((s) => s.updateClosure);
  const updateJob = useJobStore((s) => s.updateJob);
  const [error, setError] = useState('');

  if (!job) return null;

  const closure = job.closure;
  const checked = CLOSURE_CHECKLIST_OPTIONS.filter(
    (opt) => closure[opt.id as ClosureChecklistKey],
  ).map((opt) => opt.id);

  const toggle = (key: ClosureChecklistKey) => {
    updateClosure(id, { [key]: !closure[key] });
  };

  const handleFinish = () => {
    const allChecked = CLOSURE_CHECKLIST_OPTIONS.every(
      (opt) => closure[opt.id as ClosureChecklistKey],
    );
    if (!allChecked) {
      setError('Complete all closure checklist items.');
      return;
    }
    if (!closure.closedBy.trim()) {
      setError('Enter the name of the person closing the permit.');
      return;
    }
    updateClosure(id, { closedAt: new Date().toISOString() });
    updateJob(id, { status: 'closed', permitStatus: 'closed', currentStep: 'close' });
    router.replace('/');
  };

  const handleBack = () => {
    const prev = getPrevStepId('close');
    if (prev) router.push(`/job/${id}/${prev}`);
  };

  return (
    <WizardStepLayout
      title="Close Permit & Handover"
      stepNumber={getStepNumber('close')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={readOnly ? undefined : handleFinish}
      nextLabel="Finish"
    >
      <MultiSelectChecklist
        title="Closure checklist"
        options={CLOSURE_CHECKLIST_OPTIONS}
        selected={checked}
        disabled={readOnly}
        onChange={(sel) => {
          if (readOnly) return;
          CLOSURE_CHECKLIST_OPTIONS.forEach((opt) => {
            const shouldBe = sel.includes(opt.id);
            if (closure[opt.id as ClosureChecklistKey] !== shouldBe) {
              toggle(opt.id as ClosureChecklistKey);
            }
          });
        }}
      />

      <View>
        <Text style={styles.label}>Handover notes</Text>
        <TextInput
          style={styles.notes}
          value={closure.handoverNotes}
          onChangeText={(handoverNotes) => !readOnly && updateClosure(id, { handoverNotes })}
          editable={!readOnly}
          multiline
          placeholder="Handover notes..."
        />
      </View>

      <View>
        <Text style={styles.label}>Closed by</Text>
        <TextInput
          style={styles.input}
          value={closure.closedBy}
          onChangeText={(closedBy) => !readOnly && updateClosure(id, { closedBy })}
          editable={!readOnly}
          placeholder="Full name"
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6 },
  notes: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  error: { color: '#c00', fontSize: 14 },
});
