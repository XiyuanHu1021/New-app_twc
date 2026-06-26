import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import HoldPointCard from '../../../components/HoldPointCard';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import { advanceToNextStep, getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

export default function HoldCompletionScreen() {
  const { id, job, readOnly } = useWizardGuard('hold-completion');
  const approveHoldPoint = useJobStore((s) => s.approveHoldPoint);
  const rejectHoldPoint = useJobStore((s) => s.rejectHoldPoint);
  const updateJob = useJobStore((s) => s.updateJob);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  if (!job) return null;

  const hp = job.holdPoints.find((h) => h.id === 'completion-inspection')!;
  const isApproved = hp.state === 'approved';
  const entryCount = job.entryLog.events.filter((e) => e.type === 'entry').length;

  const handleNext = () => {
    if (!isApproved) return;
    advanceToNextStep(id, 'hold-completion', setCurrentStep);
  };

  const handleBack = () => {
    const prev = getPrevStepId('hold-completion');
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Hold Point 3: Completion Inspection"
      stepNumber={getStepNumber('hold-completion')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
      nextDisabled={!isApproved}
    >
      <Text style={styles.summary}>
        Entry events logged: {job.entryLog.events.length} (entries: {entryCount})
      </Text>
      <Text style={styles.summary}>Gas readings: {job.entryLog.gasReadings.length}</Text>

      <HoldPointCard
        holdPoint={hp}
        readOnly={readOnly}
        onApprove={(name) => approveHoldPoint(id, 'completion-inspection', name)}
        onReject={(name, reason) => {
          rejectHoldPoint(id, 'completion-inspection', name, reason);
          updateJob(id, { status: 'active', permitStatus: 'active' });
          setCurrentStep(id, 'entry');
          router.push(jobStepPath(id, 'entry'));
        }}
      />
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  summary: { fontSize: 14, color: '#555' },
});
