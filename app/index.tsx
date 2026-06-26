import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StatusBadge from '../components/StatusBadge';
import { useJobStore } from '../store/jobStore';
import { formatDate } from '../utils/wizard';

export default function HomeScreen() {
  const jobs = useJobStore((s) => s.jobs);
  const deleteJob = useJobStore((s) => s.deleteJob);

  const confirmDelete = (id: string, title: string) => {
    Alert.alert('Delete job', `Delete "${title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteJob(id),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Confined Space Entry</Text>
        <Text style={styles.subtitle}>
          Contractor requirements, ITP hold points & entry checklist
        </Text>

        <Pressable style={styles.primaryButton} onPress={() => router.push('/create-job')}>
          <Text style={styles.primaryButtonText}>+ New Job</Text>
        </Pressable>

        {jobs.length > 0 ? (
          <View style={styles.jobList}>
            <Text style={styles.sectionTitle}>Your jobs ({jobs.length})</Text>
            <Text style={styles.hint}>Long-press a job to delete</Text>
            {[...jobs].reverse().map((job) => (
              <Pressable
                key={job.id}
                style={styles.jobCard}
                onPress={() => router.push(`/job/${job.id}`)}
                onLongPress={() => confirmDelete(job.id, job.title)}
              >
                <View style={styles.jobHeader}>
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <StatusBadge status={job.status} />
                </View>
                <View style={styles.badgeRow}>
                  <StatusBadge status={job.permitStatus} />
                </View>
                <Text style={styles.jobMeta}>{job.location}</Text>
                <Text style={styles.jobDate}>Updated {formatDate(job.updatedAt)}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text style={styles.empty}>No jobs yet. Tap New Job to begin.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24, gap: 12 },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 8 },
  primaryButton: {
    backgroundColor: '#0066cc',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginTop: 8 },
  hint: { fontSize: 12, color: '#999', marginBottom: 4 },
  jobList: { gap: 10 },
  jobCard: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    backgroundColor: '#fafafa',
  },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  badgeRow: { flexDirection: 'row', marginTop: 6 },
  jobTitle: { fontSize: 16, fontWeight: '600', color: '#111', flex: 1 },
  jobMeta: { fontSize: 14, color: '#666', marginTop: 4 },
  jobDate: { fontSize: 12, color: '#999', marginTop: 4 },
  empty: { fontSize: 14, color: '#888', textAlign: 'center', marginTop: 16 },
});
