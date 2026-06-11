import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HospitalizationService } from '../../../hospitalizations/services/hospitalization.service';
import { HospitalizationStatusBadgeComponent } from '../../../hospitalizations/components/hospitalization-status-badge/hospitalization-status-badge.component';
import { PatientService } from '../../services/patient.service';
import { PatientResponse } from '../../models/patient.model';
import { NotificationService } from '../../../../shared/notifications/notification.service';

type TabType =
  | 'general'
  | 'medical'
  | 'history'
  | 'hospitalizations'
  | 'acts'
  | 'prescriptions'
  | 'documents'
  | 'observations'
  | 'vitals'
  | 'insurance'
  | 'antecedents';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, HospitalizationStatusBadgeComponent],
  templateUrl: './patient-detail.component.html'
})
export class PatientDetailComponent implements OnInit {
  hospitalSearch: string = '';
  activeTab: TabType = 'general';

  searchHosp = '';
  filterDate = '';
  loading = true;

  hospitalizations: any[] = [];

  patient: any = {
    id: 0,
    firstName: '',
    lastName: '',
    sex: '',
    dateOfBirth: '',
    phone: '',
    email: '',
    address: '',
    cityName: '',
    professionName: '',
    insurance: {
      id: 0,
      name: '',
      matricule: '',
      affiliation: '',
      type: '',
      status: ''
    },
    patientCode: '',
    status: 'ACTIVE',
    treatingDoctor: '',
    medicalRecord: {
      medicalRecordCode: '',
      medicalHistory: '',
      allergies: '',
      bloodGroup: ''
    },
    adherentNumber: '',
    affiliation: '',
    relationship: '',
    som: '',
    medicalHistory: '',
    chronicDiseases: '',
    allergies: '',
    bloodGroup: '',
    consultations: [],
    hospitalizations: []
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private hospitalizationService: HospitalizationService,
    private notify: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id || Number.isNaN(id)) {
      this.router.navigate(['/patients']);
      return;
    }

    this.patientService.getById(id).subscribe({
      next: patient => {
        console.debug('Patient detail loaded:', patient);
        this.patient = this.normalizePatient(patient);
        // load hospitalisations for this patient
        this.hospitalizationService.getByPatientId(this.patient.id).subscribe({
          next: hs => {
            this.hospitalizations = hs || [];
            this.loading = false;
            this.cdr.detectChanges();
          },
          error: () => {
            this.hospitalizations = [];
            this.loading = false;
            this.cdr.detectChanges();
          }
        });
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        console.error(error);
        this.loading = false;
        this.cdr.detectChanges();
        this.notify.error('Patient introuvable.');
        this.router.navigate(['/patients']);
      }
    });
  }

  setTab(tab: TabType) {
    this.activeTab = tab;
  }

  goBack() {
    history.back();
  }

  normalizePatient(patient: PatientResponse) {
    const insurance = patient.insurance ?? {
      id: 0,
      name: patient.insuranceName ?? '',
      matricule: patient.adherentNumber ?? '',
      affiliation: patient.affiliation ?? '',
      type: '',
      status: ''
    };

    const medicalRecord = typeof patient.medicalRecord === 'object' && patient.medicalRecord
      ? patient.medicalRecord
      : {
          medicalRecordCode: '',
          medicalHistory: patient.medicalHistory ?? '',
          allergies: patient.allergies ?? '',
          bloodGroup: patient.bloodGroup ?? ''
        };

    return {
      ...patient,
      patientId: patient.patientCode,
      city: patient.cityName,
      profession: patient.professionName,
      insurance,
      insuranceName: insurance.name,
      insuranceMatricule: insurance.matricule,
      insuranceAffiliation: insurance.affiliation ?? patient.affiliation ?? '',
      insuranceType: insurance.type,
      insuranceStatus: insurance.status,
      medicalRecord: medicalRecord.medicalRecordCode || patient.patientCode,
      medicalRecordCode: medicalRecord.medicalRecordCode,
      medicalHistory: medicalRecord.medicalHistory ?? patient.medicalHistory ?? '',
      allergies: medicalRecord.allergies ?? patient.allergies ?? '',
      bloodGroup: medicalRecord.bloodGroup ?? patient.bloodGroup ?? '',
      treatingDoctor: patient['treatingDoctor'] ?? '',
      adherentNumber: patient['adherentNumber'] ?? '',
      affiliation: insurance.affiliation ?? patient['affiliation'] ?? '',
      relationship: patient['relationship'] ?? '',
      som: patient['som'] ?? '',
      chronicDiseases: patient['chronicDiseases'] ?? '',
      consultations: patient['consultations'] ?? [],
      hospitalizations: patient['hospitalizations'] ?? []
    };
  }

  formatDate(date: string) {
    if (!date) {
      return '';
    }
    return new Date(date).toLocaleDateString('fr-FR');
  }

  getStatusClass(status: string) {
    switch (this.getStatusLabel(status)) {
      case 'Actif': return 'bg-green-100 text-green-700';
      case 'Hospitalisé': return 'bg-yellow-100 text-yellow-700';
      case 'Sorti': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  getStatusLabel(status: string) {
    switch (status) {
      case 'ACTIVE': return 'Actif';
      case 'INACTIVE': return 'Inactif';
      case 'HOSPITALIZED': return 'Hospitalisé';
      case 'DISCHARGED': return 'Sorti';
      default: return status;
    }
  }

  get filteredHospitals() {
    return this.hospitalizations.filter((h: any) => {
      const matchSearch =
        !this.searchHosp ||
        h.reason?.toLowerCase().includes(this.searchHosp.toLowerCase()) ||
        h.doctor?.toLowerCase().includes(this.searchHosp.toLowerCase());

      const matchDate = !this.filterDate || h.admissionDate === this.filterDate;
      return matchSearch && matchDate;
    });
  }

  get filteredPatientHospitalizations() {
    return this.hospitalizations.filter(hospitalization => {
      const searchText = `${hospitalization.id} ${hospitalization.roomNumber ?? ''} ${hospitalization.status ?? ''}`.toLowerCase();
      return !this.hospitalSearch || searchText.includes(this.hospitalSearch.toLowerCase());
    });
  }

  formatAmount(amount: number) {
    return `${amount?.toLocaleString('fr-FR')} DH`;
  }

  goToHospitalizationDetail(id: number) {
    this.router.navigate(['/hospitalizations', id]);
  }

  addHospitalization() {
    this.router.navigate(['/hospitalizations/add'], {
      queryParams: { patientId: this.patient.id }
    });
  }

  editPatient() {
    if (!this.patient || !this.patient.id) return;
    this.router.navigate(['/patients', this.patient.id, 'edit']);
  }
}
