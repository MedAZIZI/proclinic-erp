import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Hospitalization, mapHospitalizationStatusFromBackend } from '../../models/hospitalization.model';
import { HospitalizationService } from '../../services/hospitalization.service';
import { HospitalizationStatusBadgeComponent } from '../../components/hospitalization-status-badge/hospitalization-status-badge.component';
import { HospitalizationSummaryCardComponent } from '../../components/hospitalization-summary-card/hospitalization-summary-card.component';
import { NotificationService } from '../../../../shared/notifications/notification.service';

@Component({
  selector: 'app-hospitalization-list',
  standalone: true,
  imports: [CommonModule, FormsModule, HospitalizationStatusBadgeComponent, HospitalizationSummaryCardComponent],
  templateUrl: './hospitalization-list.component.html'
})
export class HospitalizationListComponent implements OnInit {
  Math = Math;
  search = '';
  statusFilter = '';
  activePage = 1;
  perPage = 10;
  showDeleteConfirm = false;
  hospitalizationToDelete?: Hospitalization;

  hospitalizations: Hospitalization[] = [];
  statusOptions = ['Planifiee', 'En cours', 'Sortie', 'Annulee'];
  loading = false;

  constructor(
    private hospitalizationService: HospitalizationService,
    private router: Router,
    private notify: NotificationService,
    private cdr: ChangeDetectorRef
  ) {
    // initial empty, will be loaded in ngOnInit
  }

  ngOnInit(): void {
    this.loadList();
  }

  loadList() {
    this.loading = true;
    this.hospitalizationService.getAll().subscribe({
      next: data => {
        this.hospitalizations = (data || []).map(h => this.normalizeHospitalization(h));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
        this.notify.error('Impossible de charger la liste des hospitalisations depuis le serveur.');
      }
    });
  }

  private normalizeHospitalization(raw: Hospitalization): Hospitalization {
    return {
      ...raw,
      id: Number(raw?.id || 0),
      patientId: Number((raw as any)?.patientId || (raw as any)?.patient?.id || 0),
      patientName: raw.patientName || (raw as any)?.patient?.name || `${((raw as any)?.patient?.firstName || '').trim()} ${((raw as any)?.patient?.lastName || '').trim()}`.trim() || 'Inconnu',
      admissionDate: raw.admissionDate || (raw as any)?.admission_date || '',
      dischargeDate: raw.dischargeDate || (raw as any)?.discharge_date || '',
      roomNumber: raw.roomNumber || (raw as any)?.room || '',
      status: mapHospitalizationStatusFromBackend(raw.status || ''),
      acts: Array.isArray(raw.acts) ? raw.acts : [],
      billing: raw.billing || {
        hospitalizationAmount: 0,
        insuranceAmount: 0,
        patientAmount: 0,
        additionalAmount: 0
      }
    } as Hospitalization;
  }

  get filteredHospitalizations() {
    return this.hospitalizations.filter(hospitalization => {
      const searchText = `${hospitalization.id} ${hospitalization.patientName} ${hospitalization.roomNumber}`.toLowerCase();
      const matchesSearch = !this.search || searchText.includes(this.search.toLowerCase());
      const matchesStatus = !this.statusFilter || hospitalization.status === this.statusFilter;

      return matchesSearch && matchesStatus;
    });
  }

  get paginatedHospitalizations() {
    const start = (this.activePage - 1) * this.perPage;
    return this.filteredHospitalizations.slice(start, start + this.perPage);
  }

  get totalPages() {
    return Math.max(1, Math.ceil(this.filteredHospitalizations.length / this.perPage));
  }

  get activeCount() {
    return this.hospitalizations.filter(hospitalization => hospitalization.status === 'En cours').length;
  }

  get plannedCount() {
    return this.hospitalizations.filter(hospitalization => hospitalization.status === 'Planifiee').length;
  }

  get billingTotal() {
    return this.hospitalizations.reduce((total, hospitalization) => total + (hospitalization.billing?.hospitalizationAmount || 0), 0);
  }

  formatDate(date: string) {
    return date ? new Date(date).toLocaleDateString('fr-FR') : '-';
  }

  formatAmount(amount: number) {
    return `${amount.toLocaleString('fr-FR')} DH`;
  }

  goToAdd() {
    this.router.navigate(['/hospitalizations/add']);
  }

  goToDetail(id: number) {
    this.router.navigate(['/hospitalizations', id]);
  }

  goToEdit(id: number) {
    this.router.navigate(['/hospitalizations', id, 'edit']);
  }

  confirmDelete(hospitalization: Hospitalization) {
    this.hospitalizationToDelete = hospitalization;
    this.showDeleteConfirm = true;
  }

  cancelDelete() {
    this.hospitalizationToDelete = undefined;
    this.showDeleteConfirm = false;
  }

  deleteHospitalization() {
    if (!this.hospitalizationToDelete) return;

    this.hospitalizationService.delete(this.hospitalizationToDelete.id).subscribe({
      next: () => {
        this.hospitalizations = this.hospitalizations.filter(h => h.id !== this.hospitalizationToDelete?.id);
        this.cancelDelete();
        this.notify.success('Hospitalisation supprimée avec succès.');
      },
      error: () => {
        this.notify.error('Impossible de supprimer l\'hospitalisation.');
      }
    });
  }
}
