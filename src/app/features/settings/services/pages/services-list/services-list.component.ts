import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

import { ClinicService } from '../../models/service.model';
import { ServicesService } from '../../services.service';

@Component({
  selector: 'app-services-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './services-list.component.html'
})
export class ServicesListComponent implements OnInit {

  services: ClinicService[] = [];

  search = '';
  loading = false;
  errorMessage = '';
  modalErrorMessage = '';

  // PAGINATION
  page = 1;
  pageSize = 10;

  // MODAL
  showModal = false;
  showDeleteConfirm = false;
  isEditMode = false;
  isSaving = false;
  deletingId: number | null = null;

  selectedService: ClinicService = this.getEmptyService();
  serviceToDelete: ClinicService | null = null;

  constructor(
    private servicesService: ServicesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadServices();
  }

  loadServices(): void {
    this.loading = true;
    this.errorMessage = '';

    this.servicesService.getAll().pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: services => {
        this.services = services;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les services.';
      }
    });
  }

  // SEARCH
  get filteredServices(): ClinicService[] {
    const search = this.search.toLowerCase();

    return this.services.filter(s =>
      (s.name ?? '').toLowerCase().includes(search) ||
      (s.description ?? '').toLowerCase().includes(search)
    );
  }

  // PAGINATION
  get totalPages(): number {
    return Math.ceil(this.filteredServices.length / this.pageSize);
  }

  get paginatedServices(): ClinicService[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredServices.slice(start, start + this.pageSize);
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
    }
  }

  // MODAL CREATE
  openCreateModal() {
    this.isEditMode = false;
    this.selectedService = this.getEmptyService();
    this.modalErrorMessage = '';
    this.showModal = true;
  }

  // MODAL EDIT
  openEditModal(service: ClinicService) {
    this.isEditMode = true;
    this.selectedService = { ...service };
    this.modalErrorMessage = '';
    this.showModal = true;
  }

  // SAVE
  saveService() {
    this.isSaving = true;
    this.errorMessage = '';
    this.modalErrorMessage = '';

    const payload = {
      name: this.selectedService.name.trim(),
      description: (this.selectedService.description ?? '').trim(),
      status: this.selectedService.status
    };

    if (!payload.name) {
      this.modalErrorMessage = 'Le nom du service est obligatoire.';
      this.isSaving = false;
      return;
    }

    if (this.isEditMode) {
      this.servicesService.update(this.selectedService.id, payload).pipe(
        finalize(() => {
          this.isSaving = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: service => {
          this.services = this.services.map(s =>
            s.id === service.id ? service : s
          );
          this.closeModal();
        },
        error: () => {
          this.modalErrorMessage = 'Impossible de modifier le service.';
        }
      });
    } else {
      this.servicesService.create(payload).pipe(
        finalize(() => {
          this.isSaving = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: service => {
          this.services = [service, ...this.services];
          this.closeModal();
        },
        error: () => {
          this.modalErrorMessage = 'Impossible de creer le service.';
        }
      });
    }
  }

  // DELETE
  openDeleteConfirm(service: ClinicService) {
    this.serviceToDelete = service;
    this.showDeleteConfirm = true;
    this.errorMessage = '';
  }

  cancelDelete() {
    if (this.deletingId !== null) return;

    this.showDeleteConfirm = false;
    this.serviceToDelete = null;
  }

  confirmDeleteService() {
    if (!this.serviceToDelete) return;

    const id = this.serviceToDelete.id;

    this.deletingId = id;
    this.errorMessage = '';

    this.servicesService.delete(id).pipe(
      finalize(() => {
        this.deletingId = null;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: () => {
        this.services = this.services.filter(s => s.id !== id);
        this.showDeleteConfirm = false;
        this.serviceToDelete = null;
      },
      error: () => {
        this.errorMessage = 'Impossible de supprimer le service.';
      }
    });
  }

  // CLOSE
  closeModal() {
    this.showModal = false;
    this.isSaving = false;
    this.modalErrorMessage = '';
  }

  // EMPTY MODEL
  getEmptyService(): ClinicService {
    return {
      id: 0,
      name: '',
      description: '',
      status: 'ACTIVE'
    };
  }

}
