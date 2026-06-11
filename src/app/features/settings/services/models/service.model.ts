export interface ClinicService {
  id: number;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export type ClinicServicePayload = Omit<ClinicService, 'id'>;
