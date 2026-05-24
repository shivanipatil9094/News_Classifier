import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { PredictionComponent } from './pages/prediction/prediction.component';
import { PerformanceComponent } from './pages/performance/performance.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'predict', component: PredictionComponent },
  { path: 'performance', component: PerformanceComponent },
  { path: '**', redirectTo: '' }
];
