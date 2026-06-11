export type RoomStatus = 'Available' | 'Occupied' | 'Maintenance';

export type RoomType = 'Standard' | 'VIP' | 'Intensive Care' | 'Reanimation' | 'Neonatal';

export interface Room {
  id: number;
  roomNumber: string;
  type: RoomType;
  floor: number;
  capacity: number;
  occupiedBeds: number;
  status: RoomStatus;
  pricePerDay: number;
}
