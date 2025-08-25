import { Component, OnInit } from '@angular/core';
import { Movement, MovementService } from '../movements/movement.service';
import { Product, ProductService } from '../products/product.service';

export interface Alert {
    id: number;
    type: 'stock' | 'movement' | 'system';
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    message: string;
    productId?: number;
    productName?: string;
    date: Date;
    read: boolean;
    actionRequired: boolean;
}

@Component({
    selector: 'app-inventory-alerts',
    templateUrl: './alerts.component.html'
})
export class AlertsComponent implements OnInit {
    products: Product[] = [];
    movements: Movement[] = [];
    alerts: Alert[] = [];
    
    // Filtros
    selectedType: string = '';
    selectedSeverity: string = '';
    showRead: boolean = true;
    
    // Estadísticas
    totalAlerts: number = 0;
    unreadAlerts: number = 0;
    criticalAlerts: number = 0;
    highAlerts: number = 0;
    
    // Estadísticas por tipo
    stockAlerts: number = 0;
    movementAlerts: number = 0;
    systemAlerts: number = 0;
    
    // Estadísticas por severidad
    mediumAlerts: number = 0;
    lowAlerts: number = 0;
    
    // Configuración de alertas
    alertSettings = {
        lowStockThreshold: 5,
        criticalStockThreshold: 2,
        enableEmailNotifications: true,
        enableDashboardNotifications: true,
        autoRefreshInterval: 30000 // 30 segundos
    };

    constructor(
        private productService: ProductService,
        private movementService: MovementService
    ) {}

    ngOnInit() {
        this.loadData();
        this.generateAlerts();
        this.startAutoRefresh();
    }

    loadData() {
        this.productService.getProducts().subscribe(products => {
            this.products = products;
        });

        this.movementService.getMovements().subscribe(movements => {
            this.movements = movements;
        });
    }

    generateAlerts() {
        this.alerts = [];
        
        // Alertas de stock bajo
        this.products.forEach(product => {
            if (product.stock <= product.minStock) {
                this.alerts.push({
                    id: this.getNextAlertId(),
                    type: 'stock',
                    severity: 'critical',
                    title: 'Stock Crítico',
                    message: `El producto "${product.name}" tiene stock crítico (${product.stock}/${product.minStock})`,
                    productId: product.id,
                    productName: product.name,
                    date: new Date(),
                    read: false,
                    actionRequired: true
                });
            } else if (product.stock <= product.minStock * 2) {
                this.alerts.push({
                    id: this.getNextAlertId(),
                    type: 'stock',
                    severity: 'high',
                    title: 'Stock Bajo',
                    message: `El producto "${product.name}" tiene stock bajo (${product.stock}/${product.minStock})`,
                    productId: product.id,
                    productName: product.name,
                    date: new Date(),
                    read: false,
                    actionRequired: true
                });
            }
        });

        // Alertas de movimientos recientes
        const recentMovements = this.movements.filter(m => {
            const movementDate = new Date(m.date);
            const now = new Date();
            const diffTime = Math.abs(now.getTime() - movementDate.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays <= 1; // Últimas 24 horas
        });

        recentMovements.forEach(movement => {
            this.alerts.push({
                id: this.getNextAlertId(),
                type: 'movement',
                severity: 'medium',
                title: `Movimiento de ${movement.type === 'entry' ? 'Entrada' : 'Salida'}`,
                message: `${movement.quantity} unidades de "${movement.productName}" - ${movement.responsible}`,
                productId: movement.productId,
                productName: movement.productName,
                date: new Date(movement.date),
                read: false,
                actionRequired: false
            });
        });

        // Alertas del sistema
        if (this.alerts.length === 0) {
            this.alerts.push({
                id: this.getNextAlertId(),
                type: 'system',
                severity: 'low',
                title: 'Sistema Operativo',
                message: 'No hay alertas críticas. El sistema está funcionando normalmente.',
                date: new Date(),
                read: true,
                actionRequired: false
            });
        }

        this.calculateAlertStats();
    }

    private calculateAlertStats() {
        this.totalAlerts = this.alerts.length;
        this.unreadAlerts = this.alerts.filter(a => !a.read).length;
        this.criticalAlerts = this.alerts.filter(a => a.severity === 'critical').length;
        this.highAlerts = this.alerts.filter(a => a.severity === 'high').length;
        this.mediumAlerts = this.alerts.filter(a => a.severity === 'medium').length;
        this.lowAlerts = this.alerts.filter(a => a.severity === 'low').length;
        
        // Estadísticas por tipo
        this.stockAlerts = this.alerts.filter(a => a.type === 'stock').length;
        this.movementAlerts = this.alerts.filter(a => a.type === 'movement').length;
        this.systemAlerts = this.alerts.filter(a => a.type === 'system').length;
    }

    private getNextAlertId(): number {
        return this.alerts.length > 0 ? Math.max(...this.alerts.map(a => a.id)) + 1 : 1;
    }

    startAutoRefresh() {
        setInterval(() => {
            this.generateAlerts();
        }, this.alertSettings.autoRefreshInterval);
    }

    markAsRead(alertId: number) {
        const alert = this.alerts.find(a => a.id === alertId);
        if (alert) {
            alert.read = true;
            this.calculateAlertStats();
        }
    }

    markAllAsRead() {
        this.alerts.forEach(alert => alert.read = true);
        this.calculateAlertStats();
    }

    deleteAlert(alertId: number) {
        if (confirm('¿Está seguro de eliminar esta alerta?')) {
            this.alerts = this.alerts.filter(a => a.id !== alertId);
            this.calculateAlertStats();
        }
    }

    filterAlerts() {
        // La lógica de filtrado se maneja en el template con *ngIf
    }

    getSeverityClass(severity: string): string {
        switch (severity) {
            case 'critical': return 'danger';
            case 'high': return 'warning';
            case 'medium': return 'info';
            case 'low': return 'success';
            default: return 'secondary';
        }
    }

    getSeverityText(severity: string): string {
        switch (severity) {
            case 'critical': return 'Crítico';
            case 'high': return 'Alto';
            case 'medium': return 'Medio';
            case 'low': return 'Bajo';
            default: return 'Desconocido';
        }
    }

    getTypeIcon(type: string): string {
        switch (type) {
            case 'stock': return 'mdi-package-variant';
            case 'movement': return 'mdi-arrow-left-right';
            case 'system': return 'mdi-cog';
            default: return 'mdi-alert';
        }
    }

    getTypeText(type: string): string {
        switch (type) {
            case 'stock': return 'Stock';
            case 'movement': return 'Movimiento';
            case 'system': return 'Sistema';
            default: return 'General';
        }
    }

    getFilteredAlerts() {
        return this.alerts.filter(alert => {
            const matchesType = !this.selectedType || alert.type === this.selectedType;
            const matchesSeverity = !this.selectedSeverity || alert.severity === this.selectedSeverity;
            const matchesRead = this.showRead || !alert.read;
            
            return matchesType && matchesSeverity && matchesRead;
        });
    }

    updateAlertSettings() {
        // Aquí se implementaría la persistencia de configuraciones
        alert('Configuración de alertas actualizada');
    }

    sendTestNotification() {
        alert('Notificación de prueba enviada');
    }
}


