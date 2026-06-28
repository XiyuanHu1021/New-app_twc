import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import SetupSignatureSection from '../../../components/SetupSignatureSection';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { CLOSURE_CHECKLIST_OPTIONS } from '../../../constants/seedData';
import type { ClosureChecklistKey } from '../../../constants/seedData';
import { useCurrentUserName } from '../../../hooks/useCurrentUser';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import { getPrevStepId, getStepIndex, getStepLeaveGateError, getStepNumber } from '../../../utils/wizard';

const STEP_ID = 'close';

export default function CloseScreen() {
  const { id, job, readOnly } = useWizardGuard('close');
  const loggedInName = useCurrentUserName();
  const updateClosure = useJobStore((s) => s.updateClosure);
  const updateJob = useJobStore((s) => s.updateJob);
  const recordStepProgress = useJobStore((s) => s.recordStepProgress);
  const mockCompleteClosure = useJobStore((s) => s.mockCompleteClosure);
  const [error, setError] = useState('');

  if (!job) return null;

  const closure = job.closure;
  const allChecked = CLOSURE_CHECKLIST_OPTIONS.every(
    (opt) => closure[opt.id as ClosureChecklistKey],
  );
  const checked = CLOSURE_CHECKLIST_OPTIONS.filter(
    (opt) => closure[opt.id as ClosureChecklistKey],
  ).map((opt) => opt.id);

  const toggle = (key: ClosureChecklistKey) => {
    updateClosure(id, { [key]: !closure[key] });
  };

  const handleCloseBySignatureSubmit = () => {
    const name = (closure.closedBy.trim() || loggedInName).trim();
    if (!name || !closure.closedBySignatureAdded || !allChecked) return;
    updateClosure(id, {
      closedBy: name,
      closedAt: new Date().toISOString(),
    });
  };

  const handleFinish = () => {
    if (!job) return;
    setError('');
    const gateError = getStepLeaveGateError(job, STEP_ID);
    if (gateError) {
      setError(gateError);
      return;
    }
    recordStepProgress(id, STEP_ID, 'complete', getStepIndex(STEP_ID));
    const now = closure.closedAt ?? new Date().toISOString();
    updateClosure(id, { closedAt: now });
    updateJob(id, {
      status: 'closed',
      permitStatus: 'closed',
      currentStep: 'close',
      completedAt: now,
    });
    router.replace('/');
  };

  const handleBack = () => {
    const prev = getPrevStepId('close');
    if (prev) router.push(`/job/${id}/${prev}`);
  };

  return (
    <WizardStepLayout
      title="Cancel Permit & Handover"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={readOnly ? undefined : handleFinish}
      nextLabel="Finish"
    >
      <Text style={styles.hint}>
        Cancel the permit once operations have finished and hand over the area.
      </Text>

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

      <View
        style={[
          styles.signOffCard,
          closure.closedAt ? styles.signOffCardComplete : null,
        ]}
      >
        <SetupSignatureSection
          title="Closed by"
          signerName={closure.closedBy}
          signedAt={closure.closedAt}
          signatureAdded={Boolean(closure.closedBySignatureAdded)}
          readOnly={readOnly}
          onSignerNameChange={(closedBy) => updateClosure(id, { closedBy })}
          onSignatureAdded={() => updateClosure(id, { closedBySignatureAdded: true })}
          onSubmit={handleCloseBySignatureSubmit}
          canSubmit={Boolean(
            allChecked &&
              (closure.closedBy.trim() || loggedInName) &&
              closure.closedBySignatureAdded &&
              !closure.closedAt,
          )}
        />
      </View>

      {!readOnly ? (
        <Pressable style={styles.mockBtn} onPress={() => mockCompleteClosure(id)}>
          <Text style={styles.mockBtnText}>Mock complete closure</Text>
        </Pressable>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6 },
  notes: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  signOffCard: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
  },
  signOffCardComplete: {
    borderColor: '#2e7d32',
    backgroundColor: '#e8f5e9',
  },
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
