import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import HoldPointCard from '../../../components/HoldPointCard';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import { getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

export default function HoldRamsScreen() {
  const { id, job, readOnly } = useWizardGuard('hold-rams');
  const approveHoldPoint = useJobStore((s) => s.approveHoldPoint);
  const updateHoldPoint = useJobStore((s) => s.updateHoldPoint);
  const updateJob = useJobStore((s) => s.updateJob);
  const { goNext, error, setError } = useWizardNext('hold-rams');

  if (!job) return null;

  const hp = job.holdPoints.find((h) => h.id === 'rams-approval')!;
  const submittedDocs = job.documents.filter((d) => d.status !== 'not-started').length;
  const totalDocs = job.documents.length;
  const rolesFilled = job.competence.roleAppointments.filter((r) => r.personName.trim()).length;
  const supervisor = job.competence.roleAppointments.find(
    (r) => r.role === 'confined-space-supervisor',
  );
  const permitReceiver = job.competence.roleAppointments.find((r) => r.role === 'permit-receiver');

  const prerequisitesMet =
    submittedDocs === totalDocs && Boolean(supervisor?.personName && permitReceiver?.personName);

  const handleSubmitApproval = (approvalEmail: string | null) => {
    if (!prerequisitesMet) return;

    if (approvalEmail) {
      updateHoldPoint(id, 'rams-approval', {
        approvalEmail,
        submittedAt: new Date().toISOString(),
      });
      return;
    }

    approveHoldPoint(id, 'rams-approval', 'Sent without email');
    updateJob(id, { status: 'approved', permitStatus: 'approved' });
  };

  const handleResend = () => {
    updateHoldPoint(id, 'rams-approval', {
      submittedAt: new Date().toISOString(),
    });
  };

  const handleMockApprove = () => {
    approveHoldPoint(id, 'rams-approval', 'Mock Client');
    updateJob(id, { status: 'approved', permitStatus: 'approved' });
  };

  const handleNext = () => {
    setError('');
    goNext();
  };

  const handleBack = () => {
    const prev = getPrevStepId('hold-rams');
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Hold Point 1: Permit Authorisation"
      stepNumber={getStepNumber('hold-rams')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.l101Note}>
        L101 paras 138–139: formal client check that the safe system of work is in place before
        entry. Send for client approval even after documents are complete.
      </Text>

      <Text style={styles.summary}>
        Documents: {submittedDocs}/{totalDocs} submitted
      </Text>
      <Text style={styles.summary}>Roles appointed: {rolesFilled}</Text>

      {!prerequisitesMet && hp.state === 'pending' && (
        <View style={styles.warn}>
          <Text style={styles.warnText}>
            All documents must be submitted and Supervisor + Permit Receiver must be appointed
            before you can send this hold point for approval.
          </Text>
        </View>
      )}

      {!readOnly && hp.state === 'pending' ? (
        <Pressable style={styles.mockBtn} onPress={handleMockApprove}>
          <Text style={styles.mockBtnText}>Mock approve</Text>
        </Pressable>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <HoldPointCard
        holdPoint={hp}
        variant="contractor"
        readOnly={readOnly}
        prerequisitesMet={prerequisitesMet}
        onSubmitApproval={handleSubmitApproval}
        onResend={handleResend}
        onApprove={() => {}}
        onReject={() => {}}
      />
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  l101Note: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 4 },
  summary: { fontSize: 14, color: '#555' },
  warn: { backgroundColor: '#fff3e0', padding: 12, borderRadius: 8 },
  warnText: { color: '#e65100', fontSize: 13 },
  mockBtn: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  mockBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },
  error: { color: '#c00', fontSize: 14 },
});
