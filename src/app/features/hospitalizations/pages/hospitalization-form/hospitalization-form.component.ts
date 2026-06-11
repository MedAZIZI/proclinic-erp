import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HospitalizationAct } from '../../models/hospitalization-act.model';
import { Hospitalization, mapHospitalizationStatusFromBackend, mapHospitalizationStatusToBackend } from '../../models/hospitalization.model';
import { HospitalizationService } from '../../services/hospitalization.service';
import { PatientService } from '../../../patients/services/patient.service';
import { NotificationService } from '../../../../shared/notifications/notification.service';

@Component({
  selector: 'app-hospitalization-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './hospitalization-form.component.html'
})
export class HospitalizationFormComponent implements OnInit {
  activeTab: 'administrative' | 'medical' | 'acts' | 'billing' = 'administrative';

  patients: { id: number; name: string; insurance?: string }[] = [];
  lockedPatientId: number | null = null;

  rooms = ['A-101', 'A-204', 'B-118', 'C-302', 'REA-01'];

  editingId: number | null = null;

  hospitalization: Partial<Hospitalization> = {
    patientId: undefined,
    admissionDate: '',
    dischargeDate: '',
    roomNumber: 'A-101',
    intensiveCareDays: 0,
    reanimationDays: 0,
    incubatorDays: 0,
    status: 'Planifiee',
    observations: '',
    additionalAmount: 0
  };

  acts: HospitalizationAct[] = [
    { id: 1, actName: 'Journee hospitalisation', amoCode: 'HOS-01', quotation: 900, quantity: 1, total: 900 }
  ];

  // catalogue des actes pour liste déroulante
  actsCatalog: { actName: string; amoCode: string; quotation: number }[] = [
    { actName: 'Journee hospitalisation', amoCode: 'HOS-01', quotation: 900 },
    { actName: 'Scanner', amoCode: 'SCAN001', quotation: 600 },
    { actName: 'Radiographie', amoCode: 'RAD001', quotation: 250 },
    { actName: 'Reanimation', amoCode: 'REA-20', quotation: 2200 },
    { actName: 'Bilan admission', amoCode: 'ADM-07', quotation: 650 }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private hospitalizationService: HospitalizationService,
    private patientService: PatientService,
    private notify: NotificationService,
    private cdr: ChangeDetectorRef
  ) {
    const patientId = Number(this.route.snapshot.queryParamMap.get('patientId'));
    this.lockedPatientId = Number.isFinite(patientId) && patientId > 0 ? patientId : null;
    this.hospitalization.patientId = this.lockedPatientId ?? undefined;
  }

  ngOnInit(): void {
    this.loadPatients();

    const idParam = this.route.snapshot.paramMap.get('id');
    const id = Number(idParam);
    if (idParam && !Number.isNaN(id)) {
      this.editingId = id;
      this.hospitalizationService.getById(id).subscribe({
        next: h => {
          const raw = h as any;
          const patientId = Number(raw.patientId || raw.patient?.id || this.hospitalization.patientId || 0);
          this.hospitalization = {
            ...h,
            patientId,
            patientName: raw.patientName || (raw.patient ? `${raw.patient.firstName || ''} ${raw.patient.lastName || ''}`.trim() : h.patientName),
            insurance: raw.insurance || raw.patient?.insurance?.name || raw.insuranceObj?.name || h.insurance,
            status: mapHospitalizationStatusFromBackend(h.status || '')
          };
          this.acts = h.acts || [];
          this.cdr.detectChanges();
        },
        error: () => this.notify.error('Impossible de charger l\'hospitalisation à modifier.')
      });
    }
  }

  private loadPatients() {
    this.patientService.getAll().subscribe({
      next: list => {
        this.patients = list
          .map(p => ({
            id: Number((p as any).id),
            name: this.getPatientDisplayName(p),
            insurance: (p as any).insurance?.name || (p as any).insuranceName
          }))
          .filter(patient => patient.id > 0);
        this.cdr.detectChanges();
      },
      error: () => this.notify.error('Impossible de charger la liste des patients.')
    });
  }

  private getPatientDisplayName(patient: any): string {
    const firstName = (patient?.firstName || '').trim();
    const lastName = (patient?.lastName || '').trim();
    const fullName = `${firstName} ${lastName}`.trim();

    return fullName || patient?.name || patient?.patientCode || `Patient #${patient?.id || ''}`.trim();
  }

  get isPatientLocked() {
    return !!this.editingId || !!this.lockedPatientId;
  }

  get selectedPatient() {
    return this.patients.find(patient => Number(patient.id) === Number(this.hospitalization.patientId));
  }

  get selectedPatientName() {
    return this.selectedPatient?.name || this.hospitalization.patientName || 'Patient non renseigne';
  }

  get selectedPatientInsurance() {
    return this.selectedPatient?.insurance || this.hospitalization.insurance || 'Assurance non renseignee';
  }

  get hospitalizationAmount() {
    return (this.acts.reduce((total, act) => total + (act.total || 0), 0) || 0)
      + ((this.hospitalization?.intensiveCareDays || 0) * 1400)
      + ((this.hospitalization?.reanimationDays || 0) * 2200)
      + ((this.hospitalization?.incubatorDays || 0) * 750);
  }

  get insuranceAmount() {
    return Math.round(this.hospitalizationAmount * 0.7);
  }

  get patientAmount() {
    return Math.max(0, this.hospitalizationAmount - this.insuranceAmount + (this.hospitalization?.additionalAmount || 0));
  }

  addAct() {
    const id = (this.acts.length > 0 ? Math.max(...this.acts.map(a => a.id)) : 0) + 1;
    this.acts.push({ id, actName: '', amoCode: '', quotation: 0, quantity: 1, total: 0 });
  }

  removeAct(id: number) {
    this.acts = this.acts.filter(act => act.id !== id);
  }

  updateActTotal(act: HospitalizationAct) {
    act.total = Number(act.quotation || 0) * Number(act.quantity || 0);
  }

  onActSelected(act: HospitalizationAct, selectedName: string) {
    const found = this.actsCatalog.find(a => a.actName === selectedName);
    if (found) {
      act.actName = found.actName;
      act.amoCode = found.amoCode;
      act.quotation = found.quotation;
    } else {
      act.actName = selectedName;
    }
    this.updateActTotal(act);
  }

  formatAmount(amount: number) {
    return `${amount.toLocaleString('fr-FR')} DH`;
  }

  setTab(tab: 'administrative' | 'medical' | 'acts' | 'billing') {
    this.activeTab = tab;
  }

  cancel() {
    this.router.navigate(['/hospitalizations']);
  }

  save() {
    // Validation
    if (!this.hospitalization?.patientId) {
      this.notify.warning('Veuillez sélectionner un patient.');
      return;
    }
    if (!this.hospitalization?.admissionDate) {
      this.notify.warning('Veuillez renseigner la date d\'entrée.');
      return;
    }

    // sanitize acts: ensure numeric fields and remove temporary ids for new acts
    const sanitizedActs = this.acts.map(a => ({
      actName: a.actName,
      amoCode: a.amoCode,
      quotation: Number(a.quotation || 0),
      quantity: Number(a.quantity || 0),
      total: Number(a.total || (Number(a.quotation || 0) * Number(a.quantity || 0)))
    }));

    const billing = {
      hospitalizationAmount: this.hospitalizationAmount,
      insuranceAmount: Math.round(this.hospitalizationAmount * 0.7),
      patientAmount: Math.max(0, this.hospitalizationAmount - Math.round(this.hospitalizationAmount * 0.7) + (this.hospitalization?.additionalAmount || 0)),
      additionalAmount: this.hospitalization?.additionalAmount == null ? 0 : Number(this.hospitalization?.additionalAmount)
    };

    const payload: any = {
      patientId: Number(this.hospitalization.patientId),
      admissionDate: this.hospitalization.admissionDate,
      dischargeDate: this.hospitalization.dischargeDate || '',
      roomNumber: this.hospitalization.roomNumber || '',
      intensiveCareDays: Number(this.hospitalization?.intensiveCareDays || 0),
      reanimationDays: Number(this.hospitalization?.reanimationDays || 0),
      incubatorDays: Number(this.hospitalization?.incubatorDays || 0),
      status: mapHospitalizationStatusToBackend(this.hospitalization?.status || 'Planifiee'),
      observations: this.hospitalization?.observations || '',
      treatingDoctor: this.hospitalization?.treatingDoctor || '',
      insurance: this.hospitalization?.insurance || '',
      acts: sanitizedActs,
      billing,
      additionalAmount: billing.additionalAmount
    };

    if (this.editingId) {
      this.hospitalizationService.update(this.editingId, payload).subscribe({
        next: () => {
          this.notify.success('Hospitalisation mise à jour avec succès.');
          this.router.navigate(['/hospitalizations', this.editingId]);
        },
        error: (e) => {
          console.error('Update error', e);
          this.notify.error('Impossible de mettre à jour l\'hospitalisation.');
        }
      });
    } else {
      this.hospitalizationService.create(payload).subscribe({
        next: h => {
          this.notify.success('Hospitalisation créée avec succès.');
          this.router.navigate(['/hospitalizations', h.id]);
        },
        error: (e) => {
          console.error('Create error', e);
          this.notify.error('Impossible de créer l\'hospitalisation.');
        }
      });
    }
  }
}
