import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { TOTAL_WIZARD_STEPS } from '../utils/wizard';

interface WizardStepStripProps {
  stepNumber: number;
  totalSteps?: number;
}

export default function WizardStepStrip({
  stepNumber,
  totalSteps = TOTAL_WIZARD_STEPS,
}: WizardStepStripProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {Array.from({ length: totalSteps }, (_, i) => {
        const n = i + 1;
        const isCurrent = n === stepNumber;
        const isDone = n < stepNumber;
        return (
          <View
            key={n}
            style={[
              styles.pill,
              isDone && styles.pillDone,
              isCurrent && styles.pillCurrent,
              !isDone && !isCurrent && styles.pillUpcoming,
            ]}
          >
            <Text
              style={[
                styles.pillText,
                isDone && styles.pillTextDone,
                isCurrent && styles.pillTextCurrent,
              ]}
            >
              {n}
            </Text>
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
    backgroundColor: '#f0f0f0',
  },
  pillDone: { backgroundColor: '#e3f2fd' },
  pillCurrent: { backgroundColor: '#0066cc' },
  pillUpcoming: { backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#ddd' },
  pillText: { fontSize: 12, fontWeight: '600', color: '#999' },
  pillTextDone: { color: '#0066cc' },
  pillTextCurrent: { color: '#fff' },
});
