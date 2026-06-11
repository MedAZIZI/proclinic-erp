import { Routes } from '@angular/router';
import { RoomsListComponent } from './pages/rooms-list/rooms-list.component';

export const ROOMS_ROUTES: Routes = [
  {
    path: '',
    component: RoomsListComponent
  }
];
