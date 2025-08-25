import { Component, OnInit } from '@angular/core';
import { Product, ProductService } from '../products/product.service';

@Component({
    selector: 'app-inventory-stock',
    templateUrl: './stock.component.html'
})
export class StockComponent implements OnInit {
    products: Product[] = [];
    filteredProducts: Product[] = [];
    
    searchTerm: string = '';
    selectedCategory: string = '';
    selectedStatus: string = '';
    selectedStockLevel: string = '';
    
    categories: string[] = [];
    totalProducts: number = 0;
    totalValue: number = 0;
    lowStockCount: number = 0;
    criticalStockCount: number = 0;

    constructor(private productService: ProductService) {}

    ngOnInit() {
        this.loadProducts();
    }

    loadProducts() {
        this.productService.getProducts().subscribe(products => {
            this.products = products;
            this.filteredProducts = products;
            this.calculateInventoryStats();
            this.extractCategories();
        });
    }

    private calculateInventoryStats() {
        this.totalProducts = this.products.length;
        this.totalValue = this.products.reduce((sum, p) => sum + (p.stock * p.price), 0);
        this.lowStockCount = this.products.filter(p => p.stock <= p.minStock * 2 && p.stock > p.minStock).length;
        this.criticalStockCount = this.products.filter(p => p.stock <= p.minStock).length;
    }

    private extractCategories() {
        this.categories = [...new Set(this.products.map(p => p.category))];
    }

    filterProducts() {
        this.filteredProducts = this.products.filter(product => {
            const matchesSearch = !this.searchTerm || 
                product.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                product.description.toLowerCase().includes(this.searchTerm.toLowerCase());
            
            const matchesCategory = !this.selectedCategory || product.category === this.selectedCategory;
            const matchesStatus = !this.selectedStatus || product.status === this.selectedStatus;
            
            let matchesStockLevel = true;
            if (this.selectedStockLevel === 'critical') {
                matchesStockLevel = product.stock <= product.minStock;
            } else if (this.selectedStockLevel === 'low') {
                matchesStockLevel = product.stock <= product.minStock * 2 && product.stock > product.minStock;
            } else if (this.selectedStockLevel === 'normal') {
                matchesStockLevel = product.stock > product.minStock * 2;
            }
            
            return matchesSearch && matchesCategory && matchesStatus && matchesStockLevel;
        });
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

    getStockPercentage(stock: number, minStock: number): number {
        const targetStock = minStock * 3; // Stock objetivo es 3x el mínimo
        return Math.min((stock / targetStock) * 100, 100);
    }

    getLocationColor(location: string): string {
        const colors = ['primary', 'success', 'info', 'warning', 'secondary'];
        const index = location.charCodeAt(0) % colors.length;
        return colors[index];
    }

    clearFilters() {
        this.searchTerm = '';
        this.selectedCategory = '';
        this.selectedStatus = '';
        this.selectedStockLevel = '';
        this.filterProducts();
    }
}


