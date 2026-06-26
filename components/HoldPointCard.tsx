import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { HoldPoint } from '../types';
import SignatureStub from './SignatureStub';
import StatusBadge from './StatusBadge';

interface HoldPointCardProps {
  holdPoint: HoldPoint;
  onApprove: (approverName: string) => void;
  onReject: (approverName: string, reason: string) => void;
  readOnly?: boolean;
}

export default function HoldPointCard({
  holdPoint,
  onApprove,
  onReject,
  readOnly = false,
}: HoldPointCardProps) {
  const [mode, setMode] = useState<'idle' | 'approve' | 'reject'>('idle');
  const [rejectReason, setRejectReason] = useState('');

  if (readOnly || holdPoint.state !== 'pending') {
    return (
      <View style={styles.card}>
        <Text style={styles.label}>{holdPoint.label}</Text>
        <StatusBadge status={holdPoint.state} />
        {holdPoint.approverName ? (
          <Text style={styles.meta}>By: {holdPoint.approverName}</Text>
        ) : null}
        {holdPoint.approvedAt ? (
          <Text style={styles.meta}>{new Date(holdPoint.approvedAt).toLocaleString()}</Text>
        ) : null}
        {holdPoint.rejectionReason ? (
          <Text style={styles.rejectReason}>Reason: {holdPoint.rejectionReason}</Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{holdPoint.label}</Text>
      <StatusBadge status={holdPoint.state} />

      {mode === 'idle' && (
        <View style={styles.actions}>
          <Pressable style={styles.approveBtn} onPress={() => setMode('approve')}>
            <Text style={styles.approveBtnText}>Approve</Text>
          </Pressable>
          <Pressable style={styles.rejectBtn} onPress={() => setMode('reject')}>
            <Text style={styles.rejectBtnText}>Reject</Text>
          </Pressable>
        </View>
      )}

      {mode === 'approve' && (
        <SignatureStub
          label="Approver name"
          onConfirm={(name) => {
            onApprove(name);
            setMode('idle');
          }}
        />
      )}

      {mode === 'reject' && (
        <View style={styles.rejectForm}>
          <TextInput
            style={styles.input}
            placeholder="Rejection reason (required)"
            value={rejectReason}
            onChangeText={setRejectReason}
            multiline
          />
          <SignatureStub
            label="Your name"
            onConfirm={(name) => {
              if (!rejectReason.trim()) return;
              onReject(name, rejectReason.trim());
              setMode('idle');
              setRejectReason('');
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    gap: 8,
    backgroundColor: '#fafafa',
  },
  label: { fontSize: 14, fontWeight: '600', color: '#333' },
  meta: { fontSize: 13, color: '#666' },
  rejectReason: { fontSize: 13, color: '#c62828' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  approveBtn: {
    flex: 1,
    backgroundColor: '#2e7d32',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  approveBtnText: { color: '#fff', fontWeight: '600' },
  rejectBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#c62828',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  rejectBtnText: { color: '#c62828', fontWeight: '600' },
  rejectForm: { gap: 8, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    minHeight: 60,
    textAlignVertical: 'top',
  },
});
