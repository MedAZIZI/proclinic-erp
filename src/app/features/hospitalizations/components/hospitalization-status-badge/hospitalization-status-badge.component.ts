import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HospitalizationStatus, mapHospitalizationStatusFromBackend } from '../../models/hospitalization.model';

@Component({
  selector: 'app-hospitalization-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
      [ngClass]="statusClass"
    >
      {{ displayStatus || '-' }}
    </span>
  `
})
export class HospitalizationStatusBadgeComponent {
  @Input() status: HospitalizationStatus | string = '';

  get displayStatus(): HospitalizationStatus {
    return mapHospitalizationStatusFromBackend(this.status || '');
  }

  get statusClass() {
    switch (this.displayStatus) {
      case 'En cours':
        return 'bg-amber-100 text-amber-800';
      case 'Sortie':
        return 'bg-blue-100 text-blue-800';
      case 'Planifiee':
        return 'bg-sky-100 text-sky-800';
      case 'Annulee':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  }
}
