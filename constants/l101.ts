import type { DocumentType } from '../types';

export const L101_TITLE = 'HSE L101 — Safe work in confined spaces (2014)';

export interface L101Section {
  id: string;
  title: string;
  paragraph: string;
  page: number;
  stepIds: string[];
}

export const L101_SECTIONS: L101Section[] = [
  {
    id: 'figure-1',
    title: 'Figure 1 — Is the area a confined space?',
    paragraph: 'Guidance 1, page 9',
    page: 9,
    stepIds: ['scope', 'scope-entry'],
  },
  {
    id: 'reg-4-prevent-entry',
    title: 'Regulation 4 — Preventing the need for entry',
    paragraph: 'Para 70–72, page 21',
    page: 21,
    stepIds: ['scope-entry'],
  },
  {
    id: 'risk-assessment',
    title: 'Risk assessment factors',
    paragraph: 'Paras 17–20, pages 17–20',
    page: 17,
    stepIds: ['classification'],
  },
  {
    id: 'safe-system-of-work',
    title: 'Written safe system of work',
    paragraph: 'Para 80, page 24',
    page: 24,
    stepIds: ['documents'],
  },
  {
    id: 'permit-elements',
    title: 'Permit-to-work elements (a–t)',
    paragraph: 'Para 82, pages 24–25',
    page: 24,
    stepIds: ['documents', 'setup'],
  },
  {
    id: 'competence-supervision',
    title: 'Supervision and competence',
    paragraph: 'Paras 82–85, pages 25–26',
    page: 25,
    stepIds: ['competence'],
  },
  {
    id: 'permit-authorisation',
    title: 'Permit-to-work procedure',
    paragraph: 'Paras 138–140, pages 32–33',
    page: 32,
    stepIds: ['hold-rams', 'hold-entry', 'close'],
  },
  {
    id: 'gas-testing',
    title: 'Testing / monitoring the atmosphere',
    paragraph: 'Paras 89–98, pages 26–27',
    page: 26,
    stepIds: ['setup', 'entry'],
  },
  {
    id: 'emergency-arrangements',
    title: 'Regulation 5 — Emergency arrangements',
    paragraph: 'Para 147, page 34',
    page: 34,
    stepIds: ['entry', 'rescue-confirmation', 'close'],
  },
];

export function getL101SectionsForStep(stepId: string): L101Section[] {
  return L101_SECTIONS.filter((s) => s.stepIds.includes(stepId));
}

export interface L101PermitElement {
  id: string;
  letter: string;
  label: string;
  documentTypes: DocumentType[];
}

export const L101_PERMIT_ELEMENTS: L101PermitElement[] = [
  {
    id: 'supervision',
    letter: 'a',
    label: 'Supervision',
    documentTypes: ['confined-space-permit-to-work-proposal', 'task-specific-itp'],
  },
  {
    id: 'competence',
    letter: 'b',
    label: 'Competence for confined spaces working',
    documentTypes: ['training-certificates', 'competence-matrix'],
  },
  {
    id: 'communications',
    letter: 'c',
    label: 'Communications',
    documentTypes: ['communication-plan'],
  },
  {
    id: 'atmosphere-testing',
    letter: 'd',
    label: 'Testing / monitoring the atmosphere',
    documentTypes: ['gas-monitoring-plan', 'gas-monitor-bump-test-and-calibration-records'],
  },
  {
    id: 'ventilation',
    letter: 'f',
    label: 'Ventilation',
    documentTypes: ['ventilation-plan'],
  },
  {
    id: 'isolation',
    letter: 'h',
    label: 'Isolation from gases, liquids and flowing materials',
    documentTypes: ['isolation-plan', 'lock-off-tag-off-procedure'],
  },
  {
    id: 'mechanical-electrical',
    letter: 'i',
    label: 'Isolation from mechanical and electrical equipment',
    documentTypes: ['lock-off-tag-off-procedure', 'isolation-plan'],
  },
  {
    id: 'equipment-ppe',
    letter: 'j–k',
    label: 'Equipment, PPE and RPE',
    documentTypes: ['ppe-register', 'harness-and-fall-arrest-inspection-records', 'equipment-calibration-certificates'],
  },
  {
    id: 'access-egress',
    letter: 'n',
    label: 'Access and egress',
    documentTypes: ['access-and-egress-plan', 'lifting-plan'],
  },
  {
    id: 'fire-lighting',
    letter: 'o–p',
    label: 'Fire prevention and lighting',
    documentTypes: ['lighting-plan', 'hot-works-permit-proposal'],
  },
  {
    id: 'emergency-rescue',
    letter: 's',
    label: 'Emergencies and rescue',
    documentTypes: ['emergency-rescue-plan', 'rescue-equipment-inspection-certificates', 'welfare-and-first-aid-arrangements'],
  },
  {
    id: 'ssow-core',
    letter: '—',
    label: 'Core safe system of work documents',
    documentTypes: [
      'confined-space-risk-assessment',
      'method-statement',
      'safe-system-of-work',
      'confined-space-entry-procedure',
      'coshh-assessments',
      'dsear-assessment',
      'inspection-checklists',
      'insurance-details',
    ],
  },
];

export function getPermitElementForDocument(docType: DocumentType): L101PermitElement | undefined {
  return L101_PERMIT_ELEMENTS.find((el) => el.documentTypes.includes(docType));
}
