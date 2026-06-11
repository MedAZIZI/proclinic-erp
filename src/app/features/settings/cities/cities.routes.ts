import { Routes } from '@angular/router';
import { CitiesListComponent } from './pages/cities-list/cities-list.component';

export const CITIES_ROUTES: Routes = [
  {
    path: '',
    component: CitiesListComponent
  }
];
