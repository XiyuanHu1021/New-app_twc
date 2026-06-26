import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { HoldPoint } from '../types';
import ApprovalRequestSection from './ApprovalRequestSection';
import SignatureStub from './SignatureStub';
import StatusBadge from './StatusBadge';

interface HoldPointCardProps {
  holdPoint: HoldPoint;
  onApprove: (approverName: string) => void;
  onReject: (approverName: string, reason: string) => void;
  onSubmitApproval?: (approvalEmail: string | null) => void;
  onResend?: () => void;
  /** Contractor sends for approval; client approves/rejects on-site */
  variant?: 'contractor' | 'client';
  prerequisitesMet?: boolean;
  readOnly?: boolean;
  /** Hide the card title when shown in an external banner */
  hideLabel?: boolean;
  onMockApprove?: () => void;
}

function cardColors(holdPoint: HoldPoint) {
  if (holdPoint.state === 'approved') {
    return { borderColor: '#2e7d32', backgroundColor: '#e8f5e9' };
  }
  if (holdPoint.state === 'rejected') {
    return { borderColor: '#c62828', backgroundColor: '#ffebee' };
  }
  if (holdPoint.submittedAt && holdPoint.approvalEmail) {
    return { borderColor: '#f57c00', backgroundColor: '#fff3e0' };
  }
  return { borderColor: '#ddd', backgroundColor: '#fafafa' };
}

function showHoldPointBadge(holdPoint: HoldPoint): boolean {
  if (holdPoint.state === 'approved' || holdPoint.state === 'rejected') return true;
  return Boolean(holdPoint.submittedAt && holdPoint.approvalEmail);
}

function displayStatus(holdPoint: HoldPoint): 'pending' | 'approved' | 'rejected' | null {
  if (holdPoint.state === 'approved') return 'approved';
  if (holdPoint.state === 'rejected') return 'rejected';
  if (holdPoint.submittedAt && holdPoint.approvalEmail) return 'pending';
  return null;
}

export default function HoldPointCard({
  holdPoint,
  onApprove,
  onReject,
  onSubmitApproval,
  onResend,
  variant = 'client',
  prerequisitesMet = true,
  readOnly = false,
  hideLabel = false,
  onMockApprove,
}: HoldPointCardProps) {
  const isContractor = variant === 'contractor';
  const [mode, setMode] = useState<'idle' | 'approve' | 'reject'>('idle');
  const [rejectReason, setRejectReason] = useState('');
  const [approvalEmail, setApprovalEmail] = useState(holdPoint.approvalEmail ?? '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setApprovalEmail(holdPoint.approvalEmail ?? '');
  }, [holdPoint.id, holdPoint.approvalEmail]);

  const colors = cardColors(holdPoint);
  const awaitingClient =
    holdPoint.state === 'pending' && Boolean(holdPoint.submittedAt && holdPoint.approvalEmail);
  const canSubmitRequest =
    prerequisitesMet &&
    !readOnly &&
    holdPoint.state === 'pending' &&
    !holdPoint.submittedAt &&
    Boolean(onSubmitApproval);

  const handleSubmitApproval = () => {
    if (!canSubmitRequest || submitting || !onSubmitApproval) return;
    setSubmitting(true);
    const email = approvalEmail.trim();
    onSubmitApproval(email || null);
    setSubmitting(false);
  };

  if (readOnly || holdPoint.state !== 'pending') {
    const badgeStatus = displayStatus(holdPoint);
    return (
      <View style={[styles.card, { borderColor: colors.borderColor, backgroundColor: colors.backgroundColor }]}>
        {!hideLabel ? <Text style={styles.label}>{holdPoint.label}</Text> : null}
        {badgeStatus ? <StatusBadge status={badgeStatus} /> : null}
        {holdPoint.approvalEmail && holdPoint.submittedAt ? (
          <Text style={styles.meta}>Sent to {holdPoint.approvalEmail}</Text>
        ) : null}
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
    <View style={[styles.card, { borderColor: colors.borderColor, backgroundColor: colors.backgroundColor }]}>
      {!hideLabel ? <Text style={styles.label}>{holdPoint.label}</Text> : null}
      {showHoldPointBadge(holdPoint) && displayStatus(holdPoint) ? (
        <StatusBadge status={displayStatus(holdPoint)!} />
      ) : null}

      {canSubmitRequest ? (
        <>
          <ApprovalRequestSection
            approvalEmail={approvalEmail}
            onApprovalEmailChange={setApprovalEmail}
            onSubmit={handleSubmitApproval}
            canSubmit={prerequisitesMet}
            submitting={submitting}
          />
          {onMockApprove ? (
            <Pressable style={styles.mockBtn} onPress={onMockApprove}>
              <Text style={styles.mockBtnText}>Mock approve</Text>
            </Pressable>
          ) : null}
        </>
      ) : null}

      {awaitingClient ? (
        <>
          <Text style={styles.sentMeta}>Sent to {holdPoint.approvalEmail}</Text>
          <Text style={styles.awaitingHint}>
            {isContractor
              ? 'Awaiting client approval. You will be notified when sign-off is received.'
              : 'Awaiting client approval. Approve or reject once sign-off is received.'}
          </Text>
        </>
      ) : null}

      {isContractor && awaitingClient && !readOnly && onResend ? (
        <Pressable style={styles.resendBtn} onPress={onResend}>
          <Text style={styles.resendBtnText}>Resend</Text>
        </Pressable>
      ) : null}

      {!isContractor && awaitingClient && mode === 'idle' ? (
        <View style={styles.actions}>
          <Pressable style={styles.approveBtn} onPress={() => setMode('approve')}>
            <Text style={styles.approveBtnText}>Approve</Text>
          </Pressable>
          <Pressable style={styles.rejectBtn} onPress={() => setMode('reject')}>
            <Text style={styles.rejectBtnText}>Reject</Text>
          </Pressable>
        </View>
      ) : null}

      {!isContractor && mode === 'approve' && (
        <SignatureStub
          label="Approver name"
          onConfirm={(name) => {
            onApprove(name);
            setMode('idle');
          }}
        />
      )}

      {!isContractor && mode === 'reject' && (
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
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  label: { fontSize: 14, fontWeight: '600', color: '#333' },
  meta: { fontSize: 13, color: '#666' },
  awaitingHint: { fontSize: 12, color: '#e65100', lineHeight: 16 },
  sentMeta: { fontSize: 11, color: '#e65100', fontWeight: '600' },
  rejectReason: { fontSize: 13, color: '#c62828' },
  resendBtn: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: 'center',
  },
  resendBtnText: { fontSize: 14, fontWeight: '600', color: '#0066cc' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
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
  rejectForm: { gap: 8, marginTop: 4 },
  mockBtn: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  mockBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    minHeight: 60,
    textAlignVertical: 'top',
  },
});
