import { Routes } from '@angular/router';

import { ActsListComponent } from './acts/acts-list/acts-list.component';
import { StaffListComponent } from  './staff/pages/staff-list/staff-list.component';
import { ServicesListComponent } from './services/pages/services-list/services-list.component';
import { ProfessionsListComponent } from './professions/pages/professions-list/professions-list.component';
import { CitiesListComponent } from './cities/pages/cities-list/cities-list.component';
import { AssurancesListComponent } from './insurance/pages/insurence-list/assurances-list.component';
import { RoomsListComponent } from './rooms/pages/rooms-list/rooms-list.component';

export const SETTINGS_ROUTES: Routes = [

  {
    path: 'acts',
    component: ActsListComponent
  },
  {
    path: 'staff',
    component: StaffListComponent
  },
  {
    path: 'services',
    component: ServicesListComponent
  },
  {
    path: 'professions',
    component: ProfessionsListComponent
  },
  {
    path: 'cities',
    component: CitiesListComponent
  },
  {
    path: 'rooms',
    component: RoomsListComponent
  },
  {
    path: 'insurances',
    component: AssurancesListComponent
  }

];
