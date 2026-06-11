export type AssuranceType = 'PUBLIC' | 'PRIVE' | 'MUTUELLE';
export type AssuranceStatus = 'ACTIVE' | 'INACTIVE';

export interface Assurance {
  id: number;
  name: string;
  matricule: string;
  affiliation: string;
  type: AssuranceType;
  status: AssuranceStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface AssurancePayload {
  name: string;
  matricule: string;
  affiliation: string;
  type: AssuranceType;
  status: AssuranceStatus;
}
