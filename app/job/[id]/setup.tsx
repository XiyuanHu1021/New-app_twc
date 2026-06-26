import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import GasReadingRow from '../../../components/GasReadingRow';
import SetupChecklistItemCard from '../../../components/SetupChecklistItemCard';
import SetupSignatureSection from '../../../components/SetupSignatureSection';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { SETUP_CHECKLIST_OPTIONS, SETUP_CHECKLIST_SECTIONS } from '../../../constants/seedData';
import type { SetupChecklistKey } from '../../../constants/seedData';
import { useCurrentUserName } from '../../../hooks/useCurrentUser';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import { isSetupChecklistComplete } from '../../../utils/setup';
import { getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'setup';

export default function SetupScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const updateSetup = useJobStore((s) => s.updateSetup);
  const updateSetupItem = useJobStore((s) => s.updateSetupItem);
  const addGasReading = useJobStore((s) => s.addGasReading);
  const updateJob = useJobStore((s) => s.updateJob);
  const mockCompleteSetup = useJobStore((s) => s.mockCompleteSetup);
  const loggedInName = useCurrentUserName();
  const { goNext, error, setError } = useWizardNext(STEP_ID);

  if (!job) return null;

  const setup = job.setup;
  const checklistComplete = isSetupChecklistComplete(setup);
  const hasGasReading = job.entryLog.gasReadings.length > 0;
  const finalSigned = Boolean(setup.finalSignedAt && setup.finalSignerName?.trim());

  const handleFinalSignatureSubmit = () => {
    const name = (setup.finalSignerName?.trim() || loggedInName).trim();
    if (!name || !setup.finalSignatureAdded || !checklistComplete) return;
    updateSetup(id, {
      finalSignerName: name,
      finalSignedAt: new Date().toISOString(),
    });
  };

  const handleNext = () => {
    setError('');
    if (!readOnly && checklistComplete && hasGasReading && finalSigned) {
      updateJob(id, { status: 'awaiting-approval' });
    }
    goNext();
  };

  const handleBack = () => {
    const prev = getPrevStepId(STEP_ID);
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Pre-Entry Setup"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.hint}>
        L101 paras 82d–82t: confirm permit precautions before entry. Each item requires a photo;
        emergency rescue arrangements also require a signature. Test atmosphere in order: oxygen,
        then flammable gases, then toxic gases (para 96).
      </Text>

      {SETUP_CHECKLIST_SECTIONS.map((section) => {
        const sectionOptions = SETUP_CHECKLIST_OPTIONS.filter((opt) =>
          section.keys.includes(opt.id),
        );

        return (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.cardList}>
              {sectionOptions.map((opt) => {
                const item = setup.items[opt.id];
                if (!item) return null;
                return (
                  <SetupChecklistItemCard
                    key={opt.id}
                    itemKey={opt.id as SetupChecklistKey}
                    label={opt.label}
                    item={item}
                    readOnly={readOnly}
                    onUpdate={(patch) => updateSetupItem(id, opt.id as SetupChecklistKey, patch)}
                  />
                );
              })}
            </View>
          </View>
        );
      })}

      <View
        style={[
          styles.signOffCard,
          finalSigned ? styles.signOffCardComplete : null,
        ]}
      >
        <Text style={styles.signOffTitle}>Checklist sign-off</Text>
        <Text style={styles.signOffHint}>
          Confirm all setup checklist items are complete before signing.
        </Text>
        <SetupSignatureSection
          title="Final signature"
          signerName={setup.finalSignerName}
          signedAt={setup.finalSignedAt}
          signatureAdded={Boolean(setup.finalSignatureAdded)}
          readOnly={readOnly}
          onSignerNameChange={(finalSignerName) => updateSetup(id, { finalSignerName })}
          onSignatureAdded={() => updateSetup(id, { finalSignatureAdded: true })}
          onSubmit={handleFinalSignatureSubmit}
          canSubmit={Boolean(
            checklistComplete &&
              (setup.finalSignerName?.trim() || loggedInName) &&
              setup.finalSignatureAdded &&
              !setup.finalSignedAt,
          )}
        />
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Initial gas reading (required — L101 para 89)</Text>
        {!readOnly && <GasReadingRow onSave={(reading) => addGasReading(id, reading)} />}
        {job.entryLog.gasReadings.map((r) => (
          <GasReadingRow key={r.id} reading={r} readOnly />
        ))}
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Setup notes</Text>
        <TextInput
          style={styles.notes}
          value={setup.notes}
          onChangeText={(notes) => !readOnly && updateSetup(id, { notes })}
          editable={!readOnly}
          placeholder="Additional setup notes..."
          placeholderTextColor="#999"
          multiline
        />
      </View>

      {!readOnly ? (
        <Pressable style={styles.mockBtn} onPress={() => mockCompleteSetup(id)}>
          <Text style={styles.mockBtnText}>Mock complete setup</Text>
        </Pressable>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14, color: '#666', lineHeight: 20 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#333' },
  cardList: { gap: 8 },
  block: { gap: 8 },
  label: { fontSize: 16, fontWeight: '600', color: '#111' },
  signOffCard: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    gap: 4,
    backgroundColor: '#fff',
  },
  signOffCardComplete: {
    borderColor: '#2e7d32',
    backgroundColor: '#e8f5e9',
  },
  signOffTitle: { fontSize: 15, fontWeight: '700', color: '#333' },
  signOffHint: { fontSize: 13, color: '#666', marginBottom: 4 },
  notes: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  mockBtn: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  mockBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },
  error: { color: '#c00', fontSize: 14 },
});
