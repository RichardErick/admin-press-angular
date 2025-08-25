import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { AlertsComponent } from './alerts/alerts.component';
import { ProductModalComponent } from './components/product-modal/product-modal.component';
import { routes } from './inventory.routing';
import { MovementsComponent } from './movements/movements.component';
import { ProductsComponent } from './products/products.component';
import { ReportsComponent } from './reports/reports.component';
import { SettingsComponent } from './settings/settings.component';
import { StockComponent } from './stock/stock.component';

@NgModule({
    imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule.forChild(routes), NgbModule],
    declarations: [
        ProductsComponent,
        MovementsComponent,
        StockComponent,
        ReportsComponent,
        SettingsComponent,
        AlertsComponent,
        ProductModalComponent
    ]
})
export class InventoryModule { }


