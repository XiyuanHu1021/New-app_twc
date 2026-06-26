import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import SetupSignatureSection from '../../../components/SetupSignatureSection';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { useCurrentUserName } from '../../../hooks/useCurrentUser';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import type { EntryEventType } from '../../../types';
import { buildPendingRescueConfirmation } from '../../../utils/rescueConfirmation';
import { attemptWizardNext, getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'entry';

const EVENT_TYPES: {
  type: EntryEventType;
  label: string;
  color: string;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  description: string;
  solid?: boolean;
}[] = [
  {
    type: 'entry',
    label: 'Entry',
    color: '#2e7d32',
    backgroundColor: '#e8f5e9',
    borderColor: '#a5d6a7',
    textColor: '#2e7d32',
    description: 'Record a person entering the confined space',
  },
  {
    type: 'exit',
    label: 'Exit',
    color: '#1565c0',
    backgroundColor: '#e3f2fd',
    borderColor: '#90caf9',
    textColor: '#1565c0',
    description: 'Record a person leaving the confined space',
  },
  {
    type: 're-entry',
    label: 'Re-entry',
    color: '#6a1b9a',
    backgroundColor: '#f3e5f5',
    borderColor: '#ce93d8',
    textColor: '#6a1b9a',
    description: 'Record return after exit or suspension',
  },
  {
    type: 'emergency',
    label: 'Emergency',
    color: '#c62828',
    backgroundColor: '#c62828',
    borderColor: '#b71c1c',
    textColor: '#fff',
    description: 'Record an emergency and suspend the permit',
    solid: true,
  },
];

function eventAccent(type: EntryEventType): string {
  return EVENT_TYPES.find((e) => e.type === type)?.color ?? '#0066cc';
}

export default function EntryScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const addEntryEvent = useJobStore((s) => s.addEntryEvent);
  const setPendingRescueConfirmation = useJobStore((s) => s.setPendingRescueConfirmation);
  const updateJob = useJobStore((s) => s.updateJob);
  const recordStepProgress = useJobStore((s) => s.recordStepProgress);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
  const { error: nextError, setError: setNextError } = useWizardNext(STEP_ID);
  const loggedInName = useCurrentUserName();

  const [selectedType, setSelectedType] = useState<EntryEventType | null>(null);
  const [personName, setPersonName] = useState('');
  const [signatureAdded, setSignatureAdded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loggedInName && !personName.trim()) {
      setPersonName(loggedInName);
    }
  }, [loggedInName, personName]);

  if (!job) return null;

  const isSuspended = job.status === 'suspended';
  const hasEntry = job.entryLog.events.some((e) => e.type === 'entry');
  const selectedEvent = EVENT_TYPES.find((e) => e.type === selectedType);
  const supervisorName =
    job.competence.roleAppointments.find((r) => r.role === 'confined-space-supervisor')
      ?.personName ?? '';

  const resetForm = () => {
    setSelectedType(null);
    setSignatureAdded(false);
    setPersonName(loggedInName);
    setError('');
  };

  const handleSubmitEvent = () => {
    if (!selectedType) {
      setError('Select an action first.');
      return;
    }
    const name = (personName.trim() || loggedInName).trim();
    if (!name || !signatureAdded) {
      setError('Add your signature before submitting.');
      return;
    }

    setError('');
    const now = new Date().toISOString();

    if (selectedType === 'entry' || selectedType === 're-entry') {
      setPendingRescueConfirmation(
        id,
        buildPendingRescueConfirmation(job, {
          eventType: selectedType,
          personName: name,
          supervisorName: supervisorName.trim() || name,
          personSignedAt: now,
        }),
      );
      setCurrentStep(id, 'rescue-confirmation');
      router.push(jobStepPath(id, 'rescue-confirmation'));
      resetForm();
      return;
    }

    addEntryEvent(id, {
      type: selectedType,
      timestamp: now,
      personName: name,
      supervisorName: supervisorName.trim() || name,
      notes: '',
    });

    if (selectedType === 'emergency') {
      updateJob(id, { status: 'suspended', permitStatus: 'suspended' });
    }

    resetForm();
  };

  const handleComplete = () => {
    setNextError('');
    setError('');
    if (readOnly) {
      attemptWizardNext(job, id, STEP_ID, true, recordStepProgress, setCurrentStep);
      return;
    }
    if (hasEntry) {
      updateJob(id, {
        status: 'completed',
        permitStatus: 'completed',
        completedAt: new Date().toISOString(),
      });
    }
    const updatedJob = hasEntry
      ? { ...job, status: 'completed' as const, permitStatus: 'completed' as const }
      : job;
    const result = attemptWizardNext(
      updatedJob,
      id,
      STEP_ID,
      false,
      recordStepProgress,
      setCurrentStep,
    );
    if (!result.ok && result.error) setNextError(result.error);
  };

  const handleBack = () => {
    const prev = getPrevStepId(STEP_ID);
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
      <Text style={styles.hint}>
        L101 paras 90–91: monitor the atmosphere continuously where required. Para 136: respect
        agreed working time limits. Reg 5 emergency arrangements must remain in place.
      </Text>

      {isSuspended && (
        <View style={styles.suspended}>
          <Text style={styles.suspendedText}>Permit SUSPENDED</Text>
        </View>
      )}

      {!readOnly ? (
        <View style={styles.actionSection}>
          <Text style={styles.actionHeading}>Select action</Text>
          <View style={styles.actionList}>
            {EVENT_TYPES.map((event) => {
              const isSelected = selectedType === event.type;
              return (
                <Pressable
                  key={event.type}
                  style={[
                    styles.actionBtn,
                    {
                      backgroundColor: event.backgroundColor,
                      borderColor: isSelected ? event.color : event.borderColor,
                      borderWidth: isSelected ? 3 : 1.5,
                    },
                    event.solid ? styles.actionBtnSolid : styles.actionBtnLight,
                    isSelected && event.solid && styles.actionBtnSelected,
                  ]}
                  onPress={() => {
                    setSelectedType(event.type);
                    setSignatureAdded(false);
                    setError('');
                  }}
                >
                  <Text style={[styles.actionBtnText, { color: event.textColor }]}>
                    {event.label}
                  </Text>
                  {isSelected ? (
                    <Text style={[styles.actionBtnCheck, { color: event.textColor }]}>✓</Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {!readOnly && selectedEvent ? (
        <View
          style={[
            styles.signOffCard,
            { borderColor: selectedEvent.color },
          ]}
        >
          <Text style={styles.signOffTitle}>Record {selectedEvent.label.toLowerCase()}</Text>
          <Text style={styles.signOffHint}>{selectedEvent.description}</Text>

          <SetupSignatureSection
            title="Sign to confirm"
            signerName={personName}
            signedAt={null}
            signatureAdded={signatureAdded}
            onSignerNameChange={setPersonName}
            onSignatureAdded={() => setSignatureAdded(true)}
            onSubmit={handleSubmitEvent}
            canSubmit={Boolean((personName.trim() || loggedInName) && signatureAdded)}
          />

          <Pressable style={styles.changeActionBtn} onPress={resetForm}>
            <Text style={styles.changeActionText}>Change action</Text>
          </Pressable>
        </View>
      ) : !readOnly ? (
        <Text style={styles.pickHint}>Choose an action above to enter your name and sign.</Text>
      ) : null}

      <Text style={styles.sectionTitle}>Event timeline</Text>
      {job.entryLog.events.length === 0 ? (
        <Text style={styles.empty}>No events recorded yet.</Text>
      ) : (
        job.entryLog.events.map((e) => (
          <View
            key={e.id}
            style={[styles.eventRow, { borderLeftColor: eventAccent(e.type) }]}
          >
            <Text style={[styles.eventType, { color: eventAccent(e.type) }]}>
              {e.type.replace('-', ' ').toUpperCase()}
            </Text>
            <Text style={styles.eventMeta}>
              {e.personName} — {new Date(e.timestamp).toLocaleString()}
            </Text>
          </View>
        ))
      )}

      {error || nextError ? (
        <Text style={styles.error}>{error || nextError}</Text>
      ) : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14, color: '#666', lineHeight: 20 },
  suspended: { backgroundColor: '#ffe0b2', padding: 12, borderRadius: 8 },
  suspendedText: { color: '#e65100', fontWeight: '700', textAlign: 'center' },
  actionSection: { gap: 10 },
  actionHeading: { fontSize: 16, fontWeight: '700', color: '#111' },
  actionList: { gap: 10 },
  actionBtn: {
    minHeight: 56,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnLight: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  actionBtnSolid: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
    elevation: 2,
  },
  actionBtnSelected: {
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  actionBtnText: { fontWeight: '700', fontSize: 18, letterSpacing: 0.3 },
  actionBtnCheck: { fontSize: 16, fontWeight: '700' },
  pickHint: { fontSize: 13, color: '#888', fontStyle: 'italic', marginTop: 4 },
  signOffCard: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    gap: 4,
    marginTop: 4,
  },
  signOffTitle: { fontSize: 15, fontWeight: '700', color: '#333' },
  signOffHint: { fontSize: 13, color: '#666', marginBottom: 4 },
  changeActionBtn: { alignSelf: 'flex-start', marginTop: 4, paddingVertical: 4 },
  changeActionText: { fontSize: 13, color: '#0066cc', fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111', marginTop: 16 },
  empty: { color: '#888', fontSize: 14 },
  eventRow: {
    borderLeftWidth: 4,
    paddingLeft: 12,
    paddingVertical: 8,
    marginTop: 4,
  },
  eventType: { fontSize: 12, fontWeight: '700' },
  eventMeta: { fontSize: 13, color: '#555', marginTop: 2 },
  error: { color: '#c00', fontSize: 14, marginTop: 8 },
});
