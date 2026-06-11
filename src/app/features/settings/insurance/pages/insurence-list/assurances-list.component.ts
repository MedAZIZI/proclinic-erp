import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

import { AssurancesService } from '../../assurances.services';
import { Assurance, AssurancePayload, AssuranceStatus, AssuranceType } from '../../models/assurance.model';

@Component({
  selector: 'app-assurances-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assurances-list.component.html'
})
export class AssurancesListComponent implements OnInit {
  assurances: Assurance[] = [];
  search = '';
  statusFilter: '' | AssuranceStatus = '';
  loading = false;
  saving = false;
  message = '';
  error = '';

  page = 1;
  pageSize = 10;

  showModal = false;
  editMode = false;
  selectedAssurance: Assurance | null = null;

  constructor(
    private assurancesService: AssurancesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAssurances();
  }

  loadAssurances(): void {
    this.loading = true;
    this.error = '';

    this.assurancesService.getAll().pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: assurances => {
        this.assurances = assurances;
      },
      error: () => {
        this.error = 'Impossible de charger les assurances. Verifiez que le backend est demarre.';
      }
    });
  }

  get filtered(): Assurance[] {
    const query = this.search.toLowerCase().trim();

    return this.assurances.filter(assurance =>
      (!this.statusFilter || assurance.status === this.statusFilter) &&
      (!query ||
        assurance.name.toLowerCase().includes(query) ||
        assurance.matricule.toLowerCase().includes(query) ||
        assurance.affiliation.toLowerCase().includes(query) ||
        this.getTypeLabel(assurance.type).toLowerCase().includes(query) ||
        this.getStatusLabel(assurance.status).toLowerCase().includes(query))
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }

  get paginated(): Assurance[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  next(): void {
    if (this.page < this.totalPages) this.page++;
  }

  prev(): void {
    if (this.page > 1) this.page--;
  }

  goTo(page: number): void {
    this.page = page;
  }

  openCreateModal(): void {
    this.editMode = false;
    this.selectedAssurance = {
      id: 0,
      name: '',
      matricule: '',
      affiliation: '',
      type: 'PUBLIC',
      status: 'ACTIVE'
    };
    this.message = '';
    this.error = '';
    this.showModal = true;
  }

  openEditModal(assurance: Assurance): void {
    this.editMode = true;
    this.selectedAssurance = { ...assurance };
    this.message = '';
    this.error = '';
    this.showModal = true;
  }

  save(): void {
    if (!this.selectedAssurance) return;

    const payload = this.toPayload(this.selectedAssurance);
    this.saving = true;
    this.error = '';
    this.message = '';

    if (this.editMode) {
      this.assurancesService.update(this.selectedAssurance.id, payload).pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: assurance => {
          this.assurances = this.assurances.map(item =>
            item.id === assurance.id ? assurance : item
          );
          this.message = 'Assurance modifiee avec succes.';
          this.closeModal();
        },
        error: () => {
          this.error = 'Modification impossible. Verifiez les informations saisies.';
        }
      });
      return;
    }

    this.assurancesService.create(payload).pipe(
      finalize(() => {
        this.saving = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: assurance => {
        this.assurances = [assurance, ...this.assurances];
        this.page = 1;
        this.message = 'Assurance ajoutee avec succes.';
        this.closeModal();
      },
      error: () => {
        this.error = 'Creation impossible. Le matricule existe peut-etre deja.';
      }
    });
  }

  delete(id: number): void {
    this.error = '';
    this.message = '';

    this.assurancesService.delete(id).pipe(
      finalize(() => {
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: () => {
        this.assurances = this.assurances.map(assurance =>
          assurance.id === id
            ? { ...assurance, status: 'INACTIVE' }
            : assurance
        );
        this.message = 'Assurance desactivee avec succes.';
      },
      error: () => {
        this.error = 'Desactivation impossible. Reessayez dans un instant.';
      }
    });
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedAssurance = null;
  }

  getTypeLabel(type: AssuranceType): string {
    switch (type) {
      case 'PUBLIC':
        return 'Public';
      case 'PRIVE':
        return 'Prive';
      case 'MUTUELLE':
        return 'Mutuelle';
      default:
        return type;
    }
  }

  getStatusLabel(status: AssuranceStatus): string {
    return status === 'ACTIVE' ? 'Active' : 'Inactive';
  }

  private toPayload(assurance: Assurance): AssurancePayload {
    return {
      name: assurance.name,
      matricule: assurance.matricule,
      affiliation: assurance.affiliation,
      type: assurance.type,
      status: assurance.status
    };
  }
}
