import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  CERTIFIED_PEOPLE,
  formatCertDate,
  getCertifiedPerson,
} from '../constants/seedData';
import CertificatePdfModal from './CertificatePdfModal';
import BottomDrawer from './BottomDrawer';

interface PersonSelectionDrawerProps {
  visible: boolean;
  title: string;
  selectedPersonIds: string[];
  suggestedPersonIds: string[];
  viewPersonId?: string | null;
  selectionMode?: 'multiple' | 'single';
  onClose: () => void;
  onApply: (personIds: string[]) => void;
}

function personName(personId: string): string {
  return getCertifiedPerson(personId)?.name ?? personId;
}

function PersonCertificationsDetail({
  personId,
  selected,
  onBack,
  onToggleSelect,
  viewOnly,
  singleMode,
}: {
  personId: string;
  selected: boolean;
  onBack: () => void;
  onToggleSelect: () => void;
  viewOnly?: boolean;
  singleMode?: boolean;
}) {
  const person = getCertifiedPerson(personId);
  const [pdfCertTitle, setPdfCertTitle] = useState<string | null>(null);

  if (!person) {
    return <Text style={styles.empty}>Person not found.</Text>;
  }

  return (
    <View style={styles.detailBody}>
      <Text style={styles.detailHeading}>Training & certifications</Text>
      {person.certifications.length === 0 ? (
        <Text style={styles.empty}>No certification records on file.</Text>
      ) : (
        person.certifications.map((cert) => (
          <View key={cert.id} style={styles.certCard}>
            <View style={styles.certCardHeader}>
              <Text style={styles.certName}>{cert.name}</Text>
              <Pressable
                style={styles.viewPdfBtn}
                onPress={() => setPdfCertTitle(`${person.name} — ${cert.name}`)}
              >
                <Text style={styles.viewPdfBtnText}>View</Text>
              </Pressable>
            </View>
            <Text style={styles.certDate}>Issued: {formatCertDate(cert.issueDate)}</Text>
            <Text style={styles.certDate}>Expires: {formatCertDate(cert.expiryDate)}</Text>
          </View>
        ))
      )}
      {!viewOnly ? (
        <Pressable style={styles.confirmBtn} onPress={onToggleSelect}>
          <Text style={styles.confirmBtnText}>
            {singleMode
              ? selected
                ? 'Remove selection'
                : 'Select for role'
              : selected
                ? 'Remove from selection'
                : 'Add to selection'}
          </Text>
        </Pressable>
      ) : null}
      <Pressable style={styles.backLink} onPress={onBack}>
        <Text style={styles.backLinkText}>{viewOnly ? 'Close' : '← Back to list'}</Text>
      </Pressable>

      <CertificatePdfModal
        visible={pdfCertTitle !== null}
        title={pdfCertTitle ?? 'Certificate'}
        onClose={() => setPdfCertTitle(null)}
      />
    </View>
  );
}

export default function PersonSelectionDrawer({
  visible,
  title,
  selectedPersonIds,
  suggestedPersonIds,
  viewPersonId,
  onClose,
  onApply,
  selectionMode = 'multiple',
}: PersonSelectionDrawerProps) {
  const singleMode = selectionMode === 'single';
  const [draftIds, setDraftIds] = useState<string[]>(selectedPersonIds);
  const [detailPersonId, setDetailPersonId] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setDraftIds(selectedPersonIds);
      setDetailPersonId(viewPersonId ?? null);
    }
  }, [visible, selectedPersonIds, viewPersonId]);

  const togglePerson = (personId: string) => {
    setDraftIds((prev) => {
      if (singleMode) {
        return prev.includes(personId) ? [] : [personId];
      }
      return prev.includes(personId) ? prev.filter((id) => id !== personId) : [...prev, personId];
    });
  };

  const addSuggested = (personId: string) => {
    setDraftIds((prev) => (prev.includes(personId) ? prev : [...prev, personId]));
  };

  const unselectedSuggested = suggestedPersonIds.filter((id) => !draftIds.includes(id));
  const activeDetailId = detailPersonId;
  const detailPerson = activeDetailId ? getCertifiedPerson(activeDetailId) : null;
  const viewOnly = Boolean(viewPersonId && activeDetailId === viewPersonId);

  const handleClose = () => {
    if (activeDetailId && !viewOnly) {
      setDetailPersonId(null);
      return;
    }
    onClose();
  };

  return (
    <BottomDrawer
      visible={visible}
      title={detailPerson ? detailPerson.name : title}
      onClose={handleClose}
    >
      {activeDetailId ? (
        <PersonCertificationsDetail
          personId={activeDetailId}
          selected={draftIds.includes(activeDetailId)}
          viewOnly={viewOnly}
          singleMode={singleMode}
          onBack={handleClose}
          onToggleSelect={() => togglePerson(activeDetailId)}
        />
      ) : (
        <>
          <ScrollView style={styles.listScroll} nestedScrollEnabled>
            {unselectedSuggested.length > 0 ? (
              <View style={styles.suggestedSection}>
                <Text style={styles.sectionLabel}>Previously selected</Text>
                <View style={styles.suggestedChips}>
                  {unselectedSuggested.map((personId) => (
                    <Pressable
                      key={personId}
                      style={styles.suggestedChip}
                      onPress={() => addSuggested(personId)}
                    >
                      <Text style={styles.suggestedChipText}>+ {personName(personId)}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            <Text style={styles.sectionLabel}>Certified individuals</Text>
            {CERTIFIED_PEOPLE.map((person) => {
              const selected = draftIds.includes(person.id);
              const isSuggested = suggestedPersonIds.includes(person.id);
              return (
                <View key={person.id} style={styles.personRow}>
                  <Pressable
                    style={[styles.checkbox, selected && styles.checkboxSelected]}
                    onPress={() => togglePerson(person.id)}
                  >
                    {selected ? <Text style={styles.checkmark}>✓</Text> : null}
                  </Pressable>
                  <View style={styles.personInfo}>
                    <Text style={styles.personName}>{person.name}</Text>
                    <Text style={styles.personMeta}>
                      {person.certifications.length} certification
                      {person.certifications.length === 1 ? '' : 's'}
                      {isSuggested ? ' · Previously selected' : ''}
                    </Text>
                  </View>
                  <Pressable onPress={() => setDetailPersonId(person.id)}>
                    <Text style={styles.detailLink}>View documents</Text>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.footer}>
            <Text style={styles.selectionCount}>
              {singleMode
                ? draftIds.length === 1
                  ? '1 selected'
                  : '0 selected'
                : `${draftIds.length} selected`}
            </Text>
            <Pressable
              style={styles.applyBtn}
              onPress={() => {
                onApply(draftIds);
                onClose();
              }}
            >
              <Text style={styles.applyBtnText}>Apply selection</Text>
            </Pressable>
          </View>
        </>
      )}
    </BottomDrawer>
  );
}

const styles = StyleSheet.create({
  listScroll: { maxHeight: 380 },
  suggestedSection: { marginBottom: 12, gap: 6 },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: '#666', marginBottom: 6 },
  suggestedChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  suggestedChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#90caf9',
    borderStyle: 'dashed',
    backgroundColor: '#f5faff',
  },
  suggestedChipText: { fontSize: 12, color: '#1565c0', fontWeight: '600' },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: { backgroundColor: '#0066cc', borderColor: '#0066cc' },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: '700' },
  personInfo: { flex: 1 },
  personName: { fontSize: 14, fontWeight: '600', color: '#333' },
  personMeta: { fontSize: 11, color: '#999', marginTop: 2 },
  detailLink: { fontSize: 12, color: '#0066cc', fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 10,
  },
  selectionCount: { fontSize: 13, color: '#666' },
  applyBtn: {
    backgroundColor: '#0066cc',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    minHeight: 40,
    justifyContent: 'center',
  },
  applyBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  detailBody: { gap: 10, paddingBottom: 8 },
  detailHeading: { fontSize: 13, fontWeight: '700', color: '#555' },
  certCard: {
    borderWidth: 1,
    borderColor: '#e8e8e8',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fafafa',
    gap: 3,
  },
  certCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  certName: { fontSize: 14, fontWeight: '600', color: '#222', flex: 1 },
  viewPdfBtn: {
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  viewPdfBtnText: { fontSize: 12, fontWeight: '700', color: '#0066cc' },
  certDate: { fontSize: 12, color: '#666' },
  confirmBtn: {
    backgroundColor: '#0066cc',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  confirmBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  backLink: { alignItems: 'center', paddingVertical: 8 },
  backLinkText: { fontSize: 13, color: '#0066cc' },
  empty: { fontSize: 13, color: '#888', paddingVertical: 8 },
});
