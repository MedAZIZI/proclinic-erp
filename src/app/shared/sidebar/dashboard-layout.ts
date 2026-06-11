import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SidebarComponent } from './sidebar.component';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    SidebarComponent
  ],
  template: `
    <div class="flex h-screen">

      <app-sidebar></app-sidebar>

      <main class="flex-1 bg-slate-100 p-6 overflow-y-auto">
        <router-outlet></router-outlet>
      </main>

    </div>
  `
})
export class DashboardLayoutComponent {

  logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
}
