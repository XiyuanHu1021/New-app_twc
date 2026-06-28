import { router } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TOTAL_WIZARD_STEPS } from '../utils/wizard';
import WizardStepStrip from './WizardStepStrip';

interface WizardStepLayoutProps {
  title: string;
  stepNumber: number;
  totalSteps?: number;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  readOnly?: boolean;
  hideStepStrip?: boolean;
  hideNav?: boolean;
  /** Hides home link, step header, and progress — for focused entry session UI */
  hideChrome?: boolean;
  children: React.ReactNode;
}

export default function WizardStepLayout({
  title,
  stepNumber,
  totalSteps = TOTAL_WIZARD_STEPS,
  onBack,
  onNext,
  nextLabel = 'Next',
  nextDisabled = false,
  readOnly = false,
  hideStepStrip = false,
  hideNav = false,
  hideChrome = false,
  children,
}: WizardStepLayoutProps) {
  const progress = stepNumber / totalSteps;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {!hideChrome ? (
        <View style={styles.topBar}>
          <Pressable style={styles.homeBtn} onPress={() => router.replace('/')}>
            <Text style={styles.homeBtnText}>← Home</Text>
          </Pressable>
        </View>
      ) : null}

      {!hideChrome ? (
        <View style={styles.header}>
          <Text style={styles.stepLabel}>
            Step {stepNumber} of {totalSteps}
          </Text>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          {!hideStepStrip ? (
            <WizardStepStrip stepNumber={stepNumber} totalSteps={totalSteps} />
          ) : null}
          {readOnly && (
            <Text style={styles.readOnlyBanner}>
              View only — you can review this step but not edit it. Use Next to continue.
            </Text>
          )}
        </View>
      ) : null}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>

      {!hideNav ? (
        <View style={styles.footer}>
          {onBack ? (
            <Pressable style={styles.backBtn} onPress={onBack}>
              <Text style={styles.backBtnText}>Back</Text>
            </Pressable>
          ) : (
            <View style={styles.backBtn} />
          )}
          {onNext ? (
            <Pressable
              style={[styles.nextBtn, nextDisabled && styles.nextBtnDisabled]}
              onPress={onNext}
              disabled={nextDisabled}
            >
              <Text style={styles.nextBtnText}>{nextLabel}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
    ...(Platform.OS === 'web'
      ? ({ height: '100%', maxHeight: '100vh', overflow: 'hidden' } as object)
      : {}),
  },
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fafafa',
  },
  homeBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  homeBtnText: { fontSize: 15, fontWeight: '600', color: '#0066cc' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  stepLabel: { fontSize: 13, color: '#666', marginBottom: 4 },
  title: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 10 },
  progressTrack: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#0066cc' },
  readOnlyBanner: {
    fontSize: 13,
    color: '#e65100',
    backgroundColor: '#fff3e0',
    padding: 8,
    borderRadius: 6,
    marginTop: 10,
    overflow: 'hidden',
  },
  scroll: { flex: 1 },
  content: { padding: 20, gap: 16, paddingBottom: 24, flexGrow: 1 },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
    ...(Platform.OS === 'web'
      ? ({ flexShrink: 0, boxShadow: '0 -2px 8px rgba(0,0,0,0.06)' } as object)
      : {}),
  },
  backBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  backBtnText: { fontSize: 16, color: '#333', fontWeight: '600' },
  nextBtn: {
    flex: 2,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#0066cc',
  },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { fontSize: 15, color: '#fff', fontWeight: '600', textAlign: 'center' },
});
