import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import { City } from '../../../settings/cities/models/city.model';
import { CityService } from '../../../settings/cities/services/city.service';
import { Profession } from '../../../settings/professions/models/profession.model';
import { ProfessionsService } from '../../../settings/professions/professions.service';
import { Assurance } from '../../../settings/insurance/models/assurance.model';
import { AssurancesService } from '../../../settings/insurance/assurances.services';
import { MedicalRecordResponse, PatientRequest, PatientResponse } from '../../models/patient.model';
import { PatientService } from '../../services/patient.service';
import { NotificationService } from '../../../../shared/notifications/notification.service';

type TabType = 'personal' | 'medical';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './patient-form.component.html',
})
export class PatientFormComponent implements OnInit {
  activeTab: TabType = 'personal';
  editingId: number | null = null;
  patient: PatientRequest & { cin?: string } = {
    firstName: '',
    lastName: '',
    cin: '',
    sex: 'M',
    dateOfBirth: '',
    phone: '',
    email: '',
    address: '',
    cityId: 0,
    professionId: 0,
    insuranceId: 0
  };

  medicalRecord: Partial<MedicalRecordResponse> = {
    medicalHistory: '',
    allergies: '',
    bloodGroup: '',
    medicalRecordCode: ''
  };

  cities: City[] = [];
  professions: Profession[] = [];
  insurances: Assurance[] = [];
  loading = true;
  saving = false;
  errorMessage = '';

  constructor(
    private router: Router,
    private patientService: PatientService,
    private cityService: CityService,
    private professionsService: ProfessionsService,
    private assurancesService: AssurancesService,
    private route: ActivatedRoute,
    private notify: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (!Number.isNaN(id)) {
        this.editingId = id;
        this.loadEditData(id);
        return;
      }
    }

    this.loadLookupData();
  }

  private loadEditData(id: number) {
    this.loading = true;

    forkJoin({
      cities: this.cityService.getAll(),
      professions: this.professionsService.getAll(),
      insurances: this.assurancesService.getAll(),
      patient: this.patientService.getById(id)
    }).subscribe({
      next: ({ cities, professions, insurances, patient }) => {
        this.cities = cities;
        this.professions = professions;
        this.insurances = insurances;
        this.applyPatientForEdit(patient);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Impossible de charger les donnees du patient pour edition.';
        this.notify.error('Impossible de charger le patient pour édition.');
        this.cdr.detectChanges();
      }
    });
  }

  private applyPatientForEdit(p: PatientResponse) {
    const anyP: any = p;
    const cityId = anyP.cityId
      ?? this.cities.find(c => c.name === anyP.cityName)?.id
      ?? 0;
    const professionId = anyP.professionId
      ?? this.professions.find(r => r.name === anyP.professionName)?.id
      ?? 0;
    const insuranceId = anyP.insuranceId
      ?? anyP.insurance?.id
      ?? this.insurances.find(i => i.name === anyP.insuranceName)?.id
      ?? 0;

    this.patient = {
      firstName: anyP.firstName ?? '',
      lastName: anyP.lastName ?? '',
      cin: anyP.cin ?? '',
      sex: anyP.sex ?? 'M',
      dateOfBirth: anyP.dateOfBirth ?? '',
      phone: anyP.phone ?? '',
      email: anyP.email ?? '',
      address: anyP.address ?? '',
      cityId: Number(cityId),
      professionId: Number(professionId),
      insuranceId: Number(insuranceId)
    };

    if (typeof anyP.medicalRecord === 'object' && anyP.medicalRecord) {
      this.medicalRecord = {
        medicalRecordCode: anyP.medicalRecord.medicalRecordCode ?? '',
        medicalHistory: anyP.medicalRecord.medicalHistory ?? '',
        allergies: anyP.medicalRecord.allergies ?? '',
        bloodGroup: anyP.medicalRecord.bloodGroup ?? ''
      };
    } else {
      this.medicalRecord = {
        medicalHistory: anyP.medicalHistory ?? '',
        allergies: anyP.allergies ?? '',
        bloodGroup: anyP.bloodGroup ?? '',
        medicalRecordCode: ''
      };
    }
  }

  loadPatientForEdit(id: number) {
    this.patientService.getById(id).subscribe({
      next: p => {
        const anyP: any = p;
        this.patient.firstName = anyP.firstName ?? '';
        this.patient.lastName = anyP.lastName ?? '';
        this.patient.cin = anyP.cin ?? '';
        this.patient.sex = anyP.sex ?? 'M';
        this.patient.dateOfBirth = anyP.dateOfBirth ?? '';
        this.patient.phone = anyP.phone ?? '';
        this.patient.email = anyP.email ?? '';
        this.patient.address = anyP.address ?? '';

        if (anyP.cityId) {
          this.patient.cityId = anyP.cityId;
        } else if (anyP.cityName) {
          const found = this.cities.find(c => c.name === anyP.cityName);
          if (found) this.patient.cityId = found.id;
        }

        if (anyP.professionId) {
          this.patient.professionId = anyP.professionId;
        } else if (anyP.professionName) {
          const found = this.professions.find(r => r.name === anyP.professionName);
          if (found) this.patient.professionId = found.id;
        }

        if (anyP.insuranceId) {
          this.patient.insuranceId = anyP.insuranceId;
        } else if (anyP.insurance?.id) {
          this.patient.insuranceId = anyP.insurance.id;
        } else if (anyP.insuranceName) {
          const found = this.insurances.find(i => i.name === anyP.insuranceName);
          if (found) this.patient.insuranceId = found.id;
        }

        if (typeof anyP.medicalRecord === 'object' && anyP.medicalRecord) {
          this.medicalRecord = {
            medicalRecordCode: anyP.medicalRecord.medicalRecordCode ?? '',
            medicalHistory: anyP.medicalRecord.medicalHistory ?? '',
            allergies: anyP.medicalRecord.allergies ?? '',
            bloodGroup: anyP.medicalRecord.bloodGroup ?? ''
          };
        } else {
          this.medicalRecord = {
            medicalHistory: anyP.medicalHistory ?? '',
            allergies: anyP.allergies ?? '',
            bloodGroup: anyP.bloodGroup ?? '',
            medicalRecordCode: ''
          };
        }
      },
      error: () => {
        this.notify.error('Impossible de charger le patient pour édition.');
      }
    });
  }

  loadLookupData() {
    this.loading = true;

    forkJoin({
      cities: this.cityService.getAll(),
      professions: this.professionsService.getAll(),
      insurances: this.assurancesService.getAll()
    }).subscribe({
      next: ({ cities, professions, insurances }) => {
        this.cities = cities;
        this.professions = professions;
        this.insurances = insurances;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Impossible de charger les listes de villes, professions et assurances.';
        this.notify.error('Impossible de charger les listes de villes, professions et assurances.');
        this.cdr.detectChanges();
      }
    });
  }

  get selectedInsuranceName() {
    return this.insurances.find(insurance => Number(insurance.id) === Number(this.patient.insuranceId))?.name || 'Assurance a selectionner';
  }

  setTab(tab: TabType) {
    this.activeTab = tab;
  }

  save() {
    if (!this.patient.firstName.trim() || !this.patient.lastName.trim()) {
      this.errorMessage = 'Le prénom et le nom sont obligatoires.';
      this.notify.warning('Le prénom et le nom sont obligatoires.');
      return;
    }

    if (!this.patient.cityId || !this.patient.professionId || !this.patient.insuranceId) {
      this.errorMessage = 'Veuillez sélectionner la ville, la profession et l\'assurance.';
      this.notify.warning('Veuillez sélectionner la ville, la profession et l\'assurance.');
      return;
    }

    this.errorMessage = '';
    this.saving = true;

    if (this.editingId) {
      this.updatePatient();
    } else {
      this.createPatient();
    }
  }

  private createPatient() {
    const { cin, ...patientPayload } = this.patient;
    this.patientService.create(patientPayload as PatientRequest).subscribe({
      next: patient => {
        this.saving = false;
        this.notify.success('Patient créé avec succès.');
        this.router.navigate(['/patients', patient.id]);
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Impossible de créer le patient. Vérifiez les informations et réessayez.';
        this.notify.error('Impossible de créer le patient. Vérifiez les informations et réessayez.');
      }
    });
  }

  private updatePatient() {
    if (!this.editingId) return;

    const { cin, ...patientPayload } = this.patient;

    this.patientService.update(this.editingId, patientPayload as PatientRequest).subscribe({
      next: () => {
        this.updateMedicalRecord();
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Impossible de mettre à jour le patient.';
        this.notify.error('Impossible de mettre à jour le patient.');
      }
    });
  }

  private updateMedicalRecord() {
    if (!this.editingId) return;

    const payload = {
      medicalHistory: this.medicalRecord.medicalHistory || '',
      allergies: this.medicalRecord.allergies || '',
      bloodGroup: this.medicalRecord.bloodGroup || ''
    };

    this.patientService.updateMedicalRecord(this.editingId, payload).subscribe({
      next: () => {
        this.saving = false;
        this.notify.success('Patient mis à jour avec succès.');
        this.router.navigate(['/patients', this.editingId]);
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Patient mis à jour, mais impossible de mettre à jour le dossier médical.';
        this.notify.warning('Patient mis à jour, mais impossible de mettre à jour le dossier médical.');
      }
    });
  }

  cancel() {
    this.router.navigate(['/patients']);
  }
}
