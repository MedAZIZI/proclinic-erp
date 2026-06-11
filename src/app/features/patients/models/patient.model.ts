export interface PatientRequest {
  firstName: string;
  lastName: string;
  sex: 'M' | 'F';
  dateOfBirth: string;
  phone: string;
  email: string;
  address: string;
  cityId: number;
  professionId: number;
  insuranceId: number;
}

export interface InsuranceResponse {
  id: number;
  name: string;
  matricule: string;
  affiliation?: string;
  type: string;
  status: string;
}

export interface MedicalRecordResponse {
  medicalRecordCode: string;
  medicalHistory: string;
  allergies: string;
  bloodGroup: string;
}

export interface PatientResponse {
  id: number;
  patientCode: string;
  firstName: string;
  lastName: string;
  sex: 'M' | 'F' | string;
  dateOfBirth: string;
  phone: string;
  email: string;
  address?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'HOSPITALIZED' | 'DISCHARGED' | string;
  cityName: string;
  professionName: string;
  insurance?: InsuranceResponse;
  insuranceName?: string;
  cin?: string;
  createdAt?: string;
  medicalRecord?: MedicalRecordResponse | string;
  age?: number;
  treatingDoctor?: string;
  adherentNumber?: string;
  affiliation?: string;
  relationship?: string;
  som?: string;
  medicalHistory?: string;
  chronicDiseases?: string;
  allergies?: string;
  bloodGroup?: string;
  consultations?: any[];
  hospitalizations?: any[];
}
