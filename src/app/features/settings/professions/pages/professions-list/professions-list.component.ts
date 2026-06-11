import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

import { Profession } from '../../models/profession.model';
import { ProfessionsService } from '../../professions.service';

@Component({
  selector: 'app-professions-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './professions-list.component.html'
})
export class ProfessionsListComponent implements OnInit {

  professions: Profession[] = [];

  search = '';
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

  selectedProfession: Profession = this.emptyProfession();
  professionToDelete: Profession | null = null;

  constructor(
    private professionsService: ProfessionsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfessions();
  }

  loadProfessions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.professionsService.getAll().pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: professions => {
        this.professions = professions;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les professions.';
      }
    });
  }

  get filteredProfessions(): Profession[] {
    const search = this.search.toLowerCase();

    return this.professions.filter(p =>
      (p.name ?? '').toLowerCase().includes(search)
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filteredProfessions.length / this.pageSize);
  }

  get paginatedProfessions(): Profession[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredProfessions.slice(start, start + this.pageSize);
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
    this.selectedProfession = this.emptyProfession();
    this.modalErrorMessage = '';
    this.showModal = true;
  }

  openEditModal(profession: Profession): void {
    this.isEditMode = true;
    this.selectedProfession = { ...profession };
    this.modalErrorMessage = '';
    this.showModal = true;
  }

  saveProfession(): void {
    this.isSaving = true;
    this.errorMessage = '';
    this.modalErrorMessage = '';

    const payload = {
      name: this.selectedProfession.name.trim(),
      status: this.selectedProfession.status
    };

    if (!payload.name) {
      this.modalErrorMessage = 'Le nom de la profession est obligatoire.';
      this.isSaving = false;
      return;
    }

    if (this.isEditMode) {
      this.professionsService.update(this.selectedProfession.id, payload).pipe(
        finalize(() => {
          this.isSaving = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: profession => {
          this.professions = this.professions.map(p =>
            p.id === profession.id ? profession : p
          );
          this.closeModal();
        },
        error: () => {
          this.modalErrorMessage = 'Impossible de modifier la profession.';
        }
      });
    } else {
      this.professionsService.create(payload).pipe(
        finalize(() => {
          this.isSaving = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: profession => {
          this.professions = [profession, ...this.professions];
          this.closeModal();
        },
        error: () => {
          this.modalErrorMessage = 'Impossible de creer la profession.';
        }
      });
    }
  }

  openDeleteConfirm(profession: Profession): void {
    this.professionToDelete = profession;
    this.showDeleteConfirm = true;
    this.errorMessage = '';
  }

  cancelDelete(): void {
    if (this.deletingId !== null) return;

    this.showDeleteConfirm = false;
    this.professionToDelete = null;
  }

  confirmDeleteProfession(): void {
    if (!this.professionToDelete) return;

    const id = this.professionToDelete.id;

    this.deletingId = id;
    this.errorMessage = '';

    this.professionsService.delete(id).pipe(
      finalize(() => {
        this.deletingId = null;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: () => {
        this.professions = this.professions.filter(p => p.id !== id);
        this.showDeleteConfirm = false;
        this.professionToDelete = null;
      },
      error: () => {
        this.errorMessage = 'Impossible de supprimer la profession.';
      }
    });
  }

  closeModal(): void {
    this.showModal = false;
    this.isSaving = false;
    this.modalErrorMessage = '';
  }

  emptyProfession(): Profession {
    return {
      id: 0,
      name: '',
      status: 'ACTIVE'
    };
  }
}
