import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import HoldPointCard from '../../../components/HoldPointCard';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import { advanceToNextStep, getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

export default function HoldRamsScreen() {
  const { id, job, readOnly } = useWizardGuard('hold-rams');
  const approveHoldPoint = useJobStore((s) => s.approveHoldPoint);
  const rejectHoldPoint = useJobStore((s) => s.rejectHoldPoint);
  const mockRamsHoldPoint = useJobStore((s) => s.mockRamsHoldPoint);
  const updateJob = useJobStore((s) => s.updateJob);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  if (!job) return null;

  const hp = job.holdPoints.find((h) => h.id === 'rams-approval')!;
  const submittedDocs = job.documents.filter((d) => d.status !== 'not-started').length;
  const totalDocs = job.documents.length;
  const rolesFilled = job.competence.roleAppointments.filter((r) => r.personName.trim()).length;
  const supervisor = job.competence.roleAppointments.find(
    (r) => r.role === 'confined-space-supervisor',
  );
  const permitReceiver = job.competence.roleAppointments.find((r) => r.role === 'permit-receiver');

  const canApprove = submittedDocs === totalDocs && supervisor?.personName && permitReceiver?.personName;
  const isApproved = hp.state === 'approved';

  const handleNext = () => {
    if (!isApproved) return;
    advanceToNextStep(id, 'hold-rams', setCurrentStep);
  };

  const handleBack = () => {
    const prev = getPrevStepId('hold-rams');
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Hold Point 1: RAMS Approval"
      stepNumber={getStepNumber('hold-rams')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
      nextDisabled={!isApproved}
    >
      <Text style={styles.summary}>
        Documents: {submittedDocs}/{totalDocs} submitted
      </Text>
      <Text style={styles.summary}>Roles appointed: {rolesFilled}</Text>

      {!canApprove && hp.state === 'pending' && (
        <View style={styles.warn}>
          <Text style={styles.warnText}>
            All documents must be submitted and Supervisor + Permit Receiver must be appointed
            before approval.
          </Text>
        </View>
      )}

      {!readOnly && hp.state === 'pending' && (
        <Pressable
          style={styles.mockBtn}
          onPress={() => {
            mockRamsHoldPoint(id);
            setCurrentStep(id, 'setup');
            router.push(jobStepPath(id, 'setup'));
          }}
        >
          <Text style={styles.mockBtnText}>Mock submit all</Text>
        </Pressable>
      )}

      <HoldPointCard
        holdPoint={hp}
        readOnly={readOnly || (!canApprove && hp.state === 'pending')}
        onApprove={(name) => {
          approveHoldPoint(id, 'rams-approval', name);
          updateJob(id, { status: 'approved', permitStatus: 'approved' });
        }}
        onReject={(name, reason) => {
          rejectHoldPoint(id, 'rams-approval', name, reason);
          updateJob(id, { status: 'in-progress', permitStatus: 'draft' });
          setCurrentStep(id, 'documents');
          router.push(jobStepPath(id, 'documents'));
        }}
      />
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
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
  },
  mockBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },
});
