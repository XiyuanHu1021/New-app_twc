import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { TrainingRecord } from '../types';
import PersonSelectionDrawer from './PersonSelectionDrawer';

interface TrainingReportCardProps {
  label: string;
  records: Array<TrainingRecord & { index: number }>;
  suggestedPersonIds: string[];
  readOnly: boolean;
  onApplyPeople: (personIds: string[]) => void;
}

export default function TrainingReportCard({
  label,
  records,
  suggestedPersonIds,
  readOnly,
  onApplyPeople,
}: TrainingReportCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [viewPersonId, setViewPersonId] = useState<string | null>(null);

  const selectedPersonIds = records.map((r) => r.personId);

  const openSelect = () => {
    setViewPersonId(null);
    setDrawerOpen(true);
  };

  const openPersonDocuments = (personId: string) => {
    setViewPersonId(personId);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setViewPersonId(null);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable
          style={styles.headerToggle}
          onPress={() => setExpanded((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
        >
          <Text style={styles.chevron}>{expanded ? '▾' : '▸'}</Text>
          <Text style={styles.cardTitle}>{label}</Text>
        </Pressable>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{records.length}</Text>
        </View>
      </View>

      <View style={styles.headerContent}>
        {records.length > 0 ? (
          <View style={styles.tagRow}>
            {records.map((r) => (
              <Pressable
                key={r.personId}
                style={styles.tag}
                onPress={() => openPersonDocuments(r.personId)}
              >
                <Text style={styles.tagText}>{r.personName}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyHint}>No people selected</Text>
        )}
      </View>

      {!readOnly ? (
        <View style={styles.actions}>
          <Pressable style={styles.selectBtn} onPress={openSelect}>
            <Text style={styles.selectBtnText}>Select</Text>
          </Pressable>
        </View>
      ) : null}

      {expanded && records.length > 0 ? (
        <View style={styles.body}>
          <Text style={styles.bodyHint}>Tap a name tag to view their training documents.</Text>
        </View>
      ) : null}

      <PersonSelectionDrawer
        visible={drawerOpen}
        title={label}
        selectedPersonIds={selectedPersonIds}
        suggestedPersonIds={suggestedPersonIds}
        viewPersonId={viewPersonId}
        onClose={closeDrawer}
        onApply={onApplyPeople}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingTop: 10,
    gap: 8,
  },
  headerToggle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerContent: { paddingHorizontal: 10, paddingTop: 6, paddingBottom: 4 },
  chevron: { fontSize: 12, color: '#888', width: 12 },
  cardTitle: { fontSize: 13, fontWeight: '600', color: '#333', flex: 1 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  tag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tagText: { fontSize: 11, color: '#1565c0', fontWeight: '600' },
  emptyHint: { fontSize: 11, color: '#aaa' },
  countBadge: {
    backgroundColor: '#f0f0f0',
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  countText: { fontSize: 11, fontWeight: '700', color: '#555' },
  actions: {
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  selectBtn: {
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  selectBtnText: { color: '#0066cc', fontSize: 13, fontWeight: '600' },
  body: { paddingHorizontal: 10, paddingBottom: 10 },
  bodyHint: { fontSize: 11, color: '#999' },
});
