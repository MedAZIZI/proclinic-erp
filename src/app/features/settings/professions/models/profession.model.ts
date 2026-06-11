export interface Profession {
  id: number;
  name: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export type ProfessionPayload = Omit<Profession, 'id'>;
