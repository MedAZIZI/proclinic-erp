import { Routes } from '@angular/router';
import { LoginComponent } from './auth/pages/login/login';
import { DashboardComponent } from './features/dashboard/pages/dashboard/dashboard';
import { authGuard } from './auth/guards/guard';

import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';

export const routes: Routes = [

  {
    path: 'login',
    component: LoginComponent
  },

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],

    children: [

      {
        path: 'dashboard',
        component: DashboardComponent
      },

      {
        path: 'patients',
        loadChildren: () =>
          import('./features/patients/patients.routes.component')
            .then(m => m.PATIENTS_ROUTES)
      },

      {
        path: 'hospitalizations',
        loadChildren: () =>
          import('./features/hospitalizations/hospitalizations.routes')
            .then(m => m.HOSPITALIZATIONS_ROUTES)
      },

      {
        path: 'settings',
        loadChildren: () =>
          import('./features/settings/settings.routes')
            .then(m => m.SETTINGS_ROUTES)
      }

    ]
  },

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  }

];
