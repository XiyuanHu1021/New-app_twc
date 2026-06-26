import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HoldPointCard from '../../../components/HoldPointCard';
import StatusBadge from '../../../components/StatusBadge';
import { WIZARD_STEPS } from '../../../constants/seedData';
import { useJob, useJobId } from '../../../hooks/useJob';
import { useJobStore } from '../../../store/jobStore';
import { formatDate, getStepStatus, isTerminalJob, jobStepPath } from '../../../utils/wizard';

export default function JobOverviewScreen() {
  const id = useJobId();
  const job = useJob();
  const deleteJob = useJobStore((s) => s.deleteJob);

  if (!job) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Job not found</Text>
        <Pressable style={styles.btn} onPress={() => router.replace('/')}>
          <Text style={styles.btnText}>Back to Home</Text>
        </Pressable>
      </View>
    );
  }

  const terminal = isTerminalJob(job.status);

  const handleDelete = () => {
    Alert.alert('Delete job', `Delete "${job.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteJob(id);
          router.replace('/');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{job.title}</Text>
        <Text style={styles.meta}>{job.location}</Text>
        <Text style={styles.meta}>Client: {job.clientName}</Text>
        <Text style={styles.meta}>Contractor: {job.contractorName}</Text>

        <View style={styles.badges}>
          <StatusBadge status={job.status} />
          <StatusBadge status={job.permitStatus} />
        </View>

        <Text style={styles.updated}>Updated {formatDate(job.updatedAt)}</Text>

        {terminal ? (
          <View style={styles.terminalBox}>
            <Text style={styles.terminalText}>
              {job.status === 'closed'
                ? 'This permit is closed. Wizard is read-only.'
                : job.status === 'no-entry'
                  ? 'No entry required — remote method recorded.'
                  : 'Not a confined space — normal RAMS applies.'}
            </Text>
            {job.status === 'closed' && (
              <Pressable
                style={styles.viewBtn}
                onPress={() => router.push(jobStepPath(id, 'scope'))}
              >
                <Text style={styles.viewBtnText}>View wizard (read-only)</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <>
            <Pressable
              style={styles.resumeBtn}
              onPress={() => router.push(jobStepPath(id, job.currentStep))}
            >
              <Text style={styles.resumeBtnText}>Resume Wizard</Text>
            </Pressable>

            <Text style={styles.sectionTitle}>Wizard progress</Text>
            {WIZARD_STEPS.map((step) => {
              const state = getStepStatus(job, step.id);
              const tappable = state !== 'locked';
              return (
                <Pressable
                  key={step.id}
                  style={[styles.stepRow, state === 'locked' && styles.stepLocked]}
                  onPress={() => {
                    if (tappable) router.push(jobStepPath(id, step.id));
                  }}
                  disabled={!tappable}
                >
                  <Text style={styles.stepNum}>{step.step}</Text>
                  <Text
                    style={[
                      styles.stepLabel,
                      (state === 'current' || state === 'available') && styles.stepCurrent,
                    ]}
                  >
                    {step.label}
                  </Text>
                  <Text style={styles.stepState}>
                    {state === 'done'
                      ? '✓'
                      : state === 'current'
                        ? '→'
                        : state === 'available'
                          ? '○'
                          : '🔒'}
                  </Text>
                </Pressable>
              );
            })}
          </>
        )}

        <Text style={styles.sectionTitle}>Hold points</Text>
        {job.holdPoints.map((hp) => (
          <HoldPointCard key={hp.id} holdPoint={hp} onApprove={() => {}} onReject={() => {}} readOnly />
        ))}

        <Pressable style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Delete Job</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, gap: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  notFound: { fontSize: 18, color: '#666' },
  title: { fontSize: 22, fontWeight: '700', color: '#111' },
  meta: { fontSize: 15, color: '#555' },
  badges: { flexDirection: 'row', gap: 8, marginTop: 8 },
  updated: { fontSize: 12, color: '#999' },
  terminalBox: { backgroundColor: '#f5f5f5', padding: 14, borderRadius: 8, marginVertical: 8 },
  terminalText: { fontSize: 14, color: '#555' },
  viewBtn: {
    marginTop: 10,
    backgroundColor: '#0066cc',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  viewBtnText: { color: '#fff', fontWeight: '600' },
  resumeBtn: {
    backgroundColor: '#0066cc',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 8,
  },
  resumeBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#111', marginTop: 12 },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 10,
  },
  stepLocked: { opacity: 0.4 },
  stepNum: { width: 24, fontSize: 14, fontWeight: '700', color: '#0066cc' },
  stepLabel: { flex: 1, fontSize: 14, color: '#333' },
  stepCurrent: { fontWeight: '700', color: '#0066cc' },
  stepState: { fontSize: 14 },
  btn: {
    backgroundColor: '#0066cc',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  btnText: { color: '#fff', fontWeight: '600' },
  deleteBtn: {
    marginTop: 24,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#c62828',
    borderRadius: 8,
  },
  deleteBtnText: { color: '#c62828', fontWeight: '600' },
});
