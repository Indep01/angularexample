import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { PlotterService } from '../services/plotter.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const plotterService = inject(PlotterService);
  
  // On active le loading globalement
  plotterService.isLoading.set(true);

  return next(req).pipe(
    catchError((error) => {
      console.error('Erreur Backend detectée:', error);
      return throwError(() => error);
    }),
    finalize(() => {
      // On désactive le loading peu importe l'issue (succès ou erreur)
      plotterService.isLoading.set(false);
    })
  );
};