import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import RolePersonPicker from '../../../components/RolePersonPicker';
import TrainingReportCard from '../../../components/TrainingReportCard';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { getCertifiedPerson, CERTIFIED_PEOPLE, ROLE_OPTIONS, TRAINING_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import type { RoleAppointment, RoleType, TrainingRecord, TrainingType } from '../../../types';
import { getPrevStepId, getStepNumber, jobStepPath } from '../../../utils/wizard';

const STEP_ID = 'competence';

function applyPeopleToTraining(
  trainingRecords: TrainingRecord[],
  trainingType: TrainingType,
  personIds: string[],
): TrainingRecord[] {
  const others = trainingRecords.filter((r) => r.type !== trainingType);
  const existingForType = trainingRecords.filter((r) => r.type === trainingType);

  const updatedForType = personIds.map((personId) => {
    const existing = existingForType.find((r) => r.personId === personId);
    if (existing) return existing;
    const person = getCertifiedPerson(personId);
    return {
      type: trainingType,
      personId,
      personName: person?.name ?? 'Unknown',
      certificateConfirmed: false,
    };
  });

  return [...others, ...updatedForType];
}

export default function CompetenceScreen() {
  const { id, job, readOnly } = useWizardGuard(STEP_ID);
  const updateCompetence = useJobStore((s) => s.updateCompetence);
  const mockAssignCompetence = useJobStore((s) => s.mockAssignCompetence);
  const { goNext } = useWizardNext(STEP_ID);
  const [rolePickerOpen, setRolePickerOpen] = useState<RoleType | null>(null);

  if (!job) return null;

  const { trainingRecords, roleAppointments } = job.competence;

  const allSelectedPersonIds = [
    ...new Set(trainingRecords.map((r) => r.personId).filter(Boolean)),
  ];

  const eligibleRolePeople = CERTIFIED_PEOPLE.map((person) => ({
    personId: person.id,
    personName: person.name,
  }));

  const applyPeople = (trainingType: TrainingType, personIds: string[]) => {
    updateCompetence(id, {
      trainingRecords: applyPeopleToTraining(trainingRecords, trainingType, personIds),
    });
  };

  const upsertRole = (
    role: RoleType,
    personId: string,
    personName: string,
    namedOnPermit: boolean,
  ) => {
    const others = roleAppointments.filter((r) => r.role !== role);
    const updated: RoleAppointment = { role, personId, personName, namedOnPermit };
    updateCompetence(id, { roleAppointments: [...others, updated] });
  };

  const getRole = (role: RoleType): RoleAppointment => {
    return (
      roleAppointments.find((r) => r.role === role) ?? {
        role,
        personId: '',
        personName: '',
        namedOnPermit: false,
      }
    );
  };

  const handleNext = () => {
    goNext();
  };

  const handleBack = () => {
    const prev = getPrevStepId(STEP_ID);
    if (prev) router.push(jobStepPath(id, prev));
  };

  return (
    <WizardStepLayout
      title="Competence & Supervision"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={handleBack}
      onNext={handleNext}
    >
      <Text style={styles.l101Note}>
        L101 paras 82–85: workers must be competent; supervision level follows the risk assessment.
      </Text>

      <Text style={styles.sectionTitle}>Training records</Text>
      <Text style={styles.sectionHint}>
        Tap Select to choose from the certified database and view training documents. Tap a name
        tag to review certifications.
      </Text>

      {!readOnly ? (
        <Pressable style={styles.mockBtn} onPress={() => mockAssignCompetence(id)}>
          <Text style={styles.mockBtnText}>Mock assign</Text>
        </Pressable>
      ) : null}

      <View style={styles.reportList}>
        {TRAINING_OPTIONS.map((opt) => {
          const records = trainingRecords
            .map((r, i) => ({ ...r, index: i }))
            .filter((r) => r.type === opt.id);
          const currentPersonIds = new Set(records.map((r) => r.personId));
          const suggestedPersonIds = allSelectedPersonIds.filter(
            (personId) => !currentPersonIds.has(personId),
          );

          return (
            <TrainingReportCard
              key={opt.id}
              label={opt.label}
              records={records}
              suggestedPersonIds={suggestedPersonIds}
              readOnly={readOnly}
              onApplyPeople={(personIds) => applyPeople(opt.id as TrainingType, personIds)}
            />
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Role appointments</Text>
      <Text style={styles.sectionHint}>
        Assign roles from the certified individuals database.
      </Text>
      {ROLE_OPTIONS.map((opt) => {
        const role = getRole(opt.id as RoleType);
        return (
          <View key={opt.id} style={styles.card}>
            <Text style={styles.cardTitle}>{opt.label}</Text>
            {role.personName ? (
              <Text style={styles.selectedName}>{role.personName}</Text>
            ) : null}
            {!readOnly ? (
              <Pressable
                style={styles.selectBtn}
                onPress={() => setRolePickerOpen(opt.id as RoleType)}
              >
                <Text style={styles.selectBtnText}>Select</Text>
              </Pressable>
            ) : null}
            <View style={styles.switchRow}>
              <Text style={styles.certLabel}>Named on permit</Text>
              <Switch
                value={role.namedOnPermit}
                onValueChange={(v) => {
                  if (!readOnly) upsertRole(opt.id as RoleType, role.personId, role.personName, v);
                }}
                disabled={readOnly || !role.personId}
              />
            </View>
          </View>
        );
      })}

      <RolePersonPicker
        visible={rolePickerOpen !== null}
        title={
          rolePickerOpen
            ? ROLE_OPTIONS.find((r) => r.id === rolePickerOpen)?.label ?? 'Select'
            : 'Select'
        }
        people={eligibleRolePeople}
        selectedPersonId={
          rolePickerOpen ? getRole(rolePickerOpen).personId : ''
        }
        onClose={() => setRolePickerOpen(null)}
        onSelect={(personId, personName) => {
          if (!rolePickerOpen) return;
          const role = getRole(rolePickerOpen);
          upsertRole(rolePickerOpen, personId, personName, role.namedOnPermit);
        }}
      />
    </WizardStepLayout>
  );
}

const styles = StyleSheet.create({
  l101Note: { fontSize: 13, color: '#666', lineHeight: 18, marginBottom: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginTop: 6 },
  sectionHint: { fontSize: 12, color: '#888', marginBottom: 6, lineHeight: 16 },
  reportList: { gap: 8 },
  mockBtn: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  mockBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },
  card: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 10,
    gap: 6,
    marginBottom: 6,
  },
  cardTitle: { fontSize: 13, fontWeight: '600', color: '#333' },
  certLabel: { fontSize: 12, color: '#666' },
  selectedName: { fontSize: 13, color: '#1565c0', fontWeight: '600' },
  selectBtn: {
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  selectBtnText: { color: '#0066cc', fontSize: 13, fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
