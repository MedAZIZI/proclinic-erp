import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HospitalizationBilling } from '../../models/hospitalization-billing.model';

@Component({
  selector: 'app-hospitalization-billing-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hospitalization-billing-card.component.html'
})
export class HospitalizationBillingCardComponent {
  @Input() billing?: HospitalizationBilling;

  formatAmount(amount = 0) {
    return `${amount.toLocaleString('fr-FR')} DH`;
  }

  getTotalBilling(): number {
    if (!this.billing) return 0;
    return (
      (this.billing.hospitalizationAmount || 0) +
      (this.billing.insuranceAmount || 0) +
      (this.billing.patientAmount || 0) +
      (this.billing.additionalAmount || 0)
    );
  }

  getInsuranceAndAdditional(): number {
    if (!this.billing) return 0;
    return (
      (this.billing.insuranceAmount || 0) +
      (this.billing.additionalAmount || 0)
    );
  }
}
