import { Injectable, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface AppNotification {
  id: number;
  type: NotificationType;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private nextId = 1;
  readonly notifications = signal<AppNotification[]>([]);

  success(message: string) {
    this.show('success', message);
  }

  error(message: string) {
    this.show('error', message);
  }

  info(message: string) {
    this.show('info', message);
  }

  warning(message: string) {
    this.show('warning', message);
  }

  dismiss(id: number) {
    this.notifications.update(items => items.filter(item => item.id !== id));
  }

  private show(type: NotificationType, message: string) {
    const notification = { id: this.nextId++, type, message };
    this.notifications.update(items => [...items, notification]);

    window.setTimeout(() => this.dismiss(notification.id), 4500);
  }
}
