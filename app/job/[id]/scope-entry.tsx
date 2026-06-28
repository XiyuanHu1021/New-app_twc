import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MultiSelectChecklist from '../../../components/MultiSelectChecklist';
import SingleSelectRadioGroup from '../../../components/SingleSelectRadioGroup';
import WizardStepLayout from '../../../components/WizardStepLayout';
import {
  NO_ENTRY_METHOD_OPTIONS,
  PRE_ENTRY_GATE_OPTIONS,
  SPECIFIED_RISK_OPTIONS,
} from '../../../constants/seedData';
import type { PreEntryGateKey } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { NoEntryMethod, ScopeOfWork, SpecifiedRiskType } from '../../../types';
import { DEFAULT_FIGURE1_CONFIRMATIONS } from '../../../types';
import { syncScopeConfinedSpace } from '../../../utils/l101';
import {
  advanceToNextStep,
  getStepIndex,
  getStepNumber,
  isStepRequirementsMet,
  jobStepPath,
  recordStepAndNavigate,
} from '../../../utils/wizard';

const STEP_ID = 'scope-entry';

const ENCLOSURE_OPTIONS = [
  { id: 'yes', label: 'Yes — substantially or totally enclosed' },
  { id: 'no', label: 'No — not substantially enclosed' },
];

const WORK_INTRODUCES_OPTIONS = [
  { id: 'yes', label: 'Yes — work will introduce a specified risk' },
  { id: 'no', label: 'No — work will not introduce a specified risk' },
];

const ENTRY_OPTIONS = [
  { id: 'yes', label: 'Yes — work can be done without entry (Reg 4(1))' },
  { id: 'no', label: 'No — entry is required' },
];

function ConfirmButton({
  label = 'Confirm',
  onPress,
  disabled,
}: {
  label?: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      style={[styles.confirmBtn, disabled && styles.confirmBtnDisabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={styles.confirmBtnText}>{label}</Text>
    </Pressable>
  );
}

function ConfirmedBadge({
  children,
  onUndo,
  readOnly,
}: {
  children: string;
  onUndo: () => void;
  readOnly: boolean;
}) {
  return (
    <View style={styles.summaryBox}>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>{children}</Text>
        {!readOnly && (
          <Pressable onPress={onUndo} hitSlop={8}>
            <Text style={styles.undoText}>Undo</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function riskLabel(id: SpecifiedRiskType): string {
  return SPECIFIED_RISK_OPTIONS.find((o) => o.id === id)?.label ?? id;
}

function SpecifiedRisksConfirmedBadge({
  risks,
  onUndo,
  readOnly,
}: {
  risks: SpecifiedRiskType[];
  onUndo: () => void;
  readOnly: boolean;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const labels = risks.map(riskLabel);
  const summary =
    risks.length === 0
      ? 'No specified risks selected'
      : labels.join('; ');
  const showDetailsToggle =
    risks.length > 0 &&
    (risks.length > 1 || summary.length > 72);

  return (
    <View style={styles.summaryBox}>
      <View style={styles.summaryRow}>
        <View style={styles.summaryContent}>
          {!detailsOpen && (
            <Text style={styles.summaryText} numberOfLines={2}>
              {summary}
            </Text>
          )}
          {showDetailsToggle && (
            <Pressable
              onPress={() => setDetailsOpen((open) => !open)}
              style={styles.detailsToggle}
            >
              <Text style={styles.detailsToggleText}>
                {detailsOpen ? 'Hide details ▲' : 'View details ▼'}
              </Text>
            </Pressable>
          )}
          {detailsOpen && risks.length > 0 && (
            <View style={styles.detailsPanel}>
              {labels.map((label, i) => (
                <Text key={risks[i]} style={styles.detailsItem}>
                  • {label}
                </Text>
              ))}
            </View>
          )}
        </View>
        {!readOnly && (
          <Pressable onPress={onUndo} hitSlop={8}>
            <Text style={styles.undoText}>Undo</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function ScopeEntryScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const updateScope = useJobStore((s) => s.updateScope);
  const updateJob = useJobStore((s) => s.updateJob);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
  const recordStepProgress = useJobStore((s) => s.recordStepProgress);
  const mockFillScopeEntry = useJobStore((s) => s.mockFillScopeEntry);

  const [enclosureConfirmed, setEnclosureConfirmed] = useState(false);
  const [risksConfirmed, setRisksConfirmed] = useState(false);
  const [workIntroducesConfirmed, setWorkIntroducesConfirmed] = useState(false);
  const [entryDecisionConfirmed, setEntryDecisionConfirmed] = useState(false);
  const [draftEnclosed, setDraftEnclosed] = useState<boolean | null>(null);
  const [draftSpecifiedRisks, setDraftSpecifiedRisks] = useState<SpecifiedRiskType[]>([]);
  const [draftWorkIntroduces, setDraftWorkIntroduces] = useState<boolean | null>(null);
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

  const resetFromEntry = () => {
    setEntryDecisionConfirmed(false);
    setEntryAnswer(null);
  };

  const resetFromRisks = () => {
    setRisksConfirmed(false);
    setWorkIntroducesConfirmed(false);
    resetFromEntry();
  };

  const resetFromEnclosure = () => {
    setEnclosureConfirmed(false);
    resetFromRisks();
  };

  useEffect(() => {
    if (!job) return;
    if (job.scope.workTypes.length === 0) {
      router.replace(jobStepPath(id, 'scope'));
      return;
    }

    const s = job.scope;
    const c = s.figure1Confirmations ?? DEFAULT_FIGURE1_CONFIRMATIONS;
    setEntryAnswer(s.entryAvoidable === null ? null : s.entryAvoidable ? 'yes' : 'no');
    setNoEntryMethods(s.noEntryMethods);
    setGates(s.preEntryGates);
    setDraftEnclosed(s.isSubstantiallyEnclosed);
    setDraftSpecifiedRisks(s.specifiedRisks);
    setDraftWorkIntroduces(s.workIntroducesSpecifiedRisk);
    setEnclosureConfirmed(c.enclosure);
    setRisksConfirmed(c.specifiedRisks);
    setWorkIntroducesConfirmed(c.workIntroducesRisk);
    setEntryDecisionConfirmed(c.entryDecision);
  }, [job?.id, id, job?.scope.figure1Confirmations]);

  if (!job) {
    return (
      <View style={styles.center}>
        <Text>Job not found</Text>
      </View>
    );
  }

  const scope = job.scope;
  const isEnclosed = scope.isSubstantiallyEnclosed === true;
  const isNotConfinedSpace = scope.isConfinedSpace === false;
  const isConfinedSpace = scope.isConfinedSpace === true;
  const entryAvoidable = entryAnswer === 'yes' ? true : entryAnswer === 'no' ? false : null;
  const needsWorkIntroduces = isEnclosed && scope.specifiedRisks.length === 0;

  const figure1Complete =
    enclosureConfirmed &&
    (!isEnclosed ||
      (risksConfirmed &&
        (scope.specifiedRisks.length > 0 || workIntroducesConfirmed)));

  const persistScope = (patch: Partial<ScopeOfWork>) => {
    const next = syncScopeConfinedSpace({
      ...scope,
      figure1Confirmations: scope.figure1Confirmations ?? DEFAULT_FIGURE1_CONFIRMATIONS,
      ...patch,
    });
    updateScope(id, next);
    return next;
  };

  const resetConfirmations = () => ({ ...DEFAULT_FIGURE1_CONFIRMATIONS });

  const finishNotConfinedSpace = () => {
    const synced = syncScopeConfinedSpace({
      ...scope,
      entryAvoidable: null,
      noEntryMethods: [],
      entryUnavoidableConfirmed: false,
      preEntryGates: gates,
      isConfinedSpace: false,
    });
    updateScope(id, synced);
    const outcome = isStepRequirementsMet({ ...job, scope: synced }, STEP_ID) ? 'complete' : 'skipped';
    recordStepProgress(id, STEP_ID, outcome, getStepIndex(STEP_ID));
    updateJob(id, { status: 'normal-rams', currentStep: STEP_ID });
    router.replace('/');
  };

  const handleEnclosureSelect = (answer: string) => {
    if (readOnly || enclosureConfirmed) return;
    setDraftEnclosed(answer === 'yes');
  };

  const handleConfirmEnclosure = () => {
    if (readOnly) return;
    setError('');
    if (draftEnclosed === null) {
      setError('Select Yes or No for whether the space is substantially enclosed.');
      return;
    }
    const enclosed = draftEnclosed;
    persistScope({
      isSubstantiallyEnclosed: enclosed,
      specifiedRisks: enclosed ? [] : [],
      workIntroducesSpecifiedRisk: enclosed ? null : null,
      entryAvoidable: null,
      noEntryMethods: [],
      figure1Confirmations: {
        ...DEFAULT_FIGURE1_CONFIRMATIONS,
        enclosure: true,
      },
    });
    if (enclosed) {
      setDraftSpecifiedRisks([]);
      setDraftWorkIntroduces(null);
    }
    setRisksConfirmed(false);
    setWorkIntroducesConfirmed(false);
    setEntryDecisionConfirmed(false);
    setEntryAnswer(null);
    setEnclosureConfirmed(true);
  };

  const handleUndoEnclosure = () => {
    if (readOnly) return;
    resetFromEnclosure();
    setDraftEnclosed(null);
    setDraftSpecifiedRisks([]);
    setDraftWorkIntroduces(null);
    persistScope({
      isSubstantiallyEnclosed: null,
      specifiedRisks: [],
      workIntroducesSpecifiedRisk: null,
      entryAvoidable: null,
      noEntryMethods: [],
      figure1Confirmations: resetConfirmations(),
    });
  };

  const handleSpecifiedRisksChange = (risks: SpecifiedRiskType[]) => {
    if (readOnly || risksConfirmed) return;
    setDraftSpecifiedRisks(risks);
  };

  const handleConfirmRisks = () => {
    if (readOnly) return;
    setError('');
    persistScope({
      specifiedRisks: draftSpecifiedRisks,
      workIntroducesSpecifiedRisk:
        draftSpecifiedRisks.length > 0 ? scope.workIntroducesSpecifiedRisk : null,
      entryAvoidable: null,
      noEntryMethods: [],
      figure1Confirmations: {
        ...(scope.figure1Confirmations ?? DEFAULT_FIGURE1_CONFIRMATIONS),
        specifiedRisks: true,
        workIntroducesRisk: false,
        entryDecision: false,
      },
    });
    setDraftWorkIntroduces(draftSpecifiedRisks.length > 0 ? null : draftWorkIntroduces);
    setWorkIntroducesConfirmed(false);
    setEntryDecisionConfirmed(false);
    setEntryAnswer(null);
    setRisksConfirmed(true);
  };

  const handleUndoRisks = () => {
    if (readOnly) return;
    resetFromRisks();
    setDraftSpecifiedRisks([]);
    setDraftWorkIntroduces(null);
    persistScope({
      specifiedRisks: [],
      workIntroducesSpecifiedRisk: null,
      entryAvoidable: null,
      noEntryMethods: [],
      figure1Confirmations: {
        ...(scope.figure1Confirmations ?? DEFAULT_FIGURE1_CONFIRMATIONS),
        specifiedRisks: false,
        workIntroducesRisk: false,
        entryDecision: false,
      },
    });
  };

  const handleWorkIntroducesSelect = (answer: string) => {
    if (readOnly || workIntroducesConfirmed) return;
    setDraftWorkIntroduces(answer === 'yes');
  };

  const handleConfirmWorkIntroduces = () => {
    if (readOnly) return;
    setError('');
    if (draftWorkIntroduces === null) {
      setError('Select whether work will introduce a specified risk.');
      return;
    }
    persistScope({
      workIntroducesSpecifiedRisk: draftWorkIntroduces,
      entryAvoidable: null,
      noEntryMethods: [],
      figure1Confirmations: {
        ...(scope.figure1Confirmations ?? DEFAULT_FIGURE1_CONFIRMATIONS),
        workIntroducesRisk: true,
        entryDecision: false,
      },
    });
    setEntryDecisionConfirmed(false);
    setEntryAnswer(null);
    setWorkIntroducesConfirmed(true);
  };

  const handleUndoWorkIntroduces = () => {
    if (readOnly) return;
    setWorkIntroducesConfirmed(false);
    resetFromEntry();
    setDraftWorkIntroduces(null);
    persistScope({
      workIntroducesSpecifiedRisk: null,
      entryAvoidable: null,
      noEntryMethods: [],
      figure1Confirmations: {
        ...(scope.figure1Confirmations ?? DEFAULT_FIGURE1_CONFIRMATIONS),
        workIntroducesRisk: false,
        entryDecision: false,
      },
    });
  };

  const handleConfirmEntryDecision = () => {
    if (readOnly) return;
    setError('');
    if (!entryAnswer) {
      setError('Select whether the task can be completed without entry.');
      return;
    }
    const avoidable = entryAnswer === 'yes';
    persistScope({
      entryAvoidable: avoidable,
      noEntryMethods: avoidable ? noEntryMethods : [],
      entryUnavoidableConfirmed: false,
      figure1Confirmations: {
        ...(scope.figure1Confirmations ?? DEFAULT_FIGURE1_CONFIRMATIONS),
        entryDecision: true,
      },
    });
    setEntryDecisionConfirmed(true);
  };

  const handleUndoEntryDecision = () => {
    if (readOnly) return;
    setEntryDecisionConfirmed(false);
    persistScope({
      entryAvoidable: null,
      noEntryMethods: [],
      figure1Confirmations: {
        ...(scope.figure1Confirmations ?? DEFAULT_FIGURE1_CONFIRMATIONS),
        entryDecision: false,
      },
    });
    setEntryAnswer(null);
  };

  const proceedToClassification = (nextGates: ScopeOfWork['preEntryGates']) => {
    const synced = syncScopeConfinedSpace({
      ...scope,
      entryAvoidable: false,
      noEntryMethods: [],
      entryUnavoidableConfirmed: true,
      preEntryGates: nextGates,
    });
    updateScope(id, synced);
    updateJob(id, { status: 'in-progress' });
    recordStepAndNavigate(
      { ...job, scope: synced },
      id,
      STEP_ID,
      'classification',
      recordStepProgress,
      setCurrentStep,
    );
  };

  const toggleGate = (key: PreEntryGateKey) => {
    if (readOnly) return;
    const nextGates = { ...gates, [key]: !gates[key] };
    setGates(nextGates);
    updateScope(id, { preEntryGates: nextGates });
  };

  const handleBack = () => {
    if (entryDecisionConfirmed) {
      handleUndoEntryDecision();
      return;
    }
    if (workIntroducesConfirmed) {
      handleUndoWorkIntroduces();
      return;
    }
    if (risksConfirmed) {
      handleUndoRisks();
      return;
    }
    if (enclosureConfirmed) {
      handleUndoEnclosure();
      return;
    }
    setCurrentStep(id, 'scope');
    router.push(jobStepPath(id, 'scope'));
  };

  const handleNext = () => {
    if (readOnly) {
      advanceToNextStep(id, STEP_ID, setCurrentStep);
      return;
    }
    setError('');

    if (!figure1Complete) {
      setError('Complete and confirm each Figure 1 step before continuing.');
      return;
    }

    if (isNotConfinedSpace) {
      finishNotConfinedSpace();
      return;
    }

    if (!entryDecisionConfirmed) {
      setError('Confirm whether entry can be avoided before continuing.');
      return;
    }

    if (entryAvoidable) {
      const synced = syncScopeConfinedSpace({
        ...scope,
        entryAvoidable: true,
        noEntryMethods,
        entryUnavoidableConfirmed: false,
        preEntryGates: gates,
      });
      updateScope(id, synced);
      const outcome = isStepRequirementsMet({ ...job, scope: synced }, STEP_ID)
        ? 'complete'
        : 'skipped';
      recordStepProgress(id, STEP_ID, outcome, getStepIndex(STEP_ID));
      updateJob(id, { status: 'no-entry', currentStep: STEP_ID });
      router.replace('/');
      return;
    }

    const allGates = Object.values(gates).every(Boolean);
    if (!allGates) {
      setError('Complete all pre-entry confirmation items before continuing.');
      return;
    }

    proceedToClassification(gates);
  };

  const enclosureLabel =
    draftEnclosed === true
      ? 'Substantially enclosed: Yes'
      : draftEnclosed === false
        ? 'Substantially enclosed: No'
        : '';

  return (
    <WizardStepLayout
      title="Entry Decision"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.pageHint}>
        Complete each block and tap Confirm. Earlier answers stay on this page — scroll up to
        review them any time.
      </Text>

      {/* ── 1. Enclosure ── */}
      <View style={styles.block}>
        <Text style={styles.blockTitle}>Is the space substantially or totally enclosed?</Text>
        {enclosureConfirmed ? (
          <ConfirmedBadge onUndo={handleUndoEnclosure} readOnly={readOnly}>
            {enclosureLabel}
          </ConfirmedBadge>
        ) : (
          <>
            <Text style={styles.hint}>
              A confined space is substantially enclosed and has a specified risk present or
              reasonably foreseeable.
            </Text>
            <SingleSelectRadioGroup
              title=""
              options={ENCLOSURE_OPTIONS}
              selected={draftEnclosed === null ? null : draftEnclosed ? 'yes' : 'no'}
              onChange={handleEnclosureSelect}
              disabled={readOnly}
            />
            {!readOnly && <ConfirmButton onPress={handleConfirmEnclosure} />}
          </>
        )}
      </View>

      {/* ── 2. Specified risks (only after enclosure confirmed as Yes) ── */}
      {enclosureConfirmed && isEnclosed && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Specified risks</Text>
          {risksConfirmed ? (
            <SpecifiedRisksConfirmedBadge
              risks={scope.specifiedRisks}
              onUndo={handleUndoRisks}
              readOnly={readOnly}
            />
          ) : (
            <>
              <Text style={styles.hint}>
                Select any specified risks present or reasonably foreseeable. If none apply now,
                confirm with none selected — you will be asked next whether work will introduce a
                risk.
              </Text>
              <MultiSelectChecklist
                title=""
                options={SPECIFIED_RISK_OPTIONS}
                selected={draftSpecifiedRisks}
                onChange={(s) => handleSpecifiedRisksChange(s as SpecifiedRiskType[])}
                disabled={readOnly}
              />
              {!readOnly && <ConfirmButton onPress={handleConfirmRisks} />}
            </>
          )}
        </View>
      )}

      {/* ── 3. Work introduces risk (only if enclosed, risks confirmed, none selected) ── */}
      {enclosureConfirmed && isEnclosed && risksConfirmed && needsWorkIntroduces && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Will the work introduce a specified risk?</Text>
          {workIntroducesConfirmed ? (
            <ConfirmedBadge onUndo={handleUndoWorkIntroduces} readOnly={readOnly}>
              {draftWorkIntroduces
                ? 'Work will introduce a specified risk: Yes'
                : 'Work will not introduce a specified risk: No'}
            </ConfirmedBadge>
          ) : (
            <>
              <SingleSelectRadioGroup
                title=""
                options={WORK_INTRODUCES_OPTIONS}
                selected={
                  draftWorkIntroduces === null ? null : draftWorkIntroduces ? 'yes' : 'no'
                }
                onChange={handleWorkIntroducesSelect}
                disabled={readOnly}
              />
              {!readOnly && <ConfirmButton onPress={handleConfirmWorkIntroduces} />}
            </>
          )}
        </View>
      )}

      {/* ── Not a confined space outcome ── */}
      {figure1Complete && isNotConfinedSpace && (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Not a confined space — normal RAMS / permit process applies. Tap Next to
            finish.
          </Text>
        </View>
      )}

      {/* ── 4. Entry avoidable? ── */}
      {figure1Complete && isConfinedSpace && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Can the task be completed without entry?</Text>
          {entryDecisionConfirmed ? (
            <ConfirmedBadge onUndo={handleUndoEntryDecision} readOnly={readOnly}>
              {entryAvoidable
                ? 'Entry can be avoided (Reg 4(1)): Yes'
                : 'Entry is required: No'}
            </ConfirmedBadge>
          ) : (
            <>
              <SingleSelectRadioGroup
                title=""
                options={ENTRY_OPTIONS}
                selected={entryAnswer}
                onChange={setEntryAnswer}
                disabled={readOnly}
              />
              {!readOnly && <ConfirmButton onPress={handleConfirmEntryDecision} />}
            </>
          )}
        </View>
      )}

      {/* ── 5a. No-entry methods ── */}
      {figure1Complete && isConfinedSpace && entryDecisionConfirmed && entryAvoidable && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>No-entry methods</Text>
          <Text style={styles.hint}>Select how the work will be done without entering the space.</Text>
          <MultiSelectChecklist
            title=""
            options={NO_ENTRY_METHOD_OPTIONS}
            selected={noEntryMethods}
            onChange={(s) => {
              const methods = s as NoEntryMethod[];
              setNoEntryMethods(methods);
              if (!readOnly) persistScope({ noEntryMethods: methods, entryAvoidable: true });
            }}
            disabled={readOnly}
          />
        </View>
      )}

      {/* ── 5b. Pre-entry gates ── */}
      {figure1Complete && isConfinedSpace && entryDecisionConfirmed && entryAvoidable === false && (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Pre-entry confirmation</Text>
          <Text style={styles.hint}>
            Confirm all items below, then tap Next to continue to risk assessment.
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

      {!readOnly ? (
        <Pressable style={styles.mockBtn} onPress={() => mockFillScopeEntry(id)}>
          <Text style={styles.mockBtnText}>Mock fill entry decision</Text>
        </Pressable>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pageHint: { fontSize: 13, color: '#888', lineHeight: 18, marginBottom: 4 },
  block: {
    gap: 10,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  blockTitle: { fontSize: 15, fontWeight: '700', color: '#111' },
  hint: { fontSize: 14, color: '#666', lineHeight: 20 },
  summaryBox: {
    backgroundColor: '#e8f5e9',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2e7d32',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryContent: { flex: 1, gap: 6 },
  summaryText: { fontSize: 14, color: '#2e7d32', lineHeight: 20 },
  detailsToggle: { alignSelf: 'flex-start', marginTop: 2 },
  detailsToggleText: { fontSize: 13, fontWeight: '600', color: '#1565c0' },
  detailsPanel: {
    marginTop: 4,
    paddingTop: 8,
    paddingHorizontal: 8,
    paddingBottom: 4,
    backgroundColor: '#f1f8f4',
    borderRadius: 6,
    gap: 6,
  },
  detailsItem: { fontSize: 13, color: '#2e7d32', lineHeight: 18 },
  undoText: { fontSize: 14, fontWeight: '600', color: '#1565c0' },
  infoBox: { backgroundColor: '#e3f2fd', padding: 14, borderRadius: 8, marginTop: 4 },
  infoText: { color: '#1565c0', fontSize: 14, lineHeight: 20 },
  confirmBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#0066cc',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 4,
  },
  confirmBtnDisabled: { opacity: 0.4 },
  confirmBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  mockBtn: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  mockBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },
  error: { color: '#c00', fontSize: 14 },
});
