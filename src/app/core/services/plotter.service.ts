// src/app/core/services/plotter.service.ts
import { Injectable, signal, inject, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Point { x: number; y: number; }
export interface PlotResponse { points: Point[]; }
export interface PlotRequest { expressionStr: string; start: number; end: number; step: number; }

@Injectable({ providedIn: 'root' })
export class PlotterService {
  private readonly http = inject(HttpClient);
  // URL vers ton Backend Spring Boot
  private readonly apiUrl = 'http://localhost:8080/api/v1/drawings/plot';

  // État : un dictionnaire de courbes (id -> points)
  // Données de test pour vérifier l'affichage
  plotState = signal<Record<string, Point[]>>({
    'sin(x)': Array.from({ length: 100 }, (_, i) => {
      const x = (i / 10) - 5;
      return { x, y: Math.sin(x) };
    })
  });
  readonly isLoading = signal<boolean>(false); // État piloté par l'intercepteur

  // Getter pour tous les points (compatible avec l'ancien code)
  points = computed(() => {
    const state = this.plotState();
    // Retourne les points de la première courbe ou un tableau vide
    const firstKey = Object.keys(state)[0];
    return firstKey ? state[firstKey] : [];
  });

  addCurve(expression: string, start: number, end: number, step: number) {
    const payload = { expressionStr: expression, start, end, step };

    // On précise le type de retour <PlotResponse> pour la compilation
    this.http.post<PlotResponse>(this.apiUrl, payload).subscribe({
      next: (response) => {
        this.plotState.update(state => ({
          ...state,
          [expression]: response.points // On utilise la formule comme clé
        }));
      },
      error: (err) => console.error('Erreur API:', err)
    });
  }

  // Méthode calculate pour accepter le formulaire
  calculate(formValue: any) {
    if (formValue && formValue.expressionStr) {
      this.addCurve(
        formValue.expressionStr,
        formValue.start || -10,
        formValue.end || 10,
        formValue.step || 0.1
      );
    }
  }

  // Supprimer une courbe
  removeCurve(expression: string) {
    this.plotState.update(state => {
      const newState = { ...state };
      delete newState[expression];
      return newState;
    });
  }

  // Effacer tout
  clearAll() {
    this.plotState.set({});
  }
}
