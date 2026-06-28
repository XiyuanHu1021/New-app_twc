import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { APPROVAL_EMAIL_OPTIONS } from '../constants/seedData';
import type { DocumentStatus, DocumentSubmission } from '../types';
import { mockUploadFileName, simulateMockUpload } from '../utils/mockUpload';
import BottomDrawer from './BottomDrawer';

interface DocumentUploadCardProps {
  label: string;
  doc: DocumentSubmission;
  readOnly: boolean;
  onNotesChange: (notes: string) => void;
  onFileUpload: (patch: { uploadedFileName: string; status: 'not-started' }) => void;
  onSubmit: (patch: { status: DocumentStatus; approvalEmail: string | null }) => void;
}

const STATUS_LABELS: Record<DocumentStatus, string> = {
  'not-started': 'Not started',
  submitted: 'Pending',
  accepted: 'Accepted',
};

function cardColors(status: DocumentStatus) {
  switch (status) {
    case 'accepted':
      return {
        borderColor: '#2e7d32',
        backgroundColor: '#e8f5e9',
        badgeBg: '#c8e6c9',
        badgeText: '#1b5e20',
      };
    case 'submitted':
      return {
        borderColor: '#f57c00',
        backgroundColor: '#fff3e0',
        badgeBg: '#ffe0b2',
        badgeText: '#e65100',
      };
    default:
      return {
        borderColor: '#e0e0e0',
        backgroundColor: '#fff',
        badgeBg: '#f0f0f0',
        badgeText: '#666',
      };
  }
}

function approverLabel(email: string): string {
  const match = APPROVAL_EMAIL_OPTIONS.find((opt) => opt.email === email);
  return match ? match.label : email;
}

export default function DocumentUploadCard({
  label,
  doc,
  readOnly,
  onNotesChange,
  onFileUpload,
  onSubmit,
}: DocumentUploadCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [approvalEmail, setApprovalEmail] = useState(doc.approvalEmail ?? '');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    setApprovalEmail(doc.approvalEmail ?? '');
  }, [doc.type, doc.approvalEmail]);

  const colors = cardColors(doc.status);
  const hasFile = Boolean(doc.uploadedFileName);
  const email = approvalEmail.trim();
  const canSubmit =
    hasFile && !readOnly && doc.status === 'not-started';

  const mockUpload = async () => {
    if (readOnly || uploading) return;
    setUploadError('');
    setUploading(true);
    try {
      await simulateMockUpload();
      onFileUpload({
        uploadedFileName: mockUploadFileName('document', label),
        status: 'not-started',
      });
    } catch {
      setUploadError('Upload failed. Try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    onSubmit({
      status: email ? 'submitted' : 'accepted',
      approvalEmail: email || null,
    });
    setSubmitting(false);
  };

  const selectApprover = (selectedEmail: string) => {
    setApprovalEmail(selectedEmail);
    setDrawerOpen(false);
  };

  return (
    <View
      style={[
        styles.card,
        { borderColor: colors.borderColor, backgroundColor: colors.backgroundColor },
      ]}
    >
      <Pressable
        style={styles.header}
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
      >
        <View style={styles.headerMain}>
          <Text style={styles.chevron}>{expanded ? '▾' : '▸'}</Text>
          <View style={styles.headerText}>
            <Text style={styles.docLabel}>{label}</Text>
            {hasFile && !expanded ? (
              <Text style={styles.headerMeta} numberOfLines={1}>
                {doc.uploadedFileName}
              </Text>
            ) : null}
          </View>
        </View>
        <View style={[styles.badge, { backgroundColor: colors.badgeBg }]}>
          <Text style={[styles.badgeText, { color: colors.badgeText }]}>
            {STATUS_LABELS[doc.status]}
          </Text>
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.body}>
          <Pressable
            style={[
              styles.uploadArea,
              hasFile && styles.uploadAreaDone,
              readOnly && styles.uploadAreaDisabled,
            ]}
            onPress={() => void mockUpload()}
            disabled={readOnly || uploading}
          >
            {uploading ? (
              <>
                <ActivityIndicator color="#0066cc" size="small" />
                <Text style={styles.uploadHint}>Uploading…</Text>
              </>
            ) : (
              <>
                <Text style={styles.uploadTitle}>
                  {hasFile ? 'Tap to replace file' : 'Tap to upload'}
                </Text>
                {hasFile ? (
                  <Text style={[styles.uploadFileName, styles.uploadFileNameDone]} numberOfLines={1}>
                    {doc.uploadedFileName}
                  </Text>
                ) : (
                  <Text style={styles.uploadHint}>PDF, Word, or image</Text>
                )}
              </>
            )}
          </Pressable>
          {uploadError ? <Text style={styles.error}>{uploadError}</Text> : null}

          <View style={styles.approvalSection}>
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
              onChangeText={setApprovalEmail}
              editable={!readOnly}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {!readOnly ? (
              <Pressable style={styles.dropdownTrigger} onPress={() => setDrawerOpen(true)}>
                <Text style={styles.dropdownTriggerText}>
                  {email ? approverLabel(email) : 'Choose approver from list'}
                </Text>
                <Text style={styles.dropdownChevron}>▾</Text>
              </Pressable>
            ) : null}
            {!readOnly ? (
              <Pressable
                style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
                onPress={handleSubmit}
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
            ) : null}
            {doc.status === 'submitted' && doc.approvalEmail ? (
              <Text style={styles.sentMeta}>Sent to {doc.approvalEmail}</Text>
            ) : null}
          </View>

          <TextInput
            style={styles.notes}
            placeholder="Notes (optional)"
            placeholderTextColor="#bbb"
            value={doc.notes}
            onChangeText={onNotesChange}
            editable={!readOnly}
            multiline
          />
        </View>
      ) : null}

      <BottomDrawer
        visible={drawerOpen}
        title="Choose approver"
        onClose={() => setDrawerOpen(false)}
      >
        {APPROVAL_EMAIL_OPTIONS.map((opt) => (
          <Pressable
            key={opt.id}
            style={[styles.drawerOption, approvalEmail === opt.email && styles.drawerOptionActive]}
            onPress={() => selectApprover(opt.email)}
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
  card: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    padding: 10,
  },
  headerMain: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  chevron: { fontSize: 12, color: '#888', marginTop: 2, width: 12 },
  headerText: { flex: 1, gap: 1 },
  docLabel: { fontSize: 14, fontWeight: '600', color: '#333' },
  headerMeta: { fontSize: 11, color: '#888' },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
  body: { paddingHorizontal: 10, paddingBottom: 10, gap: 10 },
  uploadArea: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#d0d0d0',
    borderRadius: 8,
    backgroundColor: '#fafafa',
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    gap: 2,
  },
  uploadAreaDisabled: { opacity: 0.6 },
  uploadAreaDone: {
    borderColor: '#a5d6a7',
    backgroundColor: '#f1f8f4',
  },
  uploadTitle: { fontSize: 13, fontWeight: '600', color: '#555' },
  uploadFileName: { fontSize: 12, color: '#777', maxWidth: '100%' },
  uploadFileNameDone: { color: '#2e7d32', fontWeight: '600' },
  uploadHint: { fontSize: 11, color: '#aaa' },
  approvalSection: { gap: 6 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: '#777' },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: 'center',
  },
  submitBtnDisabled: { borderColor: '#ccc' },
  submitBtnText: { fontSize: 14, fontWeight: '600', color: '#0066cc' },
  submitBtnTextDisabled: { color: '#aaa' },
  sentMeta: { fontSize: 11, color: '#e65100', fontWeight: '600' },
  notes: {
    borderWidth: 0,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 8,
    paddingHorizontal: 0,
    fontSize: 13,
    minHeight: 36,
    maxHeight: 56,
    textAlignVertical: 'top',
    color: '#444',
    backgroundColor: 'transparent',
  },
  drawerOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  drawerOptionActive: { backgroundColor: '#f0f7ff' },
  drawerOptionLabel: { fontSize: 14, fontWeight: '600', color: '#222' },
  drawerOptionEmail: { fontSize: 12, color: '#666', marginTop: 2 },
  error: { color: '#c00', fontSize: 12 },
});
