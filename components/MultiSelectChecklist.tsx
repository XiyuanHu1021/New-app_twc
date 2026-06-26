import { Pressable, StyleSheet, Text, View } from 'react-native';

interface MultiSelectChecklistProps {
  options: { id: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  title?: string;
  disabled?: boolean;
}

export default function MultiSelectChecklist({
  options,
  selected,
  onChange,
  title,
  disabled = false,
}: MultiSelectChecklistProps) {
  const toggle = (id: string) => {
    if (disabled) return;
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <View style={styles.container}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {options.map((opt) => {
        const checked = selected.includes(opt.id);
        return (
          <Pressable
            key={opt.id}
            style={[styles.row, disabled && styles.rowDisabled]}
            onPress={() => toggle(opt.id)}
            disabled={disabled}
          >
            <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
              {checked ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={styles.label}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#111' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  rowDisabled: { opacity: 0.6 },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: '#0066cc',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: '#0066cc' },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  label: { flex: 1, fontSize: 15, color: '#333' },
});
