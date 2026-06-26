import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import SingleSelectRadioGroup from '../../../components/SingleSelectRadioGroup';
import WizardStepLayout from '../../../components/WizardStepLayout';
import {
  NO_ENTRY_METHOD_OPTIONS,
  PRE_ENTRY_GATE_OPTIONS,
} from '../../../constants/seedData';
import type { PreEntryGateKey } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { NoEntryMethod, ScopeOfWork } from '../../../types';
import { advanceToNextStep, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'scope-entry';

const ENTRY_OPTIONS = [
  { id: 'yes', label: 'Yes — work can be done without entry' },
  { id: 'no', label: 'No — entry is required' },
];

export default function ScopeEntryScreen() {
  const { id, job, readOnly } = useWizardGuard('scope-entry');
  const updateScope = useJobStore((s) => s.updateScope);
  const updateJob = useJobStore((s) => s.updateJob);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  const [entryAnswer, setEntryAnswer] = useState<string | null>(null);
  const [noEntryMethods, setNoEntryMethods] = useState<NoEntryMethod[]>([]);
  const [gates, setGates] = useState<ScopeOfWork['preEntryGates']>({
    entryUnavoidable: false,
    assessmentCompleted: false,
    methodAcceptedByClient: false,
    safeSystemOfWorkInPlace: false,
    rescueArrangementsReady: false,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!job) return;
    if (job.scope.workTypes.length === 0) {
      router.replace(jobStepPath(id, 'scope'));
      return;
    }
    setEntryAnswer(
      job.scope.entryAvoidable === null ? null : job.scope.entryAvoidable ? 'yes' : 'no',
    );
    setNoEntryMethods(job.scope.noEntryMethods);
    setGates(job.scope.preEntryGates);
  }, [job?.id, id]);

  if (!job) {
    return (
      <View style={styles.center}>
        <Text>Job not found</Text>
      </View>
    );
  }

  const isNotConfinedSpace = job.scope.isConfinedSpace === false;
  const entryAvoidable = entryAnswer === 'yes' ? true : entryAnswer === 'no' ? false : null;
  const showNoEntryMethods = entryAvoidable === true;
  const showGates = !isNotConfinedSpace && entryAvoidable === false;

  const proceedToClassification = (nextGates: ScopeOfWork['preEntryGates']) => {
    updateScope(id, {
      entryAvoidable: false,
      noEntryMethods: [],
      entryUnavoidableConfirmed: true,
      preEntryGates: nextGates,
    });
    updateJob(id, { status: 'in-progress' });
    setCurrentStep(id, 'classification');
    router.push(jobStepPath(id, 'classification'));
  };

  const toggleGate = (key: PreEntryGateKey) => {
    const nextGates = { ...gates, [key]: !gates[key] };
    setGates(nextGates);
    if (Object.values(nextGates).every(Boolean)) {
      proceedToClassification(nextGates);
    }
  };

  const handleBack = () => {
    setCurrentStep(id, 'scope');
    router.push(jobStepPath(id, 'scope'));
  };

  const handleNext = () => {
    if (readOnly) {
      advanceToNextStep(id, STEP_ID, setCurrentStep);
      return;
    }
    setError('');

    if (isNotConfinedSpace) {
      updateScope(id, {
        entryAvoidable: null,
        noEntryMethods: [],
        entryUnavoidableConfirmed: false,
        preEntryGates: gates,
      });
      updateJob(id, { status: 'normal-rams', currentStep: 'scope-entry' });
      router.replace('/');
      return;
    }

    if (!entryAnswer) {
      setError('Confirm whether entry can be avoided.');
      return;
    }

    if (entryAvoidable) {
      if (noEntryMethods.length === 0) {
        setError('Select at least one no-entry method.');
        return;
      }
      updateScope(id, {
        entryAvoidable: true,
        noEntryMethods,
        entryUnavoidableConfirmed: false,
        preEntryGates: gates,
      });
      updateJob(id, { status: 'no-entry', currentStep: 'scope-entry' });
      router.replace('/');
      return;
    }

    const allGates = Object.values(gates).every(Boolean);
    if (!allGates) {
      setError('All pre-entry gates must be confirmed before proceeding.');
      return;
    }

    proceedToClassification(gates);
  };

  return (
    <WizardStepLayout
      title="Entry Decision"
      stepNumber={getStepNumber('scope-entry')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      {isNotConfinedSpace && (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Normal RAMS / permit process — no confined space permit required.
          </Text>
        </View>
      )}

      {!isNotConfinedSpace && (
        <>
          <Text style={styles.context}>
            Confined space: {job.scope.isConfinedSpace ? 'Yes' : 'Unknown'}
          </Text>

          <SingleSelectRadioGroup
            title="Can the task be completed without entry?"
            options={ENTRY_OPTIONS}
            selected={entryAnswer}
            onChange={setEntryAnswer}
            disabled={readOnly}
          />

          {showNoEntryMethods && (
            <MultiSelectChecklist
              title="No-entry methods to use"
              options={NO_ENTRY_METHOD_OPTIONS}
              selected={noEntryMethods}
              onChange={(s) => setNoEntryMethods(s as NoEntryMethod[])}
              disabled={readOnly}
            />
          )}

          {showGates && (
            <View>
              <Text style={styles.sectionTitle}>Do not proceed unless:</Text>
              <Text style={styles.gateHint}>
                Confirm all five items below to continue automatically.
              </Text>
              {PRE_ENTRY_GATE_OPTIONS.map((opt) => (
                <MultiSelectChecklist
                  key={opt.id}
                  options={[{ id: opt.id, label: opt.label }]}
                  selected={gates[opt.id as PreEntryGateKey] ? [opt.id] : []}
                  onChange={(sel) => {
                    if (readOnly) return;
                    if (sel.includes(opt.id) !== gates[opt.id as PreEntryGateKey]) {
                      toggleGate(opt.id as PreEntryGateKey);
                    }
                  }}
                  disabled={readOnly}
                />
              ))}
            </View>
          )}
        </>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: { fontSize: 14, color: '#666' },
  infoBox: { backgroundColor: '#e3f2fd', padding: 14, borderRadius: 8 },
  infoText: { color: '#1565c0', fontSize: 14 },
  context: { fontSize: 14, color: '#555', fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#111' },
  gateHint: { fontSize: 13, color: '#666', marginBottom: 10, lineHeight: 18 },
  error: { color: '#c00', fontSize: 14 },
});
