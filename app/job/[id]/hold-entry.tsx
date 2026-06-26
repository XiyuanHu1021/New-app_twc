import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import GasReadingRow from '../../../components/GasReadingRow';
import HoldPointCard from '../../../components/HoldPointCard';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { SETUP_CHECKLIST_OPTIONS } from '../../../constants/seedData';
import type { SetupChecklistKey } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import { advanceToNextStep, getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

export default function HoldEntryScreen() {
  const { id, job, readOnly } = useWizardGuard('hold-entry');
  const approveHoldPoint = useJobStore((s) => s.approveHoldPoint);
  const rejectHoldPoint = useJobStore((s) => s.rejectHoldPoint);
  const updateJob = useJobStore((s) => s.updateJob);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  if (!job) return null;

  const hp = job.holdPoints.find((h) => h.id === 'entry-authorisation')!;
  const isApproved = hp.state === 'approved';
  const latestGas = job.entryLog.gasReadings[job.entryLog.gasReadings.length - 1];

  const handleNext = () => {
    if (!isApproved) return;
    advanceToNextStep(id, 'hold-entry', setCurrentStep);
  };

  const handleBack = () => {
    const prev = getPrevStepId('hold-entry');
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Hold Point 2: Entry Authorisation"
      stepNumber={getStepNumber('hold-entry')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
      nextDisabled={!isApproved}
    >
      <Text style={styles.sectionTitle}>Setup summary</Text>
      {SETUP_CHECKLIST_OPTIONS.map((opt) => (
        <Text key={opt.id} style={styles.checkItem}>
          {job.setup[opt.id as SetupChecklistKey] ? '✓' : '○'} {opt.label}
        </Text>
      ))}

      {latestGas && (
        <View style={styles.gasSection}>
          <Text style={styles.sectionTitle}>Latest gas reading</Text>
          <GasReadingRow reading={latestGas} readOnly />
        </View>
      )}

      <HoldPointCard
        holdPoint={hp}
        readOnly={readOnly}
        onApprove={(name) => {
          approveHoldPoint(id, 'entry-authorisation', name);
          updateJob(id, { status: 'active', permitStatus: 'active' });
        }}
        onReject={(name, reason) => {
          rejectHoldPoint(id, 'entry-authorisation', name, reason);
          updateJob(id, { status: 'approved', permitStatus: 'approved' });
          setCurrentStep(id, 'setup');
          router.push(jobStepPath(id, 'setup'));
        }}
      />
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111', marginTop: 8 },
  checkItem: { fontSize: 14, color: '#444', paddingVertical: 2 },
  gasSection: { marginTop: 12 },
});
