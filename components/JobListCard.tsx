import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getJobDisplayStatus } from '../utils/jobStatus';
import { formatDate } from '../utils/wizard';
import type { Job } from '../types';
import StatusBadge from './StatusBadge';

interface JobListCardProps {
  job: Job;
  onLongPress?: () => void;
}

export default function JobListCard({ job, onLongPress }: JobListCardProps) {
  const displayStatus = getJobDisplayStatus(job);

  return (
    <Pressable
      style={styles.jobCard}
      onPress={() => router.push(`/job/${job.id}`)}
      onLongPress={onLongPress}
    >
      <View style={styles.jobHeader}>
        <Text style={styles.jobTitle}>{job.title}</Text>
        <StatusBadge status={displayStatus} />
      </View>
      <Text style={styles.jobMeta}>{job.location}</Text>
      <Text style={styles.jobDate}>Updated {formatDate(job.updatedAt)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  jobCard: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    backgroundColor: '#fafafa',
  },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  jobTitle: { fontSize: 16, fontWeight: '600', color: '#111', flex: 1 },
  jobMeta: { fontSize: 14, color: '#666', marginTop: 6 },
  jobDate: { fontSize: 12, color: '#999', marginTop: 4 },
});
