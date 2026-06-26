import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import DocumentUploadCard from '../../../components/DocumentUploadCard';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { L101_PERMIT_ELEMENTS } from '../../../constants/l101';
import { DOCUMENT_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import type { DocumentType } from '../../../types';
import { getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'documents';

export default function DocumentsScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const updateDocument = useJobStore((s) => s.updateDocument);
  const mockSubmitAllDocuments = useJobStore((s) => s.mockSubmitAllDocuments);
  const { goNext, error } = useWizardNext(STEP_ID);

  if (!job) return null;

  const uploadedCount = job.documents.filter((d) => d.uploadedFileName).length;
  const acceptedCount = job.documents.filter((d) => d.status === 'accepted').length;
  const pendingCount = job.documents.filter((d) => d.status === 'submitted').length;

  const handleNext = () => {
    goNext();
  };

  const handleBack = () => {
    const prev = getPrevStepId(STEP_ID);
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Safe System of Work"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.hint}>
        L101 para 80: the safe system of work should be in writing. Upload each item, then tap
        Upload each item, then tap Send to approve. With an approver email, status becomes Pending
        (amber); without, Accepted (green).
      </Text>

      <Text style={styles.summary}>
        {uploadedCount} of {job.documents.length} uploaded · {acceptedCount} accepted ·{' '}
        {pendingCount} pending approval
      </Text>

      {!readOnly ? (
        <Pressable style={styles.mockBtn} onPress={() => mockSubmitAllDocuments(id)}>
          <Text style={styles.mockBtnText}>Mock submit all</Text>
        </Pressable>
      ) : null}

      {L101_PERMIT_ELEMENTS.map((group) => {
        const docsInGroup = DOCUMENT_OPTIONS.filter((opt) => group.documentTypes.includes(opt.id));
        if (docsInGroup.length === 0) return null;

        return (
          <View key={group.id} style={styles.group}>
            <Text style={styles.groupTitle}>
              ({group.letter}) {group.label}
            </Text>
            {docsInGroup.map((opt) => {
              const doc = job.documents.find((d) => d.type === opt.id);
              if (!doc) return null;
              return (
                <DocumentUploadCard
                  key={opt.id}
                  label={opt.label}
                  doc={doc}
                  readOnly={readOnly}
                  onNotesChange={(notes) =>
                    updateDocument(id, opt.id as DocumentType, { notes })
                  }
                  onFileUpload={(patch) =>
                    updateDocument(id, opt.id as DocumentType, patch)
                  }
                  onSubmit={(patch) =>
                    updateDocument(id, opt.id as DocumentType, patch)
                  }
                />
              );
            })}
          </View>
        );
      })}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 13, color: '#666', lineHeight: 18, marginBottom: 2 },
  summary: { fontSize: 12, color: '#888', marginBottom: 6 },
  group: { marginBottom: 12, gap: 8 },
  groupTitle: { fontSize: 14, fontWeight: '700', color: '#1565c0', marginBottom: 2 },
  mockBtn: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  mockBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },
  error: { color: '#c00', fontSize: 14 },
});
