import { Routes } from '@angular/router';
import { SpeciesListComponent } from './species-list.component';
import { SpeciesFormComponent } from './species-form.component';

export const SPECIES_ROUTES: Routes = [
  { path: '', component: SpeciesListComponent },
  { path: 'new', component: SpeciesFormComponent },
  { path: 'edit/:id', component: SpeciesFormComponent },
];
