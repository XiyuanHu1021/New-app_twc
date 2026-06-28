import { StyleSheet, Text, View } from 'react-native';
import type { HoldPointState, JobStatus, PermitStatus } from '../types';

interface StatusBadgeProps {
  status: JobStatus | PermitStatus | HoldPointState | 'submitted' | 'accepted' | 'not-started';
}

const COLORS: Record<string, { bg: string; text: string }> = {
  draft: { bg: '#e8e8e8', text: '#555' },
  'normal-rams': { bg: '#e3f2fd', text: '#1565c0' },
  'no-entry': { bg: '#e8f5e9', text: '#2e7d32' },
  'in-progress': { bg: '#fff3e0', text: '#e65100' },
  'under-review': { bg: '#fff8e1', text: '#f57f17' },
  'awaiting-approval': { bg: '#fff8e1', text: '#f57f17' },
  approved: { bg: '#e8f5e9', text: '#2e7d32' },
  active: { bg: '#c8e6c9', text: '#1b5e20' },
  'in-practical': { bg: '#e3f2fd', text: '#1565c0' },
  suspended: { bg: '#ffe0b2', text: '#e65100' },
  completed: { bg: '#b3e5fc', text: '#0277bd' },
  closed: { bg: '#cfd8dc', text: '#37474f' },
  pending: { bg: '#fff8e1', text: '#f57f17' },
  rejected: { bg: '#ffcdd2', text: '#c62828' },
  accepted: { bg: '#c8e6c9', text: '#1b5e20' },
  submitted: { bg: '#bbdefb', text: '#1565c0' },
  'not-started': { bg: '#eeeeee', text: '#757575' },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const colors = COLORS[status] ?? COLORS.draft;
  const label = status.replace(/-/g, ' ');

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
