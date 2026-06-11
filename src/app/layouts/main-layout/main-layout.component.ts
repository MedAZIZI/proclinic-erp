import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { NotificationToastComponent } from '../../shared/notifications/notification-toast.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, NotificationToastComponent],
  template: `
    <div class="flex h-screen">
      <app-sidebar></app-sidebar>

      <main class="flex-1 bg-slate-100 p-6 overflow-auto">
        <router-outlet></router-outlet>
      </main>
    </div>
    <app-notification-toast></app-notification-toast>
  `
})
export class MainLayoutComponent {}
