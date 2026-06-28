import { Pressable, StyleSheet, Text, View } from 'react-native';

interface WizardAccordionSectionProps {
  title: string;
  summary: string;
  complete: boolean;
  hasError: boolean;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export default function WizardAccordionSection({
  title,
  summary,
  complete,
  hasError,
  expanded,
  onToggle,
  children,
}: WizardAccordionSectionProps) {
  const borderColor = hasError ? '#c62828' : complete ? '#2e7d32' : '#e0e0e0';
  const badgeBg = hasError ? '#ffebee' : complete ? '#e8f5e9' : '#f0f0f0';
  const badgeText = hasError ? '#c62828' : complete ? '#2e7d32' : '#666';
  const badgeLabel = complete ? 'Complete' : 'Required';

  return (
    <View style={[styles.card, { borderColor }]}>
      <Pressable style={styles.header} onPress={onToggle}>
        <Text style={styles.chevron}>{expanded ? '▾' : '▸'}</Text>
        <View style={styles.headerText}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.summary}>{summary}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.badgeText, { color: badgeText }]}>{badgeLabel}</Text>
        </View>
      </Pressable>
      {expanded ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderRadius: 10,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
  },
  chevron: { fontSize: 14, color: '#666', width: 14 },
  headerText: { flex: 1, gap: 2 },
  title: { fontSize: 15, fontWeight: '700', color: '#111' },
  summary: { fontSize: 12, color: '#888' },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  body: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
});
