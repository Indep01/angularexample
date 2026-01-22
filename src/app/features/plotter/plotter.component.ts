import { Component, inject, computed, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType, Chart, registerables } from 'chart.js';
import { PlotterService } from '../../core/services/plotter.service';

// Enregistrer tous les éléments de Chart.js
Chart.register(...registerables);

@Component({
  selector: 'app-plotter',
  standalone: true,
  // On importe CommonModule pour les pipes, FormsModule pour le [(ngModel)]
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: './plotter.component.html',
  styleUrl: './plotter.component.scss'
})
export class PlotterComponent {
  // Injection du singleton service
  protected readonly plotterService = inject(PlotterService);
  public readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // État local pour le formulaire
  currentFormula = 'sin(x)';
  rangeStart = -10;
  rangeEnd = 10;
  step = 0.1;

  // Type de graphique (requis par ng2-charts)
  readonly lineChartType: ChartType = 'line';

  // Sécurité : Vérifie s'il y a des données à afficher
  hasData = computed(() => Object.keys(this.plotterService.plotState()).length > 0);

  /**
   * Transformation Senior : On calcule les datasets Chart.js 
   * de manière réactive à partir du signal global du service.
   */
  chartData = computed<ChartConfiguration['data']>(() => {
    const state = this.plotterService.plotState();
    
    return {
      datasets: Object.entries(state).map(([label, points], index) => ({
        label: label,
        data: points.map(p => ({ x: p.x, y: p.y })),
        borderColor: this.getCurveColor(index),
        backgroundColor: 'transparent',
        pointRadius: 0, // Désactivé pour une ligne fluide
        borderWidth: 2,
        tension: 0.3 // Courbe fluide (Cubic Interpolation)
      }))
    };
  });

  // Options du graphique
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { type: 'linear', position: 'bottom', title: { display: true, text: 'x' } },
      y: { type: 'linear', title: { display: true, text: 'f(x)' } }
    },
    plugins: {
      legend: { display: true, position: 'top' }
    }
  };

  addCurve() {
    if (this.currentFormula) {
      this.plotterService.addCurve(
        this.currentFormula, 
        this.rangeStart, 
        this.rangeEnd, 
        this.step
      );
    }
  }

  private getCurveColor(index: number): string {
    const palette = ['#2563eb', '#dc2626', '#16a34a', '#ca8a04', '#9333ea'];
    return palette[index % palette.length];
  }
}
