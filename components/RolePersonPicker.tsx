import { Pressable, StyleSheet, Text, View } from 'react-native';
import BottomDrawer from './BottomDrawer';

export interface RolePersonOption {
  personId: string;
  personName: string;
}

interface RolePersonPickerProps {
  visible: boolean;
  title: string;
  people: RolePersonOption[];
  selectedPersonId: string;
  onClose: () => void;
  onSelect: (personId: string, personName: string) => void;
}

export default function RolePersonPicker({
  visible,
  title,
  people,
  selectedPersonId,
  onClose,
  onSelect,
}: RolePersonPickerProps) {
  return (
    <BottomDrawer visible={visible} title={title} onClose={onClose}>
      {people.length === 0 ? (
        <Text style={styles.empty}>No certified individuals available.</Text>
      ) : (
        people.map((person) => (
          <Pressable
            key={person.personId}
            style={[
              styles.option,
              selectedPersonId === person.personId && styles.optionActive,
            ]}
            onPress={() => {
              onSelect(person.personId, person.personName);
              onClose();
            }}
          >
            <Text style={styles.optionName}>{person.personName}</Text>
          </Pressable>
        ))
      )}
    </BottomDrawer>
  );
}

const styles = StyleSheet.create({
  empty: { fontSize: 13, color: '#888', paddingVertical: 12 },
  option: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionActive: { backgroundColor: '#f0f7ff' },
  optionName: { fontSize: 14, fontWeight: '600', color: '#333' },
});
