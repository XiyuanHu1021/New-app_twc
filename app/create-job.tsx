import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useJobStore } from '../store/jobStore';

export default function CreateJobScreen() {
  const createJob = useJobStore((s) => s.createJob);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [clientName, setClientName] = useState('');
  const [contractorName, setContractorName] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!title.trim() || !location.trim() || !clientName.trim() || !contractorName.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    const job = createJob({
      title: title.trim(),
      location: location.trim(),
      clientName: clientName.trim(),
      contractorName: contractorName.trim(),
    });

    setCurrentStep(job.id, 'scope');
    router.replace(`/job/${job.id}/scope`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Create a new confined space job</Text>
          <Text style={styles.hint}>Enter the basic job details to start the entry workflow.</Text>

          <Field label="Job title" value={title} onChangeText={setTitle} placeholder="e.g. Tank inspection" />
          <Field label="Location" value={location} onChangeText={setLocation} placeholder="e.g. Site A, Tank 3" />
          <Field label="Client name" value={clientName} onChangeText={setClientName} placeholder="Principal contractor / client" />
          <Field label="Contractor name" value={contractorName} onChangeText={setContractorName} placeholder="Your company name" />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable style={styles.button} onPress={handleCreate}>
            <Text style={styles.buttonText}>Create Job & Start Wizard</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  flex: {
    flex: 1,
  },
  container: {
    padding: 20,
    gap: 12,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111',
    marginBottom: 4,
  },
  hint: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#111',
    backgroundColor: '#fafafa',
  },
  error: {
    color: '#c00',
    fontSize: 14,
  },
  button: {
    marginTop: 8,
    backgroundColor: '#0066cc',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
