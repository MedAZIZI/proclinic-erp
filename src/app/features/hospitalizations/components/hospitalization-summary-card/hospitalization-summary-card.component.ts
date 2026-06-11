import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-hospitalization-summary-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white p-4 rounded-xl shadow-sm ring-1 ring-slate-200">
      <p class="text-sm text-slate-600">{{ label }}</p>
      <p class="text-3xl font-bold mt-2" [ngClass]="valueClass">{{ value }}</p>
      <p *ngIf="hint" class="text-xs text-slate-500 mt-1">{{ hint }}</p>
    </div>
  `
})
export class HospitalizationSummaryCardComponent {
  @Input() label = '';
  @Input() value: string | number = '';
  @Input() hint = '';
  @Input() valueClass = 'text-slate-900';
}
