import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import RoleAppointmentCard from '../../../components/RoleAppointmentCard';
import TrainingReportCard from '../../../components/TrainingReportCard';
import WizardStepLayout from '../../../components/WizardStepLayout';
import { getCertifiedPerson, ROLE_OPTIONS, TRAINING_OPTIONS } from '../../../constants/seedData';
import { useWizardGuard } from '../../../hooks/useWizardGuard';
import { useWizardNext } from '../../../hooks/useWizardNext';
import { useJobStore } from '../../../store/jobStore';
import type { RoleType, TrainingRecord, TrainingType } from '../../../types';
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
    return {
      type: trainingType,
      personId,
      personName: getCertifiedPerson(personId)?.name ?? 'Unknown',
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

  if (!job) return null;

  const { trainingRecords, roleAppointments } = job.competence;

  const allSelectedPersonIds = [
    ...new Set(trainingRecords.map((r) => r.personId).filter(Boolean)),
  ];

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
    updateCompetence(id, {
      roleAppointments: [...others, { role, personId, personName, namedOnPermit }],
    });
  };

  const getRole = (role: RoleType) =>
    roleAppointments.find((r) => r.role === role) ?? {
      role,
      personId: '',
      personName: '',
      namedOnPermit: false,
    };

  return (
    <WizardStepLayout
      title="Competence & Supervision"
      stepNumber={getStepNumber(STEP_ID)}
      readOnly={readOnly}
      onBack={() => {
        const prev = getPrevStepId(STEP_ID);
        if (prev) router.push(jobStepPath(id, prev));
      }}
      onNext={() => goNext()}
    >
      <Text style={styles.l101Note}>
        Confirm training records and appoint competent people for each role.
      </Text>

      <Text style={styles.sectionTitle}>Training records</Text>
      <Text style={styles.sectionHint}>
        Tap Select to choose from the certified database and view training documents.
      </Text>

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
      {ROLE_OPTIONS.map((opt) => {
        const role = getRole(opt.id as RoleType);
        return (
          <RoleAppointmentCard
            key={opt.id}
            roleLabel={opt.label}
            personId={role.personId}
            personName={role.personName}
            namedOnPermit={role.namedOnPermit}
            suggestedPersonIds={allSelectedPersonIds}
            readOnly={readOnly}
            onApplyPerson={(personId, personName) =>
              upsertRole(opt.id as RoleType, personId, personName, role.namedOnPermit)
            }
            onNamedOnPermitChange={(v) =>
              upsertRole(opt.id as RoleType, role.personId, role.personName, v)
            }
          />
        );
      })}

      {!readOnly ? (
        <Pressable style={styles.mockBtn} onPress={() => mockAssignCompetence(id)}>
          <Text style={styles.mockBtnText}>Mock assign</Text>
        </Pressable>
      ) : null}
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
    marginTop: 8,
  },
  mockBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },
});
