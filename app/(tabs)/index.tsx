import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import JobListCard from '../../components/JobListCard';
import { useJobStore } from '../../store/jobStore';
import { isActiveJob } from '../../utils/jobStatus';

export default function JobsScreen() {
  const jobs = useJobStore((s) => s.jobs);
  const deleteJob = useJobStore((s) => s.deleteJob);
  const activeJobs = jobs.filter(isActiveJob);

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
        <Text style={styles.subtitle}>
          Contractor requirements, ITP hold points & entry checklist
        </Text>

        <Pressable style={styles.primaryButton} onPress={() => router.push('/create-job')}>
          <Text style={styles.primaryButtonText}>+ New Job</Text>
        </Pressable>

        {activeJobs.length > 0 ? (
          <View style={styles.jobList}>
            <Text style={styles.sectionTitle}>Active jobs ({activeJobs.length})</Text>
            <Text style={styles.hint}>Long-press a job to delete</Text>
            {[...activeJobs].reverse().map((job) => (
              <JobListCard
                key={job.id}
                job={job}
                onLongPress={() => confirmDelete(job.id, job.title)}
              />
            ))}
          </View>
        ) : (
          <Text style={styles.empty}>No active jobs. Tap New Job to begin.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24, gap: 12 },
  subtitle: { fontSize: 15, color: '#666', lineHeight: 20 },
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
  empty: { fontSize: 14, color: '#888', textAlign: 'center', marginTop: 16 },
});
