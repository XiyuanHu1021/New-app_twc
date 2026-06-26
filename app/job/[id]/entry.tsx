import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import GasReadingRow from '../../../components/GasReadingRow';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { EntryEventType } from '../../../types';
import { advanceToNextStep, getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'entry';

const EVENT_TYPES: { type: EntryEventType; label: string; color: string }[] = [
  { type: 'entry', label: 'Entry', color: '#2e7d32' },
  { type: 'exit', label: 'Exit', color: '#1565c0' },
  { type: 're-entry', label: 'Re-entry', color: '#6a1b9a' },
  { type: 'emergency', label: 'Emergency', color: '#c62828' },
];

export default function EntryScreen() {
  const { id, job, readOnly } = useWizardGuard('entry');
  const addEntryEvent = useJobStore((s) => s.addEntryEvent);
  const addGasReading = useJobStore((s) => s.addGasReading);
  const updateJob = useJobStore((s) => s.updateJob);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  const [personName, setPersonName] = useState('');
  const [supervisorName, setSupervisorName] = useState('');
  const [error, setError] = useState('');

  if (!job) return null;

  const isSuspended = job.status === 'suspended';
  const hasEntry = job.entryLog.events.some((e) => e.type === 'entry');

  const logEvent = (type: EntryEventType) => {
    if (!personName.trim() || !supervisorName.trim()) {
      setError('Enter person name and supervisor name.');
      return;
    }
    setError('');
    addEntryEvent(id, {
      type,
      timestamp: new Date().toISOString(),
      personName: personName.trim(),
      supervisorName: supervisorName.trim(),
      notes: '',
    });
    if (type === 'emergency' || type === 'suspension') {
      updateJob(id, { status: 'suspended', permitStatus: 'suspended' });
    }
    if (type === 're-entry' && isSuspended) {
      updateJob(id, { status: 'active', permitStatus: 'active' });
    }
  };

  const handleComplete = () => {
    if (readOnly) {
      advanceToNextStep(id, STEP_ID, setCurrentStep);
      return;
    }
    if (!hasEntry) {
      setError('At least one entry event is required.');
      return;
    }
    updateJob(id, { status: 'completed', permitStatus: 'completed' });
    setCurrentStep(id, 'hold-completion');
    router.push(jobStepPath(id, 'hold-completion'));
  };

  const handleSuspend = () => {
    updateJob(id, { status: 'suspended', permitStatus: 'suspended' });
    addEntryEvent(id, {
      type: 'suspension',
      timestamp: new Date().toISOString(),
      personName: personName.trim() || 'N/A',
      supervisorName: supervisorName.trim() || 'N/A',
      notes: 'Permit suspended',
    });
  };

  const handleBack = () => {
    const prev = getPrevStepId('entry');
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Entry, Monitor & Supervise"
      stepNumber={getStepNumber('entry')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleComplete}
    >
      {isSuspended && (
        <View style={styles.suspended}>
          <Text style={styles.suspendedText}>Permit SUSPENDED</Text>
        </View>
      )}

      <Text style={styles.label}>Person name</Text>
      <TextInput style={styles.input} value={personName} onChangeText={setPersonName} editable={!readOnly} />
      <Text style={styles.label}>Supervisor name</Text>
      <TextInput style={styles.input} value={supervisorName} onChangeText={setSupervisorName} editable={!readOnly} />

      {!readOnly && (
      <View style={styles.eventButtons}>
        {EVENT_TYPES.map((e) => (
          <Pressable
            key={e.type}
            style={[styles.eventBtn, { backgroundColor: e.color }]}
            onPress={() => logEvent(e.type)}
          >
            <Text style={styles.eventBtnText}>{e.label}</Text>
          </Pressable>
        ))}
      </View>
      )}

      {!readOnly && (
      <Pressable style={styles.suspendBtn} onPress={handleSuspend}>
        <Text style={styles.suspendBtnText}>Suspend Permit</Text>
      </Pressable>
      )}

      <Text style={styles.sectionTitle}>Event timeline</Text>
      {job.entryLog.events.length === 0 ? (
        <Text style={styles.empty}>No events recorded yet.</Text>
      ) : (
        job.entryLog.events.map((e) => (
          <View key={e.id} style={styles.eventRow}>
            <Text style={styles.eventType}>{e.type.toUpperCase()}</Text>
            <Text style={styles.eventMeta}>
              {e.personName} — {new Date(e.timestamp).toLocaleString()}
            </Text>
          </View>
        ))
      )}

      <Text style={styles.sectionTitle}>Gas readings</Text>
      {!readOnly && !isSuspended && <GasReadingRow onSave={(r) => addGasReading(id, r)} />}
      {job.entryLog.gasReadings.map((r) => (
        <GasReadingRow key={r.id} reading={r} readOnly />
      ))}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  suspended: { backgroundColor: '#ffe0b2', padding: 12, borderRadius: 8 },
  suspendedText: { color: '#e65100', fontWeight: '700', textAlign: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    fontSize: 15,
    marginBottom: 8,
  },
  eventButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  eventBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 6 },
  eventBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  suspendBtn: {
    borderWidth: 1,
    borderColor: '#e65100',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  suspendBtnText: { color: '#e65100', fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111', marginTop: 12 },
  empty: { color: '#888', fontSize: 14 },
  eventRow: {
    borderLeftWidth: 3,
    borderLeftColor: '#0066cc',
    paddingLeft: 10,
    paddingVertical: 6,
  },
  eventType: { fontSize: 12, fontWeight: '700', color: '#0066cc' },
  eventMeta: { fontSize: 13, color: '#555' },
  error: { color: '#c00', fontSize: 14 },
});
