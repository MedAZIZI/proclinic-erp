import { Routes } from '@angular/router';
import { PatientsListComponent } from './pages/patients-list/patients-list.component';
import { PatientDetailComponent } from './pages/patient-detail/patient-detail.component';
import { PatientFormComponent } from './pages/patient-form/patient-form.component';

export const PATIENTS_ROUTES: Routes = [
  { path: '', component: PatientsListComponent },
  { path: 'add', component: PatientFormComponent },
  { path: ':id/edit', component: PatientFormComponent },
  { path: ':id', component: PatientDetailComponent },
];
