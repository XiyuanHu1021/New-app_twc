import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import GasReadingRow from '../../../components/GasReadingRow';
import HoldPointCard from '../../../components/HoldPointCard';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { SETUP_CHECKLIST_OPTIONS } from '../../../constants/seedData';
import type { SetupChecklistKey } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import { isSetupItemVerified } from '../../../utils/setup';
import { getPrevStepId, getStepNumber, isStepRequirementsMet, jobStepPath } from '../../../utils/wizard';

export default function HoldEntryScreen() {
  const { id, job, readOnly } = useWizardGuard('hold-entry');
  const approveHoldPoint = useJobStore((s) => s.approveHoldPoint);
  const rejectHoldPoint = useJobStore((s) => s.rejectHoldPoint);
  const updateHoldPoint = useJobStore((s) => s.updateHoldPoint);
  const updateJob = useJobStore((s) => s.updateJob);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
  const { goNext, error, setError } = useWizardNext('hold-entry');

  if (!job) return null;

  const hp = job.holdPoints.find((h) => h.id === 'entry-authorisation')!;
  const latestGas = job.entryLog.gasReadings[job.entryLog.gasReadings.length - 1];
  const prerequisitesMet = isStepRequirementsMet(job, 'setup');
  const awaitingClient =
    hp.state === 'pending' && Boolean(hp.submittedAt && hp.approvalEmail);
  const canSendForApproval = hp.state === 'pending' && !hp.submittedAt;

  const handleSubmitApproval = (approvalEmail: string | null) => {
    if (!prerequisitesMet) return;

    if (approvalEmail) {
      updateHoldPoint(id, 'entry-authorisation', {
        approvalEmail,
        submittedAt: new Date().toISOString(),
      });
      return;
    }

    approveHoldPoint(id, 'entry-authorisation', 'Sent without email');
    updateJob(id, { status: 'active', permitStatus: 'active' });
  };

  const handleResend = () => {
    updateHoldPoint(id, 'entry-authorisation', {
      submittedAt: new Date().toISOString(),
    });
  };

  const handleMockApprove = () => {
    approveHoldPoint(id, 'entry-authorisation', 'Mock Client');
    updateJob(id, { status: 'active', permitStatus: 'active' });
  };

  const handleNext = () => {
    setError('');
    goNext();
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
    >
      <Text style={styles.l101Note}>
        L101 paras 138–139: client sign-off that pre-entry setup is complete and entry may proceed.
      </Text>

      <Text style={styles.sectionTitle}>Setup summary</Text>
      {SETUP_CHECKLIST_OPTIONS.map((opt) => {
        const item = job.setup.items[opt.id];
        const verified = item ? isSetupItemVerified(item, opt.id as SetupChecklistKey) : false;
        return (
          <Text key={opt.id} style={styles.checkItem}>
            {verified ? '✓' : '○'} {opt.label}
          </Text>
        );
      })}

      {latestGas && (
        <View style={styles.gasSection}>
          <Text style={styles.sectionTitle}>Latest gas reading</Text>
          <GasReadingRow reading={latestGas} readOnly />
        </View>
      )}

      <View style={styles.holdPointBanner}>
        <Text style={styles.holdPointBannerText}>{hp.label}</Text>
      </View>

      {canSendForApproval && !prerequisitesMet && (
        <View style={styles.warn}>
          <Text style={styles.warnText}>
            Complete pre-entry setup (Step 8) before sending this hold point for approval.
          </Text>
        </View>
      )}

      {canSendForApproval ? (
        <HoldPointCard
          holdPoint={hp}
          variant="contractor"
          hideLabel
          readOnly={readOnly}
          prerequisitesMet={prerequisitesMet}
          onSubmitApproval={handleSubmitApproval}
          onResend={handleResend}
          onMockApprove={!readOnly ? handleMockApprove : undefined}
          onApprove={() => {}}
          onReject={() => {}}
        />
      ) : (
        <HoldPointCard
          holdPoint={hp}
          hideLabel
          readOnly={readOnly || hp.state !== 'pending'}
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
      )}

      {awaitingClient ? (
        <Text style={styles.awaitingHint}>
          Tap Approve on the card above once the client has signed off, then continue.
        </Text>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  l101Note: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111', marginTop: 8 },
  checkItem: { fontSize: 14, color: '#444', paddingVertical: 2 },
  gasSection: { marginTop: 12 },
  holdPointBanner: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 12,
  },
  holdPointBannerText: { fontSize: 14, fontWeight: '700', color: '#333' },
  warn: { backgroundColor: '#fff3e0', padding: 12, borderRadius: 8 },
  warnText: { color: '#e65100', fontSize: 13 },
  awaitingHint: { fontSize: 13, color: '#666', lineHeight: 18, marginTop: 4 },
  error: { color: '#c00', fontSize: 14 },
});
