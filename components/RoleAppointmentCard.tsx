import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { getCertifiedPerson } from '../constants/seedData';
import PersonSelectionDrawer from './PersonSelectionDrawer';

interface RoleAppointmentCardProps {
  roleLabel: string;
  personId: string;
  personName: string;
  namedOnPermit: boolean;
  suggestedPersonIds: string[];
  readOnly: boolean;
  onApplyPerson: (personId: string, personName: string) => void;
  onNamedOnPermitChange: (value: boolean) => void;
}

export default function RoleAppointmentCard({
  roleLabel,
  personId,
  personName,
  namedOnPermit,
  suggestedPersonIds,
  readOnly,
  onApplyPerson,
  onNamedOnPermitChange,
}: RoleAppointmentCardProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [viewPersonId, setViewPersonId] = useState<string | null>(null);

  const openSelect = () => {
    setViewPersonId(null);
    setDrawerOpen(true);
  };

  const openPersonDocuments = (id: string) => {
    setViewPersonId(id);
    setDrawerOpen(true);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{roleLabel}</Text>
      {personName ? (
        <Pressable style={styles.tag} onPress={() => openPersonDocuments(personId)}>
          <Text style={styles.tagText}>{personName}</Text>
        </Pressable>
      ) : (
        <Text style={styles.emptyHint}>No person assigned</Text>
      )}
      {!readOnly ? (
        <Pressable style={styles.selectBtn} onPress={openSelect}>
          <Text style={styles.selectBtnText}>Select</Text>
        </Pressable>
      ) : null}
      <View style={styles.switchRow}>
        <Text style={styles.certLabel}>Named on permit</Text>
        <Switch
          value={namedOnPermit}
          onValueChange={onNamedOnPermitChange}
          disabled={readOnly || !personId}
        />
      </View>

      <PersonSelectionDrawer
        visible={drawerOpen}
        title={`Select — ${roleLabel}`}
        selectedPersonIds={personId ? [personId] : []}
        suggestedPersonIds={suggestedPersonIds}
        viewPersonId={viewPersonId}
        selectionMode="single"
        onClose={() => {
          setDrawerOpen(false);
          setViewPersonId(null);
        }}
        onApply={(ids) => {
          const id = ids[0];
          if (!id) {
            onApplyPerson('', '');
            return;
          }
          const person = getCertifiedPerson(id);
          onApplyPerson(id, person?.name ?? id);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 10,
    gap: 6,
    marginBottom: 6,
  },
  cardTitle: { fontSize: 13, fontWeight: '600', color: '#333' },
  emptyHint: { fontSize: 12, color: '#999' },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  tagText: { fontSize: 13, color: '#1565c0', fontWeight: '600' },
  selectBtn: {
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  selectBtnText: { color: '#0066cc', fontSize: 13, fontWeight: '600' },
  certLabel: { fontSize: 12, color: '#666' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
