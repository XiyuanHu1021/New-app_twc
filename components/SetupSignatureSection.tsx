import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCurrentUserName } from '../hooks/useCurrentUser';

interface SetupSignatureSectionProps {
  title: string;
  signerName: string;
  signedAt: string | null;
  signatureAdded: boolean;
  readOnly?: boolean;
  onSignerNameChange: (name: string) => void;
  onSignatureAdded: () => void;
  onSubmit: () => void;
  canSubmit: boolean;
}

export default function SetupSignatureSection({
  title,
  signerName,
  signedAt,
  signatureAdded,
  readOnly = false,
  onSignerNameChange,
  onSignatureAdded,
  onSubmit,
  canSubmit,
}: SetupSignatureSectionProps) {
  const loggedInName = useCurrentUserName();
  const displayName = signerName.trim() || loggedInName;

  useEffect(() => {
    if (!signedAt && !signerName.trim() && loggedInName) {
      onSignerNameChange(loggedInName);
    }
  }, [signedAt, signerName, loggedInName, onSignerNameChange]);

  if (signedAt) {
    return (
      <View style={styles.section}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.signedMeta}>
          Signed by {signerName} · {new Date(signedAt).toLocaleString()}
        </Text>
      </View>
    );
  }

  if (readOnly) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.fieldLabel}>Signer name</Text>
      <Text style={styles.nameValue}>{displayName}</Text>
      <Pressable
        style={[styles.signaturePad, signatureAdded && styles.signaturePadDone]}
        onPress={onSignatureAdded}
      >
        <Text style={styles.signaturePadText}>
          {signatureAdded ? '✓ Signature added' : 'Tap to add signature'}
        </Text>
      </Pressable>
      <Pressable
        style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
        onPress={onSubmit}
        disabled={!canSubmit}
      >
        <Text style={[styles.submitBtnText, !canSubmit && styles.submitBtnTextDisabled]}>
          Submit
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8, marginTop: 4 },
  title: { fontSize: 13, fontWeight: '700', color: '#444' },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: '#777' },
  nameValue: {
    borderWidth: 1,
    borderColor: '#e8e8e8',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontSize: 13,
    color: '#333',
    backgroundColor: '#f9f9f9',
  },
  signaturePad: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ccc',
    borderRadius: 8,
    minHeight: 72,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fafafa',
  },
  signaturePadDone: {
    borderColor: '#2e7d32',
    backgroundColor: '#e8f5e9',
  },
  signaturePadText: { fontSize: 13, color: '#666', fontWeight: '600' },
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
  signedMeta: { fontSize: 12, color: '#2e7d32', fontWeight: '600' },
});
