import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import SetupSignatureSection from '../../../components/SetupSignatureSection';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { useCurrentUserName } from '../../../hooks/useCurrentUser';
import { useElapsedTimer } from '../../../hooks/useElapsedTimer';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { EntryEventType } from '../../../types';
import {
  getActiveEntrySession,
  getEntryStepMode,
  isEntryPermitClosed,
} from '../../../utils/entrySession';
import {
  attemptWizardNext,
  formatDate,
  getPrevStepId,
  getStepIndex,
  getStepNumber,
  jobStepPath,
} from '../../../utils/wizard';

const STEP_ID = 'entry';

const ACTION_CONFIG: Record<
  'entry' | 're-entry' | 'exit' | 'emergency',
  {
    label: string;
    backgroundColor: string;
    borderColor: string;
    textColor: string;
    solid?: boolean;
    description: string;
  }
> = {
  entry: {
    label: 'Entry',
    backgroundColor: '#e8f5e9',
    borderColor: '#a5d6a7',
    textColor: '#2e7d32',
    description: 'Record a person entering the confined space',
  },
  're-entry': {
    label: 'Re-entry',
    backgroundColor: '#f3e5f5',
    borderColor: '#ce93d8',
    textColor: '#6a1b9a',
    description: 'Record return after exit or suspension',
  },
  exit: {
    label: 'Exit',
    backgroundColor: '#e3f2fd',
    borderColor: '#90caf9',
    textColor: '#1565c0',
    description: 'Record a person leaving the confined space',
  },
  emergency: {
    label: 'Emergency',
    backgroundColor: '#c62828',
    borderColor: '#b71c1c',
    textColor: '#fff',
    solid: true,
    description: 'Record an emergency and suspend the permit',
  },
};

function eventAccent(type: EntryEventType): string {
  if (type === 'entry' || type === 're-entry') return '#2e7d32';
  if (type === 'exit') return '#1565c0';
  if (type === 'emergency') return '#c62828';
  return '#0066cc';
}

export default function EntryScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const addEntryEvent = useJobStore((s) => s.addEntryEvent);
  const updateJob = useJobStore((s) => s.updateJob);
  const recordStepProgress = useJobStore((s) => s.recordStepProgress);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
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

  const stepMode = job ? getEntryStepMode(job) : 'first-visit';
  const activeSession = job ? getActiveEntrySession(job) : null;
  const elapsed = useElapsedTimer(activeSession?.enteredAt ?? null);

  const primaryAction = useMemo((): 'entry' | 're-entry' | null => {
    if (stepMode === 'first-visit') return 'entry';
    if (stepMode === 'between-sessions') return 're-entry';
    return null;
  }, [stepMode]);

  if (!job) return null;

  const isSuspended = job.status === 'suspended';
  const hasEntry = job.entryLog.events.some((e) => e.type === 'entry');
  const selectedEvent = selectedType ? ACTION_CONFIG[selectedType as keyof typeof ACTION_CONFIG] : null;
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
    const sup = supervisorName.trim() || name;

    if (selectedType === 'entry' || selectedType === 're-entry') {
      addEntryEvent(id, {
        type: selectedType,
        timestamp: now,
        personName: name,
        supervisorName: sup,
        notes: '',
      });
      updateJob(id, { status: 'active', permitStatus: 'active', currentStep: 'entry' });
      resetForm();
      return;
    }

    addEntryEvent(id, {
      type: selectedType,
      timestamp: now,
      personName: name,
      supervisorName: sup,
      notes: '',
    });

    if (selectedType === 'exit') {
      updateJob(id, {
        status: 'in-practical',
        permitStatus: 'active',
        currentStep: 'entry',
      });
    }

    if (selectedType === 'emergency') {
      updateJob(id, { status: 'suspended', permitStatus: 'suspended' });
    }

    resetForm();
  };

  const handleClosePermit = () => {
    setError('');
    if (!hasEntry) {
      setError('Record at least one entry before closing the permit.');
      return;
    }
    updateJob(id, { permitStatus: 'closed' });
    recordStepProgress(id, STEP_ID, 'complete', getStepIndex('close'));
    setCurrentStep(id, 'close');
    router.push(jobStepPath(id, 'close'));
  };

  const handleBack = () => {
    const prev = getPrevStepId(STEP_ID);
    if (prev) router.push(jobStepPath(id, prev));
  };

  const lockedSession = stepMode === 'active';
  const showTimeline =
    !lockedSession && (stepMode !== 'first-visit' || job.entryLog.events.length > 0);

  return (
    <WizardStepLayout
      title="Entry, Monitor & Supervise"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={lockedSession ? undefined : handleBack}
      onNext={
        lockedSession
          ? undefined
          : stepMode === 'between-sessions' && !isEntryPermitClosed(job)
            ? handleClosePermit
            : readOnly
              ? () =>
                  attemptWizardNext(job, id, STEP_ID, true, recordStepProgress, setCurrentStep)
              : undefined
      }
      nextLabel="Close"
      nextDisabled={!hasEntry || isEntryPermitClosed(job)}
      hideStepStrip={lockedSession}
      hideNav={lockedSession}
      hideChrome={lockedSession}
    >
      {!lockedSession ? (
        <Text style={styles.hint}>
          Monitor the atmosphere continuously where required. Respect agreed working time limits.
          Emergency arrangements must remain in place.
        </Text>
      ) : null}

      {isSuspended && (
        <View style={styles.suspended}>
          <Text style={styles.suspendedText}>Permit SUSPENDED</Text>
        </View>
      )}

      {lockedSession && activeSession ? (
        <View style={[styles.activePanel, styles.activePanelLocked]}>
          <Text style={styles.activeHeading}>Active entry session</Text>
          <Text style={styles.activeName}>{activeSession.personName}</Text>
          <Text style={styles.activeMeta}>Entered {formatDate(activeSession.enteredAt)}</Text>
          <Text style={styles.timerLabel}>Time in danger zone</Text>
          <Text style={styles.timerValue}>{elapsed}</Text>
          {!readOnly ? (
            <View style={styles.actionList}>
              {(['exit', 'emergency'] as const).map((type) => {
                const event = ACTION_CONFIG[type];
                const isSelected = selectedType === type;
                return (
                  <Pressable
                    key={type}
                    style={[
                      styles.actionBtn,
                      {
                        backgroundColor: event.backgroundColor,
                        borderColor: isSelected ? event.textColor : event.borderColor,
                        borderWidth: isSelected ? 3 : 1.5,
                      },
                      event.solid ? styles.actionBtnSolid : styles.actionBtnLight,
                    ]}
                    onPress={() => {
                      setSelectedType(type);
                      setSignatureAdded(false);
                      setError('');
                    }}
                  >
                    <Text style={[styles.actionBtnText, { color: event.textColor }]}>
                      {event.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>
      ) : null}

      {!lockedSession && !readOnly && !isEntryPermitClosed(job) && primaryAction ? (
        <View style={styles.actionSection}>
          <Text style={styles.actionHeading}>Select action</Text>
          <Pressable
            style={[
              styles.actionBtn,
              {
                backgroundColor: ACTION_CONFIG[primaryAction].backgroundColor,
                borderColor:
                  selectedType === primaryAction
                    ? ACTION_CONFIG[primaryAction].textColor
                    : ACTION_CONFIG[primaryAction].borderColor,
                borderWidth: selectedType === primaryAction ? 3 : 1.5,
              },
              styles.actionBtnLight,
            ]}
            onPress={() => {
              setSelectedType(primaryAction);
              setSignatureAdded(false);
              setError('');
            }}
          >
            <Text
              style={[styles.actionBtnText, { color: ACTION_CONFIG[primaryAction].textColor }]}
            >
              {ACTION_CONFIG[primaryAction].label}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {!readOnly && selectedEvent && selectedType ? (
        <View style={[styles.signOffCard, { borderColor: selectedEvent.textColor }]}>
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
      ) : !readOnly && primaryAction && !selectedType ? (
        <Text style={styles.pickHint}>Choose an action above to enter your name and sign.</Text>
      ) : null}

      {isEntryPermitClosed(job) ? (
        <Text style={styles.closedNote}>
          Entry permit closed. Complete handover on the close step.
        </Text>
      ) : null}

      {showTimeline ? (
        <>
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
        </>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14, color: '#666', lineHeight: 20 },
  suspended: { backgroundColor: '#ffe0b2', padding: 12, borderRadius: 8 },
  suspendedText: { color: '#e65100', fontWeight: '700', textAlign: 'center' },
  activePanel: {
    borderWidth: 1,
    borderColor: '#f57c00',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#fff8e1',
    gap: 8,
  },
  activePanelLocked: {
    flex: 1,
    justifyContent: 'center',
    minHeight: 280,
  },
  activeHeading: { fontSize: 14, fontWeight: '700', color: '#e65100' },
  activeName: { fontSize: 18, fontWeight: '700', color: '#111' },
  activeMeta: { fontSize: 13, color: '#666' },
  timerLabel: { fontSize: 13, color: '#888', marginTop: 8 },
  timerValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#e65100',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  actionSection: { gap: 10 },
  actionHeading: { fontSize: 16, fontWeight: '700', color: '#111' },
  actionList: { gap: 10, marginTop: 8 },
  actionBtn: {
    minHeight: 56,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
  actionBtnText: { fontWeight: '700', fontSize: 18, letterSpacing: 0.3 },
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
  closedNote: { fontSize: 13, color: '#666', fontStyle: 'italic' },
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
