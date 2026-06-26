import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { SetupChecklistItemState } from '../types';
import type { SetupChecklistKey } from '../constants/seedData';
import { isRescueSetupItem, isSetupItemVerified } from '../utils/setup';
import { useCurrentUserName } from '../hooks/useCurrentUser';
import PhotoUploadArea from './PhotoUploadArea';
import SetupSignatureSection from './SetupSignatureSection';

interface SetupChecklistItemCardProps {
  itemKey: SetupChecklistKey;
  label: string;
  item: SetupChecklistItemState;
  readOnly: boolean;
  onUpdate: (patch: Partial<SetupChecklistItemState>) => void;
}

export default function SetupChecklistItemCard({
  itemKey,
  label,
  item,
  readOnly,
  onUpdate,
}: SetupChecklistItemCardProps) {
  const [expanded, setExpanded] = useState(false);
  const loggedInName = useCurrentUserName();
  const requiresSignature = isRescueSetupItem(itemKey);
  const verified = isSetupItemVerified(item, itemKey);

  const colors = verified
    ? {
        borderColor: '#2e7d32',
        backgroundColor: '#e8f5e9',
        badgeBg: '#c8e6c9',
        badgeText: '#1b5e20',
      }
    : {
        borderColor: '#e0e0e0',
        backgroundColor: '#fff',
        badgeBg: '#f0f0f0',
        badgeText: '#666',
      };

  const handlePhoto = (fileName: string) => {
    if (requiresSignature) {
      onUpdate({ photoFileName: fileName, complete: false });
      return;
    }
    onUpdate({ photoFileName: fileName, complete: true });
  };

  const handleSignatureSubmit = () => {
    const name = (item.signerName?.trim() || loggedInName).trim();
    if (!name || !item.signatureAdded || !item.photoFileName) return;
    onUpdate({
      signerName: name,
      signedAt: new Date().toISOString(),
      complete: true,
    });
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
          <Text style={styles.title}>{label}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: colors.badgeBg }]}>
          <Text style={[styles.badgeText, { color: colors.badgeText }]}>
            {verified ? 'Complete' : 'Not started'}
          </Text>
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.body}>
          <PhotoUploadArea
            photoFileName={item.photoFileName}
            readOnly={readOnly}
            onPhotoSelected={handlePhoto}
          />

          {requiresSignature ? (
            <SetupSignatureSection
              title="Emergency rescue sign-off"
              signerName={item.signerName ?? ''}
              signedAt={item.signedAt ?? null}
              signatureAdded={Boolean(item.signatureAdded)}
              readOnly={readOnly}
              onSignerNameChange={(signerName) => onUpdate({ signerName })}
              onSignatureAdded={() => onUpdate({ signatureAdded: true })}
              onSubmit={handleSignatureSubmit}
              canSubmit={Boolean(
                item.photoFileName &&
                  (item.signerName?.trim() || loggedInName) &&
                  item.signatureAdded &&
                  !item.signedAt,
              )}
            />
          ) : null}

          <TextInput
            style={styles.notes}
            placeholder="Notes (optional)"
            placeholderTextColor="#bbb"
            value={item.notes}
            onChangeText={(notes) => onUpdate({ notes })}
            editable={!readOnly}
            multiline
          />
        </View>
      ) : null}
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
  title: { flex: 1, fontSize: 13, fontWeight: '600', color: '#333' },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
  body: { paddingHorizontal: 10, paddingBottom: 10, gap: 10 },
  notes: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 8,
    fontSize: 13,
    minHeight: 36,
    maxHeight: 56,
    textAlignVertical: 'top',
    color: '#444',
  },
});
