import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { DOCUMENT_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { DocumentStatus, DocumentType } from '../../../types';
import { getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STATUS_OPTIONS: { id: DocumentStatus; label: string }[] = [
  { id: 'not-started', label: 'Not started' },
  { id: 'submitted', label: 'Submitted' },
  { id: 'accepted', label: 'Accepted' },
];

export default function DocumentsScreen() {
  const { id, job, readOnly } = useWizardGuard('documents');
  const updateDocument = useJobStore((s) => s.updateDocument);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  if (!job) return null;

  const submittedCount = job.documents.filter((d) => d.status !== 'not-started').length;

  const handleNext = () => {
    setCurrentStep(id, 'competence');
    router.push(jobStepPath(id, 'competence'));
  };

  const handleBack = () => {
    const prev = getPrevStepId('documents');
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Document Submission"
      stepNumber={getStepNumber('documents')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.summary}>
        {submittedCount} of {job.documents.length} documents submitted or accepted
      </Text>

      {DOCUMENT_OPTIONS.map((opt) => {
        const doc = job.documents.find((d) => d.type === opt.id);
        if (!doc) return null;
        return (
          <View key={opt.id} style={styles.row}>
            <Text style={styles.docLabel}>{opt.label}</Text>
            <View style={styles.statusRow}>
              {STATUS_OPTIONS.map((s) => (
                <Pressable
                  key={s.id}
                  style={[styles.statusChip, doc.status === s.id && styles.statusChipActive]}
                  onPress={() => !readOnly && updateDocument(id, opt.id as DocumentType, { status: s.id })}
                  disabled={readOnly}
                >
                  <Text style={[styles.statusText, doc.status === s.id && styles.statusTextActive]}>
                    {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              style={styles.notes}
              placeholder="Notes (optional)"
              value={doc.notes}
              onChangeText={(notes) => !readOnly && updateDocument(id, opt.id as DocumentType, { notes })}
              editable={!readOnly}
            />
          </View>
        );
      })}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  summary: { fontSize: 14, color: '#666', marginBottom: 8 },
  row: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 12,
    gap: 8,
    marginBottom: 8,
  },
  docLabel: { fontSize: 14, fontWeight: '600', color: '#333' },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  statusChipActive: { backgroundColor: '#0066cc', borderColor: '#0066cc' },
  statusText: { fontSize: 12, color: '#555' },
  statusTextActive: { color: '#fff' },
  notes: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 8,
    fontSize: 13,
  },
});
