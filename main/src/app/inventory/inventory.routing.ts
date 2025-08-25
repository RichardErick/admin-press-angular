import { Routes } from '@angular/router';
import { AlertsComponent } from './alerts/alerts.component';
import { MovementsComponent } from './movements/movements.component';
import { ProductsComponent } from './products/products.component';
import { ReportsComponent } from './reports/reports.component';
import { SettingsComponent } from './settings/settings.component';
import { StockComponent } from './stock/stock.component';

export const routes: Routes = [
    { path: '', redirectTo: 'products', pathMatch: 'full' },
    { path: 'products', component: ProductsComponent },
    { path: 'movements', component: MovementsComponent },
    { path: 'stock', component: StockComponent },
    { path: 'reports', component: ReportsComponent },
    { path: 'settings', component: SettingsComponent },
    { path: 'alerts', component: AlertsComponent }
];


