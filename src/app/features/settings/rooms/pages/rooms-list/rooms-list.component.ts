import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import roomsData from './rooms.json';
import { Room, RoomStatus, RoomType } from '../../models/room.model';

@Component({
  selector: 'app-rooms-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rooms-list.component.html'
})
export class RoomsListComponent implements OnInit {
  Math = Math;

  rooms: Room[] = [];
  search = '';
  typeFilter = '';
  page = 1;
  pageSize = 10;

  showModal = false;
  editMode = false;
  selectedRoom: Room | null = null;

  roomTypes: RoomType[] = ['Standard', 'VIP', 'Intensive Care', 'Reanimation', 'Neonatal'];
  statuses: RoomStatus[] = ['Available', 'Occupied', 'Maintenance'];

  ngOnInit(): void {
    this.rooms = roomsData as Room[];
  }

  get filtered(): Room[] {
    const query = this.search.toLowerCase().trim();

    return this.rooms.filter(room => {
      const matchesSearch =
        !query ||
        room.roomNumber.toLowerCase().includes(query) ||
        room.type.toLowerCase().includes(query);

      const matchesType = !this.typeFilter || room.type === this.typeFilter;

      return matchesSearch && matchesType;
    });
  }

  get paginated(): Room[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }

  get availableCount(): number {
    return this.rooms.filter(room => room.status === 'Available').length;
  }

  get occupiedCount(): number {
    return this.rooms.filter(room => room.status === 'Occupied').length;
  }

  get maintenanceCount(): number {
    return this.rooms.filter(room => room.status === 'Maintenance').length;
  }

  get pageStart(): number {
    return this.filtered.length ? (this.page - 1) * this.pageSize + 1 : 0;
  }

  get pageEnd(): number {
    return Math.min(this.page * this.pageSize, this.filtered.length);
  }

  next(): void {
    if (this.page < this.totalPages) this.page++;
  }

  prev(): void {
    if (this.page > 1) this.page--;
  }

  openCreateModal(): void {
    this.editMode = false;
    this.selectedRoom = {
      id: 0,
      roomNumber: '',
      type: 'Standard',
      floor: 1,
      capacity: 1,
      occupiedBeds: 0,
      status: 'Available',
      pricePerDay: 650
    };
    this.showModal = true;
  }

  openEditModal(room: Room): void {
    this.editMode = true;
    this.selectedRoom = { ...room };
    this.showModal = true;
  }

  save(): void {
    if (!this.selectedRoom) return;

    this.selectedRoom.capacity = Number(this.selectedRoom.capacity);
    this.selectedRoom.occupiedBeds = Number(this.selectedRoom.occupiedBeds);
    this.selectedRoom.floor = Number(this.selectedRoom.floor);
    this.selectedRoom.pricePerDay = Number(this.selectedRoom.pricePerDay);

    if (this.editMode) {
      const index = this.rooms.findIndex(room => room.id === this.selectedRoom!.id);
      if (index !== -1) this.rooms[index] = this.selectedRoom;
    } else {
      this.selectedRoom.id = this.getNextId();
      this.rooms = [this.selectedRoom, ...this.rooms];
      this.page = 1;
    }

    this.closeModal();
  }

  delete(id: number): void {
    this.rooms = this.rooms.filter(room => room.id !== id);
    if (this.page > this.totalPages) this.page = this.totalPages;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedRoom = null;
  }

  formatAmount(amount: number): string {
    return `${amount.toLocaleString('fr-FR')} DH`;
  }

  getStatusClass(status: RoomStatus): string {
    switch (status) {
      case 'Available':
        return 'bg-green-100 text-green-700';
      case 'Occupied':
        return 'bg-red-100 text-red-700';
      case 'Maintenance':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  }

  private getNextId(): number {
    return Math.max(0, ...this.rooms.map(room => room.id)) + 1;
  }
}
