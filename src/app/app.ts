import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PlotterComponent } from './features/plotter/plotter.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, PlotterComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('graphfonction');
}
