import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useCurrentUserName } from '../hooks/useCurrentUser';
import type { GasReading } from '../types';
import SetupSignatureSection from './SetupSignatureSection';

interface GasReadingRowProps {
  reading?: GasReading;
  onSave?: (reading: Omit<GasReading, 'id'>) => void;
  readOnly?: boolean;
}

export default function GasReadingRow({ reading, onSave, readOnly = false }: GasReadingRowProps) {
  const loggedInName = useCurrentUserName();
  const [o2, setO2] = useState(reading?.o2Percent?.toString() ?? '');
  const [lel, setLel] = useState(reading?.lelPercent?.toString() ?? '');
  const [h2s, setH2s] = useState(reading?.h2sPpm?.toString() ?? '');
  const [co, setCo] = useState(reading?.coPpm?.toString() ?? '');
  const [recordedBy, setRecordedBy] = useState(reading?.recordedBy ?? '');
  const [notes, setNotes] = useState(reading?.notes ?? '');
  const [signatureAdded, setSignatureAdded] = useState(false);

  useEffect(() => {
    if (!readOnly && loggedInName && !recordedBy.trim()) {
      setRecordedBy(loggedInName);
    }
  }, [loggedInName, recordedBy, readOnly]);

  if (readOnly && reading) {
    return (
      <View style={styles.card}>
        <Text style={styles.timestamp}>{new Date(reading.timestamp).toLocaleString()}</Text>
        <Text style={styles.values}>
          O₂: {reading.o2Percent ?? '—'}% | LEL: {reading.lelPercent ?? '—'}% | H₂S:{' '}
          {reading.h2sPpm ?? '—'} ppm | CO: {reading.coPpm ?? '—'} ppm
        </Text>
        <Text style={styles.meta}>By: {reading.recordedBy}</Text>
        {reading.signedAt ? (
          <Text style={styles.signedMeta}>
            Signed · {new Date(reading.signedAt).toLocaleString()}
          </Text>
        ) : null}
        {reading.notes ? <Text style={styles.meta}>{reading.notes}</Text> : null}
      </View>
    );
  }

  const handleSubmit = () => {
    const by = (recordedBy.trim() || loggedInName).trim();
    if (!by || !signatureAdded || !onSave) return;

    onSave({
      timestamp: new Date().toISOString(),
      o2Percent: o2 ? parseFloat(o2) : null,
      lelPercent: lel ? parseFloat(lel) : null,
      h2sPpm: h2s ? parseFloat(h2s) : null,
      coPpm: co ? parseFloat(co) : null,
      recordedBy: by,
      notes: notes.trim(),
      signedAt: new Date().toISOString(),
    });

    setO2('');
    setLel('');
    setH2s('');
    setCo('');
    setNotes('');
    setSignatureAdded(false);
    setRecordedBy(loggedInName);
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
      <Text style={styles.fieldLabel}>Recorded by</Text>
      <Text style={styles.recordedByValue}>{recordedBy.trim() || loggedInName}</Text>
      <TextInput
        style={styles.notes}
        placeholder="Notes (optional)"
        placeholderTextColor="#bbb"
        value={notes}
        onChangeText={setNotes}
        multiline
      />
      <SetupSignatureSection
        title="Gas reading sign-off"
        signerName={recordedBy}
        signedAt={null}
        signatureAdded={signatureAdded}
        onSignerNameChange={setRecordedBy}
        onSignatureAdded={() => setSignatureAdded(true)}
        onSubmit={handleSubmit}
        canSubmit={Boolean((recordedBy.trim() || loggedInName) && signatureAdded)}
      />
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
        placeholderTextColor="#bbb"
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
  signedMeta: { fontSize: 12, color: '#2e7d32', fontWeight: '600' },
  row: { flexDirection: 'row', gap: 8 },
  field: { flex: 1 },
  fieldFull: { flex: undefined, width: '100%' },
  fieldLabel: { fontSize: 12, color: '#666', marginBottom: 4 },
  recordedByValue: {
    borderWidth: 1,
    borderColor: '#e8e8e8',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontSize: 13,
    color: '#333',
    backgroundColor: '#f9f9f9',
  },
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
});
