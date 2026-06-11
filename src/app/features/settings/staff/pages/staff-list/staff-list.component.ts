import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

import { Staff } from '../../models/staff.model';
import { StaffService } from '../../services/staff.service';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './staff-list.component.html'
})
export class StaffListComponent implements OnInit {

  staffList: Staff[] = [];

  search = '';
  roleFilter = '';
  loading = false;
  errorMessage = '';
  modalErrorMessage = '';

  page = 1;
  pageSize = 10;

  showModal = false;
  showDeleteConfirm = false;
  isEditMode = false;
  isSaving = false;
  deletingId: number | null = null;

  selectedStaff: Staff = this.createEmptyStaff();
  staffToDelete: Staff | null = null;

  constructor(
    private staffService: StaffService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadStaff();
  }

  createEmptyStaff(): Staff {
    return {
      id: 0,
      firstName: '',
      lastName: '',
      role: 'Doctor',
      specialty: '',
      phone: '',
      email: '',
      status: 'Active',
      userId: 1
    };
  }

  loadStaff(): void {
    this.loading = true;
    this.errorMessage = '';

    this.staffService.getAll().pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: staff => {
        this.staffList = staff;
      },
      error: error => {
        this.errorMessage = this.getErrorMessage(error, 'Impossible de charger le staff.');
      }
    });
  }

  get filteredStaff(): Staff[] {
    const search = this.search.toLowerCase();

    return this.staffList.filter(s => {
      const matchesSearch =
        (s.firstName ?? '').toLowerCase().includes(search) ||
        (s.lastName ?? '').toLowerCase().includes(search) ||
        (s.email ?? '').toLowerCase().includes(search) ||
        (s.phone ?? '').toLowerCase().includes(search) ||
        (s.specialty ?? '').toLowerCase().includes(search);

      const matchesRole =
        this.roleFilter ? s.role === this.roleFilter : true;

      return matchesSearch && matchesRole;
    });
  }

  get totalPages(): number {
    return Math.ceil(this.filteredStaff.length / this.pageSize);
  }

  get paginatedStaff(): Staff[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredStaff.slice(start, start + this.pageSize);
  }

  nextPage(): void {
    if (this.page < this.totalPages) this.page++;
  }

  prevPage(): void {
    if (this.page > 1) this.page--;
  }

  goToPage(p: number): void {
    this.page = p;
  }

  openCreateModal(): void {
    this.isEditMode = false;
    this.selectedStaff = this.createEmptyStaff();
    this.modalErrorMessage = '';
    this.showModal = true;
  }

  openEditModal(staff: Staff): void {
    this.isEditMode = true;
    this.selectedStaff = {
      ...this.createEmptyStaff(),
      ...staff,
      userId: staff.userId ?? 1
    };
    this.modalErrorMessage = '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.isSaving = false;
    this.modalErrorMessage = '';
  }

  saveStaff(): void {
    this.isSaving = true;
    this.errorMessage = '';
    this.modalErrorMessage = '';

    const payload = {
      firstName: this.selectedStaff.firstName.trim(),
      lastName: this.selectedStaff.lastName.trim(),
      phone: this.selectedStaff.phone.trim(),
      email: this.selectedStaff.email.trim(),
      specialty: (this.selectedStaff.specialty ?? '').trim(),
      status: this.selectedStaff.status,
      userId: Number(this.selectedStaff.userId)
    };

    const validationMessage = this.validatePayload(payload);
    if (validationMessage) {
      this.modalErrorMessage = validationMessage;
      this.isSaving = false;
      return;
    }

    if (this.isEditMode) {
      this.staffService.update(this.selectedStaff.id, payload).pipe(
        finalize(() => {
          this.isSaving = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: staff => {
          this.staffList = this.staffList.map(s =>
            s.id === staff.id ? staff : s
          );
          this.closeModal();
        },
        error: error => {
          this.modalErrorMessage = this.getErrorMessage(error, 'Impossible de modifier ce membre du staff.');
        }
      });
    } else {
      this.staffService.create(payload).pipe(
        finalize(() => {
          this.isSaving = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: staff => {
          this.staffList = [staff, ...this.staffList];
          this.closeModal();
        },
        error: error => {
          this.modalErrorMessage = this.getErrorMessage(error, 'Impossible de creer ce membre du staff.');
        }
      });
    }
  }

  openDeleteConfirm(staff: Staff): void {
    this.staffToDelete = staff;
    this.showDeleteConfirm = true;
    this.errorMessage = '';
  }

  cancelDelete(): void {
    if (this.deletingId !== null) return;

    this.showDeleteConfirm = false;
    this.staffToDelete = null;
  }

  confirmDeleteStaff(): void {
    if (!this.staffToDelete) return;

    const id = this.staffToDelete.id;

    this.deletingId = id;
    this.errorMessage = '';

    this.staffService.delete(id).pipe(
      finalize(() => {
        this.deletingId = null;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: () => {
        this.staffList = this.staffList.filter(s => s.id !== id);
        this.showDeleteConfirm = false;
        this.staffToDelete = null;
      },
      error: error => {
        this.errorMessage = this.getErrorMessage(error, 'Impossible de supprimer ce membre du staff.');
      }
    });
  }

  private validatePayload(payload: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    specialty: string;
    userId: number;
  }): string {
    if (!payload.firstName) return 'Le prenom est obligatoire.';
    if (!payload.lastName) return 'Le nom est obligatoire.';
    if (!payload.phone) return 'Le telephone est obligatoire.';
    if (!payload.email) return 'L email est obligatoire.';
    if (!payload.specialty) return 'La specialite est obligatoire.';
    if (!payload.userId || Number.isNaN(payload.userId)) return 'Le userId est obligatoire.';

    return '';
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (!(error instanceof HttpErrorResponse)) return fallback;

    const backendError = error.error;

    if (typeof backendError === 'string' && backendError.trim()) {
      return `${fallback} ${backendError}`;
    }

    if (backendError?.message) {
      return `${fallback} ${backendError.message}`;
    }

    if (backendError?.error) {
      return `${fallback} ${backendError.error}`;
    }

    if (backendError?.errors && typeof backendError.errors === 'object') {
      const validationMessages = Object.entries(backendError.errors)
        .map(([field, message]) => `${field}: ${message}`)
        .join(' | ');

      if (validationMessages) return `${fallback} ${validationMessages}`;
    }

    if (error.status === 0) return `${fallback} Serveur indisponible ou probleme CORS.`;
    if (error.status === 400) return `${fallback} Donnees invalides.`;
    if (error.status === 401) return `${fallback} Session expiree, reconnectez-vous.`;
    if (error.status === 403) return `${fallback} Acces refuse.`;
    if (error.status === 404) return `${fallback} Ressource introuvable.`;
    if (error.status >= 500) return `${fallback} Erreur serveur.`;

    return `${fallback} Code erreur: ${error.status}.`;
  }
}
