import { HospitalizationAct } from './hospitalization-act.model';
import { HospitalizationBilling } from './hospitalization-billing.model';

export type HospitalizationStatus = 'Planifiee' | 'En cours' | 'Sortie' | 'Annulee';
export type HospitalizationBackendStatus = 'PLANIFIEE' | 'EN_COURS' | 'SORTIE' | 'ANNULEE';

export function mapHospitalizationStatusFromBackend(status: string): HospitalizationStatus {
  const normalized = (status || '').toString().trim().toUpperCase().replace(/\s+/g, '_').replace(/É/g, 'E').replace(/È/g, 'E').replace(/Ê/g, 'E');

  switch (normalized) {
    case 'PLANIFIEE':
      return 'Planifiee';
    case 'EN_COURS':
    case 'ENCOURS':
      return 'En cours';
    case 'SORTIE':
      return 'Sortie';
    case 'ANNULEE':
      return 'Annulee';
    default:
      return 'Planifiee';
  }
}

export function mapHospitalizationStatusToBackend(status: HospitalizationStatus | string): HospitalizationBackendStatus {
  const normalized = (status || '').toString().trim();
  switch (normalized) {
    case 'Planifiee':
    case 'PLANIFIEE':
      return 'PLANIFIEE';
    case 'En cours':
    case 'EN_COURS':
    case 'EN COURS':
    case 'ENCOURS':
      return 'EN_COURS';
    case 'Sortie':
    case 'SORTIE':
      return 'SORTIE';
    case 'Annulee':
    case 'ANNULEE':
      return 'ANNULEE';
    default:
      return 'PLANIFIEE';
  }
}

export interface Hospitalization {
  id: number;
  patientId: number;
  admissionDate: string;
  dischargeDate: string;
  roomNumber: string;
  intensiveCareDays: number;
  reanimationDays: number;
  incubatorDays: number;
  status: HospitalizationStatus;
  acts: HospitalizationAct[];
  billing: HospitalizationBilling;
  patientName?: string;
  insurance?: string;
  treatingDoctor?: string;
  observations?: string;
  additionalAmount?: number;
}
