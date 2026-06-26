import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { GasReading } from '../types';

interface GasReadingRowProps {
  reading?: GasReading;
  onSave?: (reading: Omit<GasReading, 'id'>) => void;
  readOnly?: boolean;
}

export default function GasReadingRow({ reading, onSave, readOnly = false }: GasReadingRowProps) {
  const [o2, setO2] = useState(reading?.o2Percent?.toString() ?? '');
  const [lel, setLel] = useState(reading?.lelPercent?.toString() ?? '');
  const [h2s, setH2s] = useState(reading?.h2sPpm?.toString() ?? '');
  const [co, setCo] = useState(reading?.coPpm?.toString() ?? '');
  const [recordedBy, setRecordedBy] = useState(reading?.recordedBy ?? '');
  const [notes, setNotes] = useState(reading?.notes ?? '');

  if (readOnly && reading) {
    return (
      <View style={styles.card}>
        <Text style={styles.timestamp}>{new Date(reading.timestamp).toLocaleString()}</Text>
        <Text style={styles.values}>
          O₂: {reading.o2Percent ?? '—'}% | LEL: {reading.lelPercent ?? '—'}% | H₂S:{' '}
          {reading.h2sPpm ?? '—'} ppm | CO: {reading.coPpm ?? '—'} ppm
        </Text>
        <Text style={styles.meta}>By: {reading.recordedBy}</Text>
        {reading.notes ? <Text style={styles.meta}>{reading.notes}</Text> : null}
      </View>
    );
  }

  const handleSave = () => {
    if (!recordedBy.trim() || !onSave) return;
    onSave({
      timestamp: new Date().toISOString(),
      o2Percent: o2 ? parseFloat(o2) : null,
      lelPercent: lel ? parseFloat(lel) : null,
      h2sPpm: h2s ? parseFloat(h2s) : null,
      coPpm: co ? parseFloat(co) : null,
      recordedBy: recordedBy.trim(),
      notes: notes.trim(),
    });
    setO2('');
    setLel('');
    setH2s('');
    setCo('');
    setNotes('');
  };

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Gas reading</Text>
      <View style={styles.row}>
        <Field label="O₂ %" value={o2} onChange={setO2} />
        <Field label="LEL %" value={lel} onChange={setLel} />
      </View>
      <View style={styles.row}>
        <Field label="H₂S ppm" value={h2s} onChange={setH2s} />
        <Field label="CO ppm" value={co} onChange={setCo} />
      </View>
      <Field label="Recorded by" value={recordedBy} onChange={setRecordedBy} full />
      <TextInput
        style={styles.notes}
        placeholder="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
        multiline
      />
      <Pressable
        style={[styles.saveBtn, !recordedBy.trim() && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={!recordedBy.trim()}
      >
        <Text style={styles.saveBtnText}>Save reading</Text>
      </Pressable>
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  full,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  full?: boolean;
}) {
  return (
    <View style={[styles.field, full && styles.fieldFull]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.fieldInput}
        value={value}
        onChangeText={onChange}
        keyboardType="decimal-pad"
        placeholder="—"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    gap: 8,
    backgroundColor: '#fafafa',
  },
  heading: { fontSize: 15, fontWeight: '600', color: '#111' },
  timestamp: { fontSize: 13, fontWeight: '600', color: '#333' },
  values: { fontSize: 14, color: '#333' },
  meta: { fontSize: 13, color: '#666' },
  row: { flexDirection: 'row', gap: 8 },
  field: { flex: 1 },
  fieldFull: { flex: undefined, width: '100%' },
  fieldLabel: { fontSize: 12, color: '#666', marginBottom: 4 },
  fieldInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  notes: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 8,
    minHeight: 50,
    textAlignVertical: 'top',
    backgroundColor: '#fff',
  },
  saveBtn: {
    backgroundColor: '#0066cc',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
