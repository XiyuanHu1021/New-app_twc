import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { WIZARD_STEPS } from '../constants/seedData';
import { useJob } from '../hooks/useJob';
import {
  getStepDisplayColor,
  getStepDisplayState,
  getStepDisplayTextColor,
  TOTAL_WIZARD_STEPS,
} from '../utils/wizard';

interface WizardStepStripProps {
  stepNumber: number;
  totalSteps?: number;
}

export default function WizardStepStrip({
  stepNumber,
  totalSteps = TOTAL_WIZARD_STEPS,
}: WizardStepStripProps) {
  const job = useJob();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {Array.from({ length: totalSteps }, (_, i) => {
        const n = i + 1;
        const stepId = WIZARD_STEPS[i]?.id;
        const isCurrent = n === stepNumber;
        const displayState =
          job && stepId ? getStepDisplayState(job, stepId) : isCurrent ? 'current' : 'upcoming';
        const state = isCurrent ? 'current' : displayState;
        const bgColor = getStepDisplayColor(state);
        const textColor = getStepDisplayTextColor(state);

        return (
          <View key={n} style={[styles.pill, { backgroundColor: bgColor }]}>
            <Text style={[styles.pillText, { color: textColor }]}>{n}</Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, paddingVertical: 4 },
  pill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: { fontSize: 12, fontWeight: '700' },
});
