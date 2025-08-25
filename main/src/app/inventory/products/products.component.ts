import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { ProductModalComponent } from '../components/product-modal/product-modal.component';
import { Product, ProductFilters, ProductService } from './product.service';

interface SortConfig {
    field: keyof Product;
    direction: 'asc' | 'desc';
}

@Component({
    selector: 'app-inventory-products',
    templateUrl: './products.component.html'
})
export class ProductsComponent implements OnInit {
    products: Product[] = [];
    filteredProducts: Product[] = [];
    displayProducts: Product[] = [];
    
    // Filtros
    filters: ProductFilters = {};
    searchTerm: string = '';
    selectedCategory: string = '';
    selectedLocation: string = '';
    selectedStatus: string = '';
    minPrice: number | undefined;
    maxPrice: number | undefined;
    lowStockOnly: boolean = false;
    

    
    // Datos de referencia
    categories: string[] = [];
    locations: string[] = [];
    suppliers: string[] = [];
    
    // Paginación
    currentPage: number = 1;
    pageSize: number = 10;
    totalPages: number = 1;
    
    // Ordenamiento
    sortConfig: SortConfig = { field: 'id', direction: 'asc' };
    
    // Estadísticas
    stats = {
        total: 0,
        active: 0,
        inactive: 0,
        lowStock: 0,
        totalValue: 0
    };
    
    // Mensajes
    message: { type: 'success' | 'error' | 'info', text: string } | null = null;

    constructor(
        private productService: ProductService,
        private modalService: NgbModal
    ) {}

    ngOnInit() {
        this.loadInitialData();
    }

    loadInitialData() {
        this.loadProducts();
        this.loadCategories();
        this.loadLocations();
        this.loadSuppliers();
        this.loadStats();
    }

    loadProducts() {
        this.productService.getProducts().subscribe(products => {
            this.products = products;
            this.applyFilters();
        });
    }

    loadCategories() {
        this.productService.getCategories().subscribe(categories => {
            this.categories = categories;
        });
    }

    loadLocations() {
        this.productService.getLocations().subscribe(locations => {
            this.locations = locations;
        });
    }

    loadSuppliers() {
        this.productService.getSuppliers().subscribe(suppliers => {
            this.suppliers = suppliers;
        });
    }

    loadStats() {
        this.productService.getProductStats().subscribe(stats => {
            this.stats = stats;
        });
    }

    applyFilters() {
        this.filters = {
            search: this.searchTerm || undefined,
            category: this.selectedCategory || undefined,
            location: this.selectedLocation || undefined,
            status: this.selectedStatus || undefined,
            minPrice: this.minPrice,
            maxPrice: this.maxPrice,
            lowStock: this.lowStockOnly || undefined
        };

        this.productService.searchProducts(this.filters).subscribe(products => {
            this.filteredProducts = products;
            this.applySorting();
            this.updatePagination();
        });
    }

    applySorting() {
        this.filteredProducts.sort((a, b) => {
            const aValue = a[this.sortConfig.field];
            const bValue = b[this.sortConfig.field];
            
            if (aValue == null && bValue == null) return 0;
            if (aValue == null) return this.sortConfig.direction === 'asc' ? -1 : 1;
            if (bValue == null) return this.sortConfig.direction === 'asc' ? 1 : -1;
            
            if (aValue < bValue) {
                return this.sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return this.sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
        
        this.updatePagination();
    }

    sortBy(field: keyof Product) {
        if (this.sortConfig.field === field) {
            this.sortConfig.direction = this.sortConfig.direction === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortConfig.field = field;
            this.sortConfig.direction = 'asc';
        }
        this.applySorting();
    }

    updatePagination() {
        this.totalPages = Math.ceil(this.filteredProducts.length / this.pageSize);
        this.currentPage = Math.min(this.currentPage, this.totalPages);
        if (this.currentPage < 1) this.currentPage = 1;
        
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        this.displayProducts = this.filteredProducts.slice(startIndex, endIndex);
    }

    onPageChange(page: number) {
        this.currentPage = page;
        this.updatePagination();
    }

    addProduct() {
        const modalRef = this.modalService.open(ProductModalComponent, {
            size: 'lg',
            backdrop: 'static',
            keyboard: false,
            centered: true
        });
        
        modalRef.componentInstance.isEditMode = false;
        
        modalRef.result.then((product: Product) => {
            this.productService.addProduct(product).subscribe(() => {
                Swal.fire({
                    icon: 'success',
                    title: '¡Producto Agregado!',
                    text: 'El producto se ha agregado correctamente al inventario',
                    confirmButtonColor: '#3085d6',
                    timer: 2000,
                    timerProgressBar: true
                });
                this.loadProducts();
                this.loadStats();
            }, error => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'No se pudo agregar el producto. Inténtalo de nuevo.',
                    confirmButtonColor: '#d33'
                });
            });
        }, () => {
            // Modal cerrado sin guardar
        });
    }

    editProduct(product: Product) {
        const modalRef = this.modalService.open(ProductModalComponent, {
            size: 'lg',
            backdrop: 'static',
            keyboard: false,
            centered: true
        });
        
        modalRef.componentInstance.product = { ...product };
        modalRef.componentInstance.isEditMode = true;
        
        modalRef.result.then((updatedProduct: Product) => {
            this.productService.updateProduct(product.id!, updatedProduct).subscribe(() => {
                Swal.fire({
                    icon: 'success',
                    title: '¡Producto Actualizado!',
                    text: 'El producto se ha actualizado correctamente',
                    confirmButtonColor: '#3085d6',
                    timer: 2000,
                    timerProgressBar: true
                });
                this.loadProducts();
                this.loadStats();
            }, error => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'No se pudo actualizar el producto. Inténtalo de nuevo.',
                    confirmButtonColor: '#d33'
                });
            });
        }, () => {
            // Modal cerrado sin guardar
        });
    }

    deleteProduct(id: number) {
        Swal.fire({
            title: '¿Estás seguro?',
            text: "Esta acción no se puede deshacer. El producto será eliminado permanentemente.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                this.productService.deleteProduct(id).subscribe(success => {
                    if (success) {
                        Swal.fire({
                            icon: 'success',
                            title: '¡Eliminado!',
                            text: 'El producto ha sido eliminado correctamente',
                            confirmButtonColor: '#3085d6',
                            timer: 2000,
                            timerProgressBar: true
                        });
                        this.loadProducts();
                        this.loadStats();
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'No se pudo eliminar el producto',
                            confirmButtonColor: '#d33'
                        });
                    }
                });
            }
        });
    }



    clearFilters() {
        this.searchTerm = '';
        this.selectedCategory = '';
        this.selectedLocation = '';
        this.selectedStatus = '';
        this.minPrice = undefined;
        this.maxPrice = undefined;
        this.lowStockOnly = false;
        this.applyFilters();
    }

    exportProducts() {
        Swal.fire({
            title: 'Exportando productos...',
            text: 'Preparando archivo CSV',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        this.productService.exportProducts().subscribe(
            csvContent => {
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                link.setAttribute('href', url);
                link.setAttribute('download', `productos_${new Date().toISOString().split('T')[0]}.csv`);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                Swal.fire({
                    icon: 'success',
                    title: '¡Exportación Completada!',
                    text: 'El archivo CSV se ha descargado correctamente',
                    confirmButtonColor: '#3085d6',
                    timer: 3000,
                    timerProgressBar: true
                });
            },
            error => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error de Exportación',
                    text: 'No se pudo exportar los productos. Inténtalo de nuevo.',
                    confirmButtonColor: '#d33'
                });
            }
        );
    }

    getStockStatus(stock: number, minStock: number): string {
        if (stock <= minStock) return 'danger';
        if (stock <= minStock * 2) return 'warning';
        return 'success';
    }

    getStockStatusText(stock: number, minStock: number): string {
        if (stock <= minStock) return 'Crítico';
        if (stock <= minStock * 2) return 'Bajo';
        return 'Normal';
    }

    showMessage(type: 'success' | 'error' | 'info', text: string) {
        this.message = { type, text };
        setTimeout(() => this.clearMessage(), 5000);
    }

    clearMessage() {
        this.message = null;
    }

    getSortIcon(field: keyof Product): string {
        if (this.sortConfig.field !== field) return 'mdi mdi-sort';
        return this.sortConfig.direction === 'asc' ? 'mdi mdi-sort-ascending' : 'mdi mdi-sort-descending';
    }

    getPageNumbers(): number[] {
        const pages: number[] = [];
        const maxVisible = 5;
        let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(this.totalPages, start + maxVisible - 1);
        
        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1);
        }
        
        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        
        return pages;
    }

    // Propiedad para usar Math en el template
    get Math() {
        return Math;
    }
}


