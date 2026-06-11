import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { NotificationService, NotificationType } from './notification.service';

@Component({
  selector: 'app-notification-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed right-4 top-4 z-50 flex w-[min(92vw,24rem)] flex-col gap-3">
      <div
        *ngFor="let notification of notifications.notifications()"
        class="rounded-lg border bg-white px-4 py-3 shadow-lg"
        [ngClass]="getToastClass(notification.type)"
      >
        <div class="flex items-start justify-between gap-3">
          <p class="text-sm font-medium">{{ notification.message }}</p>
          <button
            type="button"
            class="text-lg leading-none text-slate-400 hover:text-slate-700"
            (click)="notifications.dismiss(notification.id)"
            aria-label="Fermer la notification"
          >
            x
          </button>
        </div>
      </div>
    </div>
  `
})
export class NotificationToastComponent {
  constructor(public notifications: NotificationService) {}

  getToastClass(type: NotificationType) {
    switch (type) {
      case 'success':
        return 'border-emerald-200 text-emerald-900';
      case 'error':
        return 'border-red-200 text-red-900';
      case 'warning':
        return 'border-amber-200 text-amber-900';
      default:
        return 'border-sky-200 text-sky-900';
    }
  }
}
