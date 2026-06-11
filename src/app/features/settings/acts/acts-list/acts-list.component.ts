import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import actsData from './acts.json';

interface MedicalAct {
  id: number;
  code: string;
  name: string;
  category: string;
  status: string;
}

@Component({
  selector: 'app-acts-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './acts-list.component.html'
})
export class ActsListComponent implements OnInit {

  acts: MedicalAct[] = [];

  search = '';

  // pagination
  page = 1;
  pageSize = 10;

  // modal state
  showModal = false;
  isEditMode = false;

  selectedAct: MedicalAct = this.emptyAct();

  ngOnInit(): void {
    this.acts = actsData as MedicalAct[];
  }

  // ======================
  // FACTORY EMPTY OBJECT
  // ======================
  emptyAct(): MedicalAct {
    return {
      id: 0,
      code: '',
      name: '',
      category: '',
      status: 'Actif'
    };
  }

  // ======================
  // FILTER
  // ======================
  get filteredActs(): MedicalAct[] {
    return this.acts.filter(a =>
      a.name.toLowerCase().includes(this.search.toLowerCase()) ||
      a.code.toLowerCase().includes(this.search.toLowerCase()) ||
      a.category.toLowerCase().includes(this.search.toLowerCase())
    );
  }

  // ======================
  // PAGINATION
  // ======================
  get totalPages(): number {
    return Math.ceil(this.filteredActs.length / this.pageSize);
  }

  get paginatedActs(): MedicalAct[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredActs.slice(start, start + this.pageSize);
  }

  nextPage() {
    if (this.page < this.totalPages) this.page++;
  }

  prevPage() {
    if (this.page > 1) this.page--;
  }

  goToPage(p: number) {
    this.page = p;
  }

  // ======================
  // MODAL ACTIONS
  // ======================
  openCreateModal() {
    this.isEditMode = false;
    this.selectedAct = this.emptyAct();
    this.showModal = true;
  }

  openEditModal(act: MedicalAct) {
    this.isEditMode = true;
    this.selectedAct = { ...act };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  // ======================
  // SAVE
  // ======================
  saveAct() {

    if (this.isEditMode) {
      const index = this.acts.findIndex(a => a.id === this.selectedAct.id);
      if (index !== -1) {
        this.acts[index] = { ...this.selectedAct };
      }
    } else {
      const newAct: MedicalAct = {
        ...this.selectedAct,
        id: this.acts.length + 1
      };
      this.acts.unshift(newAct);
    }

    this.closeModal();
  }

  // ======================
  // DELETE
  // ======================
  deleteAct(id: number) {
    this.acts = this.acts.filter(a => a.id !== id);
  }
}
