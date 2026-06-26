import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PhotoUploadArea from '../../../components/PhotoUploadArea';
import SetupSignatureSection from '../../../components/SetupSignatureSection';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { useCurrentUserName } from '../../../hooks/useCurrentUser';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import {
  getSetupRescueItem,
  mergePendingWithSetupRescue,
  pendingRescueEventLabel,
} from '../../../utils/rescueConfirmation';
import { getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'rescue-confirmation';

function SetupRescueReference({ job }: { job: NonNullable<ReturnType<typeof useWizardGuard>['job']> }) {
  const rescue = getSetupRescueItem(job);
  if (!rescue?.photoFileName) return null;

  return (
    <View style={styles.referenceCard}>
      <Text style={styles.referenceTitle}>Pre-entry rescue verification (Step 8)</Text>
      <Text style={styles.referenceMeta}>Photo: {rescue.photoFileName}</Text>
      {rescue.signerName?.trim() ? (
        <Text style={styles.referenceMeta}>Signed by {rescue.signerName}</Text>
      ) : null}
      {rescue.signedAt ? (
        <Text style={styles.referenceMeta}>
          {new Date(rescue.signedAt).toLocaleString()}
        </Text>
      ) : null}
    </View>
  );
}

export default function RescueConfirmationScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const updatePendingRescueConfirmation = useJobStore((s) => s.updatePendingRescueConfirmation);
  const completeRescueConfirmation = useJobStore((s) => s.completeRescueConfirmation);
  const loggedInName = useCurrentUserName();
  const { goNext, error } = useWizardNext(STEP_ID);

  const pending = job?.entryLog.pendingRescueConfirmation ?? null;

  useEffect(() => {
    if (!job || !pending || readOnly) return;
    const merged = mergePendingWithSetupRescue(pending, job);
    if (
      merged.photoFileName !== pending.photoFileName ||
      merged.signerName !== pending.signerName
    ) {
      updatePendingRescueConfirmation(id, {
        photoFileName: merged.photoFileName,
        signerName: merged.signerName,
      });
    }
  }, [id, job, pending, readOnly, updatePendingRescueConfirmation]);

  if (!job) return null;

  const handleSignatureSubmit = () => {
    if (!pending) return;
    const name = (pending.signerName?.trim() || loggedInName).trim();
    if (!name || !pending.signatureAdded || !pending.photoFileName) return;
    completeRescueConfirmation(id, {
      signerName: name,
      signedAt: new Date().toISOString(),
    });
  };

  const handleBack = () => {
    const prev = getPrevStepId(STEP_ID);
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Emergency Rescue Confirmation"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={goNext}
    >
      <Text style={styles.hint}>
        L101 Reg 5: confirm emergency rescue arrangements and equipment are ready immediately
        before each entry or re-entry. Details from Step 8 are carried forward below.
      </Text>

      <SetupRescueReference job={job} />

      {!pending ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No entry confirmation pending</Text>
          <Text style={styles.emptyText}>
            Record an entry or re-entry on Step 10 to complete a final rescue sign-off here.
          </Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Confirm rescue before {pendingRescueEventLabel(pending).toLowerCase()}
          </Text>
          <Text style={styles.cardMeta}>
            {pendingRescueEventLabel(pending)} by {pending.personName} ·{' '}
            {new Date(pending.personSignedAt).toLocaleString()}
          </Text>

          <PhotoUploadArea
            photoFileName={pending.photoFileName}
            readOnly={readOnly || Boolean(pending.signedAt)}
            onPhotoSelected={(photoFileName) =>
              updatePendingRescueConfirmation(id, { photoFileName })
            }
          />

          <SetupSignatureSection
            title="Emergency rescue sign-off"
            signerName={pending.signerName}
            signedAt={pending.signedAt}
            signatureAdded={Boolean(pending.signatureAdded)}
            readOnly={readOnly || Boolean(pending.signedAt)}
            onSignerNameChange={(signerName) => updatePendingRescueConfirmation(id, { signerName })}
            onSignatureAdded={() => updatePendingRescueConfirmation(id, { signatureAdded: true })}
            onSubmit={handleSignatureSubmit}
            canSubmit={Boolean(
              pending.photoFileName &&
                (pending.signerName?.trim() || loggedInName) &&
                pending.signatureAdded &&
                !pending.signedAt,
            )}
          />
        </View>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14, color: '#666', lineHeight: 20 },
  referenceCard: {
    borderWidth: 1,
    borderColor: '#c8e6c9',
    borderRadius: 8,
    padding: 12,
    gap: 4,
    backgroundColor: '#e8f5e9',
  },
  referenceTitle: { fontSize: 13, fontWeight: '700', color: '#2e7d32' },
  referenceMeta: { fontSize: 12, color: '#555' },
  emptyCard: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 14,
    gap: 6,
    backgroundColor: '#fafafa',
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: '#333' },
  emptyText: { fontSize: 13, color: '#666', lineHeight: 18 },
  card: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 14,
    gap: 10,
    backgroundColor: '#fff',
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#333' },
  cardMeta: { fontSize: 13, color: '#666', marginBottom: 4 },
  error: { color: '#c00', fontSize: 14 },
});
