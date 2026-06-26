import { Pressable, StyleSheet, Text, View } from 'react-native';

interface SingleSelectRadioGroupProps {
  options: { id: string; label: string }[];
  selected: string | null;
  onChange: (selected: string) => void;
  title?: string;
  disabled?: boolean;
}

export default function SingleSelectRadioGroup({
  options,
  selected,
  onChange,
  title,
  disabled = false,
}: SingleSelectRadioGroupProps) {
  return (
    <View style={styles.container}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {options.map((opt) => {
        const checked = selected === opt.id;
        return (
          <Pressable
            key={opt.id}
            style={[styles.row, disabled && styles.rowDisabled]}
            onPress={() => !disabled && onChange(opt.id)}
            disabled={disabled}
          >
            <View style={[styles.radio, checked && styles.radioChecked]}>
              {checked ? <View style={styles.radioDot} /> : null}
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
  radio: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: '#0066cc',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioChecked: { borderColor: '#0066cc' },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#0066cc' },
  label: { flex: 1, fontSize: 15, color: '#333' },
});
