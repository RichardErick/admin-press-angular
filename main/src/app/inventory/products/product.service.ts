import { Injectable } from '@angular/core';
import { from, Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { DatabaseService } from '../../services/database.service';

export interface Product {
    id?: number;
    name: string;
    description: string;
    category: string;
    stock: number;
    price: number;
    location: string;
    status: 'active' | 'inactive' | 'discontinued';
    minStock: number;
    maxStock: number;
    unit: string;
    supplier: string;
    barcode?: string;
    sku: string;
    imageUrl?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface ProductFilters {
    search?: string;
    category?: string;
    location?: string;
    status?: string;
    minPrice?: number;
    maxPrice?: number;
    lowStock?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
    constructor(private db: DatabaseService) {}

    getProducts(): Observable<Product[]> {
        return this.db.getAll<Product>('products').pipe(
            map(products => products.map(p => ({
                ...p,
                createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
                updatedAt: p.updatedAt ? new Date(p.updatedAt) : new Date()
            }))),
            catchError(error => {
                console.error('Error getting products:', error);
                return of([]);
            })
        );
    }

    getProduct(id: number): Observable<Product | undefined> {
        return this.db.get<Product>('products', id).pipe(
            map(product => product ? {
                ...product,
                createdAt: product.createdAt ? new Date(product.createdAt) : new Date(),
                updatedAt: product.updatedAt ? new Date(product.updatedAt) : new Date()
            } : undefined),
            catchError(error => {
                console.error('Error getting product:', error);
                return of(undefined);
            })
        );
    }

    searchProducts(filters: ProductFilters): Observable<Product[]> {
        return this.getProducts().pipe(
            map(products => {
                let filtered = [...products];

                if (filters.search) {
                    const search = filters.search.toLowerCase();
                    filtered = filtered.filter(p => 
                        p.name.toLowerCase().includes(search) ||
                        p.description.toLowerCase().includes(search) ||
                        p.sku?.toLowerCase().includes(search) ||
                        p.barcode?.includes(search)
                    );
                }

                if (filters.category) {
                    filtered = filtered.filter(p => p.category === filters.category);
                }

                if (filters.location) {
                    filtered = filtered.filter(p => p.location === filters.location);
                }

                if (filters.status) {
                    filtered = filtered.filter(p => p.status === filters.status);
                }

                if (filters.minPrice !== undefined) {
                    filtered = filtered.filter(p => p.price >= filters.minPrice!);
                }

                if (filters.maxPrice !== undefined) {
                    filtered = filtered.filter(p => p.price <= filters.maxPrice!);
                }

                if (filters.lowStock) {
                    filtered = filtered.filter(p => p.stock <= p.minStock);
                }

                return filtered;
            }),
            catchError(error => {
                console.error('Error searching products:', error);
                return of([]);
            })
        );
    }

    addProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Observable<Product> {
        const newProduct: Product = { 
            ...product, 
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        return this.db.add<Product>('products', newProduct).pipe(
            map(addedProduct => ({
                ...addedProduct,
                createdAt: addedProduct.createdAt ? new Date(addedProduct.createdAt) : new Date(),
                updatedAt: addedProduct.updatedAt ? new Date(addedProduct.updatedAt) : new Date()
            })),
            catchError(error => {
                console.error('Error adding product:', error);
                throw error;
            })
        );
    }

    updateProduct(id: number, product: Partial<Product>): Observable<Product | undefined> {
        const updateData = { ...product, updatedAt: new Date() };
        
        return this.db.update<Product>('products', id, updateData).pipe(
            map(updatedProduct => updatedProduct ? {
                ...updatedProduct,
                createdAt: updatedProduct.createdAt ? new Date(updatedProduct.createdAt) : new Date(),
                updatedAt: updatedProduct.updatedAt ? new Date(updatedProduct.updatedAt) : new Date()
            } : undefined),
            catchError(error => {
                console.error('Error updating product:', error);
                throw error;
            })
        );
    }

    deleteProduct(id: number): Observable<boolean> {
        return this.db.delete('products', id).pipe(
            catchError(error => {
                console.error('Error deleting product:', error);
                return of(false);
            })
        );
    }

    getCategories(): Observable<string[]> {
        return this.db.getAll<{name: string}>('categories').pipe(
            map(categories => categories.map(c => c.name)),
            catchError(error => {
                console.error('Error getting categories:', error);
                return of([]);
            })
        );
    }

    getLocations(): Observable<string[]> {
        return this.db.getAll<{name: string}>('locations').pipe(
            map(locations => locations.map(l => l.name)),
            catchError(error => {
                console.error('Error getting locations:', error);
                return of([]);
            })
        );
    }

    getSuppliers(): Observable<string[]> {
        return this.db.getAll<{name: string}>('suppliers').pipe(
            map(suppliers => suppliers.map(s => s.name)),
            catchError(error => {
                console.error('Error getting suppliers:', error);
                return of([]);
            })
        );
    }

    getLowStockProducts(): Observable<Product[]> {
        return this.getProducts().pipe(
            map(products => products.filter(p => p.stock <= p.minStock)),
            catchError(error => {
                console.error('Error getting low stock products:', error);
                return of([]);
            })
        );
    }

    getProductStats(): Observable<{
        total: number;
        active: number;
        inactive: number;
        lowStock: number;
        totalValue: number;
        categories: { [key: string]: number };
    }> {
        return this.getProducts().pipe(
            map(products => {
                const stats = {
                    total: products.length,
                    active: products.filter(p => p.status === 'active').length,
                    inactive: products.filter(p => p.status === 'inactive').length,
                    lowStock: products.filter(p => p.stock <= p.minStock).length,
                    totalValue: products.reduce((sum, p) => sum + (p.stock * p.price), 0),
                    categories: {} as { [key: string]: number }
                };

                products.forEach(p => {
                    stats.categories[p.category] = (stats.categories[p.category] || 0) + 1;
                });

                return stats;
            }),
            catchError(error => {
                console.error('Error getting product stats:', error);
                return of({
                    total: 0,
                    active: 0,
                    inactive: 0,
                    lowStock: 0,
                    totalValue: 0,
                    categories: {}
                });
            })
        );
    }

    // Métodos adicionales para gestión de inventario
    updateStock(productId: number, quantity: number, type: 'add' | 'subtract'): Observable<Product | undefined> {
        return this.getProduct(productId).pipe(
            switchMap(product => {
                if (!product) return of(undefined);
                
                const newStock = type === 'add' 
                    ? product.stock + quantity 
                    : Math.max(0, product.stock - quantity);
                
                return this.updateProduct(productId, { stock: newStock });
            }),
            catchError(error => {
                console.error('Error updating stock:', error);
                throw error;
            })
        );
    }

    bulkUpdate(updates: { id: number; updates: Partial<Product> }[]): Observable<boolean> {
        const updatePromises = updates.map(update => 
            this.updateProduct(update.id, update.updates).toPromise()
        );
        
        return from(Promise.all(updatePromises)).pipe(
            map(() => true),
            catchError(error => {
                console.error('Error in bulk update:', error);
                return of(false);
            })
        );
    }

    // Métodos de exportación e importación
    exportProducts(): Observable<string> {
        return this.getProducts().pipe(
            map(products => {
                const csvContent = this.generateCSV(products);
                return csvContent;
            }),
            catchError(error => {
                console.error('Error exporting products:', error);
                throw error;
            })
        );
    }

    private generateCSV(products: Product[]): string {
        const headers = ['ID', 'Nombre', 'Descripción', 'Categoría', 'Stock', 'Precio', 'Ubicación', 'Estado', 'Stock Mínimo', 'Proveedor', 'SKU', 'Código de Barras', 'Fecha Creación', 'Fecha Actualización'];
        const rows = products.map(p => [
            p.id || '',
            p.name,
            p.description,
            p.category,
            p.stock,
            p.price,
            p.location,
            p.status,
            p.minStock,
            p.supplier || '',
            p.sku || '',
            p.barcode || '',
            p.createdAt?.toISOString() || '',
            p.updatedAt?.toISOString() || ''
        ]);
        
        return [headers, ...rows].map(row => 
            row.map(cell => `"${cell}"`).join(',')
        ).join('\n');
    }
}
