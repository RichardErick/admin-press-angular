import { Component, OnInit } from '@angular/core';
import { Movement, MovementService } from '../movements/movement.service';
import { Product, ProductService } from '../products/product.service';

@Component({
    selector: 'app-inventory-reports',
    templateUrl: './reports.component.html'
})
export class ReportsComponent implements OnInit {
    products: Product[] = [];
    movements: Movement[] = [];
    
    selectedReportType: string = 'inventory';
    startDate: string = '';
    endDate: string = '';
    selectedCategory: string = '';
    
    categories: string[] = [];
    
    // Estadísticas para reportes
    totalProducts: number = 0;
    totalValue: number = 0;
    lowStockProducts: Product[] = [];
    criticalStockProducts: Product[] = [];
    categoryStats: any[] = [];
    movementStats: any[] = [];

    constructor(
        private productService: ProductService,
        private movementService: MovementService
    ) {}

    ngOnInit() {
        this.loadData();
        this.setDefaultDates();
    }

    private setDefaultDates() {
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);
        
        this.startDate = thirtyDaysAgo.toISOString().split('T')[0];
        this.endDate = today.toISOString().split('T')[0];
    }

    loadData() {
        this.productService.getProducts().subscribe(products => {
            this.products = products;
            this.categories = [...new Set(products.map(p => p.category))];
            this.calculateInventoryStats();
            this.calculateCategoryStats();
        });

        this.movementService.getMovements().subscribe(movements => {
            this.movements = movements;
            this.calculateMovementStats();
        });
    }

    private calculateInventoryStats() {
        this.totalProducts = this.products.length;
        this.totalValue = this.products.reduce((sum, p) => sum + (p.stock * p.price), 0);
        this.lowStockProducts = this.products.filter(p => p.stock <= p.minStock * 2 && p.stock > p.minStock);
        this.criticalStockProducts = this.products.filter(p => p.stock <= p.minStock);
    }

    private calculateCategoryStats() {
        this.categoryStats = this.categories.map(category => {
            const categoryProducts = this.products.filter(p => p.category === category);
            const totalStock = categoryProducts.reduce((sum, p) => sum + p.stock, 0);
            const totalValue = categoryProducts.reduce((sum, p) => sum + (p.stock * p.price), 0);
            const lowStockCount = categoryProducts.filter(p => p.stock <= p.minStock * 2).length;
            
            return {
                category,
                productCount: categoryProducts.length,
                totalStock,
                totalValue,
                lowStockCount,
                percentage: (categoryProducts.length / this.totalProducts) * 100
            };
        });
    }

    private calculateMovementStats() {
        const filteredMovements = this.movements.filter(m => {
            if (!this.startDate || !this.endDate) return true;
            const movementDate = new Date(m.date);
            const start = new Date(this.startDate);
            const end = new Date(this.endDate);
            return movementDate >= start && movementDate <= end;
        });

        const entries = filteredMovements.filter(m => m.type === 'entry');
        const exits = filteredMovements.filter(m => m.type === 'exit');

        this.movementStats = [
            { type: 'Entradas', count: entries.length, totalQuantity: entries.reduce((sum, m) => sum + m.quantity, 0) },
            { type: 'Salidas', count: exits.length, totalQuantity: exits.reduce((sum, m) => sum + m.quantity, 0) }
        ];
    }

    generateReport() {
        this.calculateMovementStats();
        
        switch (this.selectedReportType) {
            case 'inventory':
                this.generateInventoryReport();
                break;
            case 'movements':
                this.generateMovementsReport();
                break;
            case 'lowStock':
                this.generateLowStockReport();
                break;
        }
    }

    private generateInventoryReport() {
        const reportData = {
            title: 'Reporte de Inventario Actual',
            date: new Date().toLocaleDateString(),
            totalProducts: this.totalProducts,
            totalValue: this.totalValue,
            categories: this.categoryStats,
            products: this.products
        };
        
        console.log('Reporte de Inventario:', reportData);
        // Aquí se implementaría la exportación a PDF/Excel
        alert('Reporte de Inventario generado. Ver consola para detalles.');
    }

    private generateMovementsReport() {
        const filteredMovements = this.movements.filter(m => {
            if (!this.startDate || !this.endDate) return true;
            const movementDate = new Date(m.date);
            const start = new Date(this.startDate);
            const end = new Date(this.endDate);
            return movementDate >= start && movementDate <= end;
        });

        const reportData = {
            title: 'Reporte de Movimientos',
            dateRange: `${this.startDate} - ${this.endDate}`,
            totalMovements: filteredMovements.length,
            movements: filteredMovements,
            stats: this.movementStats
        };
        
        console.log('Reporte de Movimientos:', reportData);
        alert('Reporte de Movimientos generado. Ver consola para detalles.');
    }

    private generateLowStockReport() {
        const reportData = {
            title: 'Reporte de Stock Bajo',
            date: new Date().toLocaleDateString(),
            criticalCount: this.criticalStockProducts.length,
            lowCount: this.lowStockProducts.length,
            criticalProducts: this.criticalStockProducts,
            lowStockProducts: this.lowStockProducts
        };
        
        console.log('Reporte de Stock Bajo:', reportData);
        alert('Reporte de Stock Bajo generado. Ver consola para detalles.');
    }

    exportToPDF() {
        alert('Funcionalidad de exportación a PDF en desarrollo');
    }

    exportToExcel() {
        alert('Funcionalidad de exportación a Excel en desarrollo');
    }

    getCategoryColor(index: number): string {
        const colors = ['primary', 'success', 'info', 'warning', 'danger', 'secondary'];
        return colors[index % colors.length];
    }

    getMovementTypeClass(type: 'entry' | 'exit'): string {
        return type === 'entry' ? 'success' : 'danger';
    }
}


