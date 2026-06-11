import { Routes } from '@angular/router';
import { HospitalizationListComponent } from './pages/hospitalization-list/hospitalization-list.component';
import { HospitalizationDetailComponent } from './pages/hospitalization-detail/hospitalization-detail.component';
import { HospitalizationFormComponent } from './pages/hospitalization-form/hospitalization-form.component';

export const HOSPITALIZATIONS_ROUTES: Routes = [
  { path: '', component: HospitalizationListComponent },
  { path: 'add', component: HospitalizationFormComponent },
  { path: ':id/edit', component: HospitalizationFormComponent },
  { path: ':id', component: HospitalizationDetailComponent }
];
