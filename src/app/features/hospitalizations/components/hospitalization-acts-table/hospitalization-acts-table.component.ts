import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HospitalizationAct } from '../../models/hospitalization-act.model';

@Component({
  selector: 'app-hospitalization-acts-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hospitalization-acts-table.component.html'
})
export class HospitalizationActsTableComponent {
  @Input() acts: HospitalizationAct[] = [];

  formatAmount(amount: number) {
    return `${amount.toLocaleString('fr-FR')} DH`;
  }

  getTotalAmount(): number {
    return (this.acts || []).reduce((total, act) => total + (act.total || 0), 0);
  }
}
