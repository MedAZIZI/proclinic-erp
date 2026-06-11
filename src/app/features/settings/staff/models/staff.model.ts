export interface Staff {
  id: number;
  firstName: string;
  lastName: string;
  role?: 'Doctor' | 'Nurse' | 'Admin' | 'Secretary';
  specialty?: string;
  phone: string;
  email: string;
  status: 'Active' | 'Inactive';
  userId?: number;
  createdAt?: string;
}

export interface StaffPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  specialty: string;
  status: 'Active' | 'Inactive';
  userId: number;
}
