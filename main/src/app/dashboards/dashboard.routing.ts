import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';

export const DashboardRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
        data: {
          title: 'Dashboard del Sistema de Inventario',
          urls: [
            { title: 'Dashboard', url: '/dashboard' },
            { title: 'Sistema de Inventario' }
          ]
        }
      }
    ]
  }
];
