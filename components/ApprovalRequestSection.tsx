import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { APPROVAL_EMAIL_OPTIONS } from '../constants/seedData';
import BottomDrawer from './BottomDrawer';

function approverLabel(email: string): string {
  const match = APPROVAL_EMAIL_OPTIONS.find((opt) => opt.email === email);
  return match ? match.label : email;
}

interface ApprovalRequestSectionProps {
  approvalEmail: string;
  onApprovalEmailChange: (email: string) => void;
  onSubmit: () => void;
  canSubmit: boolean;
  submitting?: boolean;
  disabled?: boolean;
  submittedToEmail?: string | null;
}

export default function ApprovalRequestSection({
  approvalEmail,
  onApprovalEmailChange,
  onSubmit,
  canSubmit,
  submitting = false,
  disabled = false,
  submittedToEmail,
}: ApprovalRequestSectionProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const email = approvalEmail.trim();

  if (submittedToEmail) {
    return <Text style={styles.sentMeta}>Sent to {submittedToEmail}</Text>;
  }

  if (disabled) return null;

  return (
    <View style={styles.section}>
      <View style={styles.labelRow}>
        <Text style={styles.fieldLabel}>Approver email</Text>
        <View style={styles.optionalBadge}>
          <Text style={styles.optionalBadgeText}>Optional</Text>
        </View>
      </View>
      <TextInput
        style={styles.emailInput}
        placeholder="Enter email"
        placeholderTextColor="#999"
        value={approvalEmail}
        onChangeText={onApprovalEmailChange}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Pressable style={styles.dropdownTrigger} onPress={() => setDrawerOpen(true)}>
        <Text style={styles.dropdownTriggerText}>
          {email ? approverLabel(email) : 'Choose approver from list'}
        </Text>
        <Text style={styles.dropdownChevron}>▾</Text>
      </Pressable>
      <Pressable
        style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
        onPress={onSubmit}
        disabled={!canSubmit || submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#0066cc" />
        ) : (
          <Text style={[styles.submitBtnText, !canSubmit && styles.submitBtnTextDisabled]}>
            Submit
          </Text>
        )}
      </Pressable>

      <BottomDrawer visible={drawerOpen} title="Choose approver" onClose={() => setDrawerOpen(false)}>
        {APPROVAL_EMAIL_OPTIONS.map((opt) => (
          <Pressable
            key={opt.id}
            style={[styles.drawerOption, approvalEmail === opt.email && styles.drawerOptionActive]}
            onPress={() => {
              onApprovalEmailChange(opt.email);
              setDrawerOpen(false);
            }}
          >
            <Text style={styles.drawerOptionLabel}>{opt.label}</Text>
            <Text style={styles.drawerOptionEmail}>{opt.email}</Text>
          </Pressable>
        ))}
      </BottomDrawer>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: '#777' },
  optionalBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  optionalBadgeText: { fontSize: 10, color: '#888', fontWeight: '600' },
  emailInput: {
    borderWidth: 1,
    borderColor: '#e8e8e8',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontSize: 13,
    color: '#333',
    backgroundColor: '#fff',
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e8e8e8',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
  },
  dropdownTriggerText: { fontSize: 13, color: '#666', flex: 1 },
  dropdownChevron: { fontSize: 11, color: '#999', marginLeft: 6 },
  submitBtn: {
    alignSelf: 'stretch',
    backgroundColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtnDisabled: { backgroundColor: '#ccc' },
  submitBtnText: { fontSize: 14, fontWeight: '600', color: '#fff' },
  submitBtnTextDisabled: { color: '#eee' },
  sentMeta: { fontSize: 13, color: '#444', fontWeight: '600' },
  drawerOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  drawerOptionActive: { backgroundColor: '#f0f7ff' },
  drawerOptionLabel: { fontSize: 14, fontWeight: '600', color: '#222' },
  drawerOptionEmail: { fontSize: 12, color: '#666', marginTop: 2 },
});
