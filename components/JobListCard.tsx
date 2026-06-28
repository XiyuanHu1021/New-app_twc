import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useElapsedTimer } from '../hooks/useElapsedTimer';
import type { Job } from '../types';
import { getActiveEntrySession, getLatestExitEvent } from '../utils/entrySession';
import { getJobDisplayStatus } from '../utils/jobStatus';
import { formatDate } from '../utils/wizard';
import StatusBadge from './StatusBadge';

interface JobListCardProps {
  job: Job;
}

export default function JobListCard({ job }: JobListCardProps) {
  const displayStatus = getJobDisplayStatus(job);
  const session = getActiveEntrySession(job);
  const elapsed = useElapsedTimer(session?.enteredAt ?? null);
  const lastExit = getLatestExitEvent(job);
  const activeStyle = session ? styles.jobCardActive : undefined;

  return (
    <Pressable
      style={[styles.jobCard, activeStyle]}
      onPress={() => router.push(`/job/${job.id}`)}
    >
      {session ? (
        <View style={styles.liveRow}>
          <Text style={styles.liveLabel}>In confined space</Text>
          <Text style={styles.liveTimer}>{elapsed}</Text>
        </View>
      ) : null}

      <View style={styles.jobHeader}>
        <Text style={styles.jobTitle}>{job.title}</Text>
        <StatusBadge status={displayStatus} />
      </View>
      <Text style={styles.jobMeta}>{job.location}</Text>
      {session ? (
        <Text style={styles.sessionMeta}>
          {session.personName} · entered {formatDate(session.enteredAt)}
        </Text>
      ) : job.status === 'in-practical' && lastExit ? (
        <Text style={styles.sessionMeta}>
          Last exited {formatDate(lastExit.timestamp)}
        </Text>
      ) : (
        <Text style={styles.jobDate}>Updated {formatDate(job.updatedAt)}</Text>
      )}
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
    gap: 6,
  },
  jobCardActive: {
    borderColor: '#f57c00',
    backgroundColor: '#fff8e1',
  },
  liveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  liveLabel: { fontSize: 13, fontWeight: '700', color: '#e65100' },
  liveTimer: { fontSize: 18, fontWeight: '700', color: '#e65100', fontVariant: ['tabular-nums'] },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  jobTitle: { fontSize: 16, fontWeight: '600', color: '#111', flex: 1 },
  jobMeta: { fontSize: 14, color: '#666' },
  sessionMeta: { fontSize: 12, color: '#888' },
  jobDate: { fontSize: 12, color: '#999' },
});
