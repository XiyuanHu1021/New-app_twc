import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import JobListCard from '../../components/JobListCard';
import JobsTabSwitcher from '../../components/JobsTabSwitcher';
import { useJobStore } from '../../store/jobStore';
import {
  filterJobsForTab,
  isLivePermitJob,
  isPreEntryPermitJob,
  type JobsHomeTab,
} from '../../utils/jobListFilters';
import { isActiveJob } from '../../utils/jobStatus';

export default function JobsScreen() {
  const jobs = useJobStore((s) => s.jobs);
  const activeJobs = jobs.filter(isActiveJob);
  const [activeTab, setActiveTab] = useState<JobsHomeTab>('live');

  const liveCount = activeJobs.filter(isLivePermitJob).length;
  const preEntryCount = activeJobs.filter(isPreEntryPermitJob).length;
  const visibleJobs = filterJobsForTab(activeJobs, activeTab);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>
          Contractor requirements, ITP hold points & entry checklist
        </Text>

        <Pressable style={styles.primaryButton} onPress={() => router.push('/create-job')}>
          <Text style={styles.primaryButtonText}>+ New Job</Text>
        </Pressable>

        <JobsTabSwitcher
          activeTab={activeTab}
          onTabChange={setActiveTab}
          liveCount={liveCount}
          preEntryCount={preEntryCount}
        />

        {visibleJobs.length > 0 ? (
          <View style={styles.jobList}>
            {visibleJobs.map((job) => (
              <JobListCard key={job.id} job={job} />
            ))}
          </View>
        ) : (
          <Text style={styles.empty}>
            {activeTab === 'live'
              ? 'No live permits on site.'
              : 'No permits awaiting entry.'}
          </Text>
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
    marginBottom: 4,
  },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  jobList: { gap: 10 },
  empty: { fontSize: 14, color: '#888', textAlign: 'center', marginTop: 16 },
});
