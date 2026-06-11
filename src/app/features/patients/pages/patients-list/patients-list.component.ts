import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { PatientResponse } from '../../models/patient.model';
import { PatientService } from '../../services/patient.service';
import { NotificationService } from '../../../../shared/notifications/notification.service';

@Component({
  selector: 'app-patients-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './patients-list.component.html',
})
export class PatientsListComponent implements OnInit {
  Math = Math;

  search = '';
  filterSex = '';
  filterStatus = '';

  activePage = 1;
  perPage = 10;

  showDeleteConfirm = false;
  patientToDelete: PatientResponse | null = null;

  sexOptions = ['Femme', 'Homme'];

  statusOptions = ['Actif', 'Hospitalisé', 'Sorti', 'Inactif'];

  patients: PatientResponse[] = [];
  loading = false;

  constructor(
    private router: Router,
    private patientService: PatientService,
    private notify: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadPatients();
  }

  loadPatients() {
    this.loading = true;
    this.patientService.getAll().subscribe({
      next: patients => {
        console.debug('Patients loaded:', patients);
        this.patients = patients;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
        this.notify.error('Impossible de charger la liste des patients.');
      }
    });
  }

  get filteredPatients() {
    return this.patients.filter(patient => {
      const searchLower = this.search.trim().toLowerCase();
      const insuranceName = typeof patient.insurance === 'object' && patient.insurance?.name
        ? patient.insurance.name
        : patient.insuranceName ?? '';

      const matchesSearch =
        !searchLower ||
        `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(searchLower) ||
        (patient.patientCode ?? '').toLowerCase().includes(searchLower) ||
        (patient.phone ?? '').toLowerCase().includes(searchLower) ||
        (patient.cityName ?? '').toLowerCase().includes(searchLower) ||
        (patient.cin ?? '').toLowerCase().includes(searchLower) ||
        insuranceName.toLowerCase().includes(searchLower);

      const matchesSex = !this.filterSex || this.normalizeSex(patient.sex) === this.normalizeSex(this.filterSex);
      const matchesStatus = !this.filterStatus || this.getStatusLabel(patient.status) === this.filterStatus;

      return matchesSearch && matchesSex && matchesStatus;
    });
  }

  get paginatedPatients() {
    const start = (this.activePage - 1) * this.perPage;
    const end = start + this.perPage;
    return this.filteredPatients.slice(start, end);
  }

  get totalPages() {
    return Math.max(1, Math.ceil(this.filteredPatients.length / this.perPage));
  }

  get activePatientsCount() {
    return this.patients.filter(patient => this.getStatusLabel(patient.status) === 'Actif').length;
  }

  confirmDelete(patient: PatientResponse) {
    this.patientToDelete = patient;
    this.showDeleteConfirm = true;
  }

  cancelDelete() {
    this.showDeleteConfirm = false;
    this.patientToDelete = null;
  }

  deletePatient() {
    if (!this.patientToDelete) {
      return;
    }

    this.patientService.delete(this.patientToDelete.id).subscribe({
      next: () => {
        this.patients = this.patients.filter(p => p.id !== this.patientToDelete!.id);
        this.cancelDelete();
        this.notify.success('Patient supprimé avec succès.');
      },
      error: () => {
        this.notify.error('Impossible de supprimer le patient.');
      }
    });
  }

  formatDate(dateString: string) {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('fr-FR');
  }

  computeAge(dateString?: string) {
    if (!dateString) return '-';

    const birthDate = new Date(dateString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age -= 1;
    }

    return age;
  }

  normalizeSex(sex: string) {
    const value = (sex || '').trim().toUpperCase();

    if (value === 'M' || value === 'HOMME' || value === 'MASCULIN' || value === 'MALE') {
      return 'M';
    }

    if (value === 'F' || value === 'FEMME' || value === 'FEMININ' || value === 'FÉMININ' || value === 'FEMALE') {
      return 'F';
    }

    return value;
  }

  mapSex(sex: string) {
    const normalized = this.normalizeSex(sex);
    if (normalized === 'M') return 'Homme';
    if (normalized === 'F') return 'Femme';
    return sex;
  }

  getStatusLabel(status: string) {
    switch (status) {
      case 'ACTIVE':
        return 'Actif';
      case 'INACTIVE':
        return 'Inactif';
      case 'HOSPITALIZED':
        return 'Hospitalisé';
      case 'DISCHARGED':
        return 'Sorti';
      default:
        return status;
    }
  }

  getStatusBadgeClass(status: string) {
    switch (this.getStatusLabel(status)) {
      case 'Actif':
        return 'bg-green-100 text-green-800';
      case 'Inactif':
        return 'bg-red-100 text-red-800';
      case 'Hospitalisé':
        return 'bg-yellow-100 text-yellow-800';
      case 'Sorti':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusBadgeText(status: string) {
    switch (this.getStatusLabel(status)) {
      case 'Actif':
        return '🟢 Actif';
      case 'Inactif':
        return '🔴 Inactif';
      case 'Hospitalisé':
        return '🟡 Hospitalisé';
      case 'Sorti':
        return '🔵 Sorti';
      default:
        return this.getStatusLabel(status);
    }
  }

  goToAdd() {
    this.router.navigate(['/patients/add']);
  }

  goToDetail(id: number) {
    this.router.navigate(['/patients', id]);
  }

  goToEdit(id: number) {
    this.router.navigate(['/patients', id, 'edit']);
  }
}
