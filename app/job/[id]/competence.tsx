import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { ROLE_OPTIONS, TRAINING_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useJobStore } from '../../../store/jobStore';
import type { RoleAppointment, RoleType, TrainingRecord, TrainingType } from '../../../types';
import { getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

export default function CompetenceScreen() {
  const { id, job, readOnly } = useWizardGuard('competence');
  const updateCompetence = useJobStore((s) => s.updateCompetence);
  const setCurrentStep = useJobStore((s) => s.setCurrentStep);

  const [expandedTraining, setExpandedTraining] = useState<string | null>(null);
  const [newPersonName, setNewPersonName] = useState('');

  if (!job) return null;

  const { trainingRecords, roleAppointments } = job.competence;

  const addTraining = (type: TrainingType) => {
    if (!newPersonName.trim()) return;
    const record: TrainingRecord = {
      type,
      personName: newPersonName.trim(),
      certificateConfirmed: false,
    };
    updateCompetence(id, { trainingRecords: [...trainingRecords, record] });
    setNewPersonName('');
  };

  const toggleCert = (index: number) => {
    const updated = trainingRecords.map((r, i) =>
      i === index ? { ...r, certificateConfirmed: !r.certificateConfirmed } : r,
    );
    updateCompetence(id, { trainingRecords: updated });
  };

  const removeTraining = (index: number) => {
    updateCompetence(id, {
      trainingRecords: trainingRecords.filter((_, i) => i !== index),
    });
  };

  const upsertRole = (role: RoleType, personName: string, namedOnPermit: boolean) => {
    const existing = roleAppointments.find((r) => r.role === role);
    const others = roleAppointments.filter((r) => r.role !== role);
    const updated: RoleAppointment = { role, personName, namedOnPermit };
    if (existing || personName) {
      updateCompetence(id, { roleAppointments: [...others, updated] });
    }
  };

  const getRole = (role: RoleType): RoleAppointment => {
    return (
      roleAppointments.find((r) => r.role === role) ?? {
        role,
        personName: '',
        namedOnPermit: false,
      }
    );
  };

  const handleNext = () => {
    setCurrentStep(id, 'scenario');
    router.push(jobStepPath(id, 'scenario'));
  };

  const handleBack = () => {
    const prev = getPrevStepId('competence');
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Competence & Certification"
      stepNumber={getStepNumber('competence')}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.sectionTitle}>Training records</Text>
      {TRAINING_OPTIONS.map((opt) => {
        const records = trainingRecords
          .map((r, i) => ({ ...r, index: i }))
          .filter((r) => r.type === opt.id);
        const isExpanded = expandedTraining === opt.id;
        return (
          <View key={opt.id} style={styles.card}>
            <Pressable onPress={() => !readOnly && setExpandedTraining(isExpanded ? null : opt.id)}>
              <Text style={styles.cardTitle}>
                {opt.label} ({records.length})
              </Text>
            </Pressable>
            {isExpanded && (
              <View style={styles.cardBody}>
                {records.map((r) => (
                  <View key={r.index} style={styles.recordRow}>
                    <Text style={styles.recordName}>{r.personName}</Text>
                    <View style={styles.recordActions}>
                      <Text style={styles.certLabel}>Cert</Text>
                      <Switch
                        value={r.certificateConfirmed}
                        onValueChange={() => {
                          if (!readOnly) toggleCert(r.index);
                        }}
                        disabled={readOnly}
                      />
                      {!readOnly && (
                      <Pressable onPress={() => removeTraining(r.index)}>
                        <Text style={styles.remove}>✕</Text>
                      </Pressable>
                      )}
                    </View>
                  </View>
                ))}
                <TextInput
                  style={styles.input}
                  placeholder="Person name"
                  value={expandedTraining === opt.id ? newPersonName : ''}
                  onChangeText={setNewPersonName}
                  editable={!readOnly}
                />
                {!readOnly && (
                <Pressable style={styles.addBtn} onPress={() => addTraining(opt.id as TrainingType)}>
                  <Text style={styles.addBtnText}>+ Add person</Text>
                </Pressable>
                )}
              </View>
            )}
          </View>
        );
      })}

      <Text style={styles.sectionTitle}>Role appointments</Text>
      {ROLE_OPTIONS.map((opt) => {
        const role = getRole(opt.id as RoleType);
        return (
          <View key={opt.id} style={styles.card}>
            <Text style={styles.cardTitle}>{opt.label}</Text>
            <TextInput
              style={styles.input}
              placeholder="Person name"
              value={role.personName}
              onChangeText={(name) => !readOnly && upsertRole(opt.id as RoleType, name, role.namedOnPermit)}
              editable={!readOnly}
            />
            <View style={styles.switchRow}>
              <Text style={styles.certLabel}>Named on permit</Text>
              <Switch
                value={role.namedOnPermit}
                onValueChange={(v) => {
                  if (!readOnly) upsertRole(opt.id as RoleType, role.personName, v);
                }}
                disabled={readOnly}
              />
            </View>
          </View>
        );
      })}
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#111', marginTop: 8 },
  card: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#333' },
  cardBody: { gap: 8, marginTop: 4 },
  recordRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  recordName: { fontSize: 14, color: '#333', flex: 1 },
  recordActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  certLabel: { fontSize: 13, color: '#666' },
  remove: { color: '#c00', fontSize: 16, padding: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    fontSize: 15,
  },
  addBtn: {
    backgroundColor: '#e3f2fd',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  addBtnText: { color: '#0066cc', fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
