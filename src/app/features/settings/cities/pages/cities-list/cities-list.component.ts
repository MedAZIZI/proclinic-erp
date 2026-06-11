import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

import { City } from '../../models/city.model';
import { CityService } from '../../services/city.service';

@Component({
  selector: 'app-cities-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cities-list.component.html'
})
export class CitiesListComponent implements OnInit {

  cities: City[] = [];
  search = '';
  loading = false;
  errorMessage = '';
  modalErrorMessage = '';

  showModal = false;
  showDeleteConfirm = false;
  isEditMode = false;
  isSaving = false;
  deletingId: number | null = null;

  selectedCity: City | null = null;
  cityToDelete: City | null = null;

  constructor(
    private cityService: CityService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCities();
  }

  loadCities(): void {
    this.loading = true;
    this.errorMessage = '';

    this.cityService.getAll().pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: cities => {
        this.cities = cities;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les villes.';
      }
    });
  }

  get filteredCities(): City[] {
    const search = this.search.toLowerCase();

    return this.cities.filter(c =>
      (c.name ?? '').toLowerCase().includes(search) ||
      (c.code ?? '').toLowerCase().includes(search)
    );
  }

  openCreateModal(): void {
    this.selectedCity = { id: 0, name: '', code: '' };
    this.isEditMode = false;
    this.modalErrorMessage = '';
    this.showModal = true;
  }

  openEditModal(city: City): void {
    this.selectedCity = { ...city };
    this.isEditMode = true;
    this.modalErrorMessage = '';
    this.showModal = true;
  }

  saveCity(): void {
    if (!this.selectedCity) return;

    this.isSaving = true;
    this.errorMessage = '';
    this.modalErrorMessage = '';

    const payload = {
      name: this.selectedCity.name.trim(),
      code: this.selectedCity.code.trim()
    };

    if (!payload.name || !payload.code) {
      this.modalErrorMessage = 'Le nom et le code sont obligatoires.';
      this.isSaving = false;
      return;
    }

    if (this.isEditMode) {
      this.cityService.update(this.selectedCity.id, payload).pipe(
        finalize(() => {
          this.isSaving = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: city => {
          this.cities = this.cities.map(c =>
            c.id === city.id ? city : c
          );
          this.closeModal();
        },
        error: () => {
          this.modalErrorMessage = 'Impossible de modifier la ville.';
        }
      });
    } else {
      this.cityService.create(payload).pipe(
        finalize(() => {
          this.isSaving = false;
          this.cdr.detectChanges();
        })
      ).subscribe({
        next: city => {
          this.cities = [city, ...this.cities];
          this.closeModal();
        },
        error: () => {
          this.modalErrorMessage = 'Impossible de creer la ville.';
        }
      });
    }
  }

  openDeleteConfirm(city: City): void {
    this.cityToDelete = city;
    this.showDeleteConfirm = true;
    this.errorMessage = '';
  }

  cancelDelete(): void {
    if (this.deletingId !== null) return;

    this.showDeleteConfirm = false;
    this.cityToDelete = null;
  }

  confirmDeleteCity(): void {
    if (!this.cityToDelete) return;

    const id = this.cityToDelete.id;

    this.deletingId = id;
    this.errorMessage = '';

    this.cityService.delete(id).pipe(
      finalize(() => {
        this.deletingId = null;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: () => {
        this.cities = this.cities.filter(c => c.id !== id);
        this.showDeleteConfirm = false;
        this.cityToDelete = null;
      },
      error: () => {
        this.errorMessage = 'Impossible de supprimer la ville.';
      }
    });
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedCity = null;
    this.isSaving = false;
    this.modalErrorMessage = '';
  }
}
