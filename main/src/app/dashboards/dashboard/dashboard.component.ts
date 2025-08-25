import { Component, OnInit } from '@angular/core';
import { Movement, MovementService } from '../../inventory/movements/movement.service';
import { Product, ProductService } from '../../inventory/products/product.service';

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
    // Estadísticas generales
    totalProducts: number = 0;
    totalCategories: number = 0;
    totalValue: number = 0;
    lowStockCount: number = 0;
    criticalStockCount: number = 0;
    
    // Estadísticas de movimientos
    totalMovements: number = 0;
    monthlyEntries: number = 0;
    monthlyExits: number = 0;
    
    // Productos con stock bajo
    lowStockProducts: Product[] = [];
    criticalStockProducts: Product[] = [];
    
    // Movimientos recientes
    recentMovements: Movement[] = [];
    
    // Datos para gráficas
    monthlyData = {
        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
        entries: [65, 59, 80, 81, 56, 55],
        exits: [28, 48, 40, 19, 86, 27]
    };

    // Fecha actual para el template
    currentDate = new Date();

    constructor(
        private productService: ProductService,
        private movementService: MovementService
    ) {}

    ngOnInit() {
        this.loadDashboardData();
    }

    loadDashboardData() {
        // Cargar productos0
        this.productService.getProducts().subscribe(products => {
            this.calculateProductStats(products);
        });

        // Cargar movimientos
        this.movementService.getMovements().subscribe(movements => {
            this.calculateMovementStats(movements);
        });
    }

    private calculateProductStats(products: Product[]) {
        this.totalProducts = products.length;
        this.totalCategories = new Set(products.map(p => p.category)).size;
        this.totalValue = products.reduce((sum, p) => sum + (p.stock * p.price), 0);
        
        this.lowStockCount = products.filter(p => p.stock <= p.minStock * 2 && p.stock > p.minStock).length;
        this.criticalStockCount = products.filter(p => p.stock <= p.minStock).length;
        
        this.lowStockProducts = products.filter(p => p.stock <= p.minStock * 2 && p.stock > p.minStock)
            .slice(0, 5); // Top 5 productos con stock bajo
        
        this.criticalStockProducts = products.filter(p => p.stock <= p.minStock)
            .slice(0, 5); // Top 5 productos críticos
    }

    private calculateMovementStats(movements: Movement[]) {
        this.totalMovements = movements.length;
        
        // Calcular movimientos del mes actual
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        const monthlyMovements = movements.filter(m => {
            const movementDate = new Date(m.date);
            return movementDate.getMonth() === currentMonth && 
                   movementDate.getFullYear() === currentYear;
        });
        
        this.monthlyEntries = monthlyMovements.filter(m => m.type === 'entry')
            .reduce((sum, m) => sum + m.quantity, 0);
        this.monthlyExits = monthlyMovements.filter(m => m.type === 'exit')
            .reduce((sum, m) => sum + m.quantity, 0);
        
        // Movimientos recientes (últimos 5)
        this.recentMovements = movements
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 5);
    }

    getStockStatusClass(stock: number, minStock: number): string {
        if (stock <= minStock) return 'danger';
        if (stock <= minStock * 2) return 'warning';
        return 'success';
    }

    getStockStatusText(stock: number, minStock: number): string {
        if (stock <= minStock) return 'Crítico';
        if (stock <= minStock * 2) return 'Bajo';
        return 'Normal';
    }

    getMovementTypeClass(type: 'entry' | 'exit'): string {
        return type === 'entry' ? 'success' : 'danger';
    }

    getMovementTypeText(type: 'entry' | 'exit'): string {
        return type === 'entry' ? 'Entrada' : 'Salida';
    }

    getCategoryColor(category: string): string {
        const colors = ['primary', 'success', 'info', 'warning', 'danger', 'secondary'];
        const index = category.charCodeAt(0) % colors.length;
        return colors[index];
    }

    // Métodos para gráficas (mock data)
    getChartData() {
        return {
            labels: this.monthlyData.labels,
            datasets: [
                {
                    label: 'Entradas',
                    data: this.monthlyData.entries,
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    fill: true
                },
                {
                    label: 'Salidas',
                    data: this.monthlyData.exits,
                    borderColor: '#dc3545',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    fill: true
                }
            ]
        };
    }

    getChartOptions() {
        return {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        };
    }
}
