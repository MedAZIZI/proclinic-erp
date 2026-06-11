import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Hospitalization, mapHospitalizationStatusFromBackend } from '../../models/hospitalization.model';
import { HospitalizationService } from '../../services/hospitalization.service';
import { HospitalizationStatusBadgeComponent } from '../../components/hospitalization-status-badge/hospitalization-status-badge.component';
import { HospitalizationActsTableComponent } from '../../components/hospitalization-acts-table/hospitalization-acts-table.component';
import { HospitalizationBillingCardComponent } from '../../components/hospitalization-billing-card/hospitalization-billing-card.component';

@Component({
  selector: 'app-hospitalization-detail',
  standalone: true,
  imports: [
    CommonModule,
    HospitalizationStatusBadgeComponent,
    HospitalizationActsTableComponent,
    HospitalizationBillingCardComponent
  ],
  templateUrl: './hospitalization-detail.component.html'
})
export class HospitalizationDetailComponent implements OnInit {
  hospitalization?: Hospitalization;
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private hospitalizationService: HospitalizationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isNaN(id)) {
      this.error = 'ID invalide';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.loadHospitalization(id);
  }

  private loadHospitalization(id: number): void {
    this.hospitalizationService.getAll().subscribe({
      next: (list) => {
        const found = (list || []).find(h => Number(h?.id) === id);
        if (found) {
          this.hospitalization = this.normalizeHospitalization(found);
          this.error = null;
        } else {
          this.error = `Hospitalisation avec l'ID ${id} introuvable`;
          this.hospitalization = undefined;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors du chargement:', err);
        this.error = 'Impossible de charger l\'hospitalisation. Vérifiez votre connexion.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private normalizeHospitalization(raw: any): Hospitalization {
    if (!raw) return raw;

    const acts = Array.isArray(raw.acts) ? raw.acts.map((a: any) => ({
      id: Number(a.id),
      actName: a.actName || a.name || '',
      amoCode: a.amoCode || '',
      quotation: Number(a.quotation || 0),
      quantity: Number(a.quantity || 0),
      total: Number(a.total || (Number(a.quotation || 0) * Number(a.quantity || 0)))
    })) : [];

    const billing = raw.billing ? {
      hospitalizationAmount: Number(raw.billing.hospitalizationAmount || 0),
      insuranceAmount: Number(raw.billing.insuranceAmount || 0),
      patientAmount: Number(raw.billing.patientAmount || 0),
      additionalAmount: raw.billing.additionalAmount == null ? 0 : Number(raw.billing.additionalAmount)
    } : {
      hospitalizationAmount: acts.reduce((s: number, a: any) => s + (a.total || 0), 0),
      insuranceAmount: 0,
      patientAmount: 0,
      additionalAmount: 0
    };

    return {
      id: Number(raw.id),
      patientId: Number(raw.patientId || raw.patient?.id || 0),
      patientName: raw.patientName || (raw.patient ? `${raw.patient.firstName || ''} ${raw.patient.lastName || ''}`.trim() : ''),
      admissionDate: raw.admissionDate || raw.admission_date || '',
      dischargeDate: raw.dischargeDate || raw.discharge_date || '',
      roomNumber: raw.roomNumber || raw.room || raw.room_number || '',
      intensiveCareDays: Number(raw.intensiveCareDays || raw.intensive_care_days || 0),
      reanimationDays: Number(raw.reanimationDays || raw.reanimation_days || 0),
      incubatorDays: Number(raw.incubatorDays || raw.incubator_days || 0),
      status: mapHospitalizationStatusFromBackend(raw.status || ''),
      acts,
      billing,
      insurance: raw.insurance || (raw.insuranceObj?.name) || '',
      treatingDoctor: raw.treatingDoctor || raw.treating_doctor || '',
      observations: raw.observations || ''
    } as Hospitalization;
  }

  get stayDuration() {
    if (!this.hospitalization?.admissionDate) return 0;

    const admission = new Date(this.hospitalization.admissionDate).getTime();
    const discharge = this.hospitalization.dischargeDate
      ? new Date(this.hospitalization.dischargeDate).getTime()
      : Date.now();

    return Math.max(1, Math.ceil((discharge - admission) / (1000 * 60 * 60 * 24)));
  }

  formatDate(date?: string) {
    return date ? new Date(date).toLocaleDateString('fr-FR') : '-';
  }

  goBack() {
    this.router.navigate(['/hospitalizations']);
  }

  goToEdit() {
    if (!this.hospitalization) return;
    this.router.navigate(['/hospitalizations', this.hospitalization.id, 'edit']);
  }
}
