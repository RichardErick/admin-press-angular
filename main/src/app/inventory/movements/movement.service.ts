import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Movement {
    id: number;
    type: 'entry' | 'exit';
    productId: number;
    productName: string;
    quantity: number;
    price?: number;
    supplier?: string;
    responsible: string;
    reason?: string;
    date: Date;
}

@Injectable({ providedIn: 'root' })
export class MovementService {
    private movements: Movement[] = [
        { 
            id: 1, 
            type: 'entry', 
            productId: 1, 
            productName: 'Laptop HP', 
            quantity: 10, 
            price: 850.00, 
            supplier: 'HP Distribuidor', 
            responsible: 'Juan Pérez', 
            date: new Date('2024-01-15') 
        },
        { 
            id: 2, 
            type: 'exit', 
            productId: 2, 
            productName: 'Mouse Inalámbrico', 
            quantity: 5, 
            responsible: 'María García', 
            reason: 'Venta', 
            date: new Date('2024-01-16') 
        },
        { 
            id: 3, 
            type: 'entry', 
            productId: 3, 
            productName: 'Teclado Mecánico', 
            quantity: 15, 
            price: 120.00, 
            supplier: 'Corsair', 
            responsible: 'Carlos López', 
            date: new Date('2024-01-17') 
        }
    ];

    getMovements(): Observable<Movement[]> {
        return of(this.movements);
    }

    getMovement(id: number): Observable<Movement | undefined> {
        return of(this.movements.find(m => m.id === id));
    }

    addMovement(movement: Omit<Movement, 'id'>): Observable<Movement> {
        const newMovement = { ...movement, id: this.getNextId() };
        this.movements.push(newMovement);
        
        console.log('Movimiento agregado:', newMovement);
        console.log('Total de movimientos:', this.movements.length);
        
        return of(newMovement);
    }

    getMovementsByProduct(productId: number): Observable<Movement[]> {
        return of(this.movements.filter(m => m.productId === productId));
    }

    getMovementsByDateRange(startDate: Date, endDate: Date): Observable<Movement[]> {
        return of(this.movements.filter(m => 
            m.date >= startDate && m.date <= endDate
        ));
    }

    getMovementsByType(type: 'entry' | 'exit'): Observable<Movement[]> {
        const filtered = this.movements.filter(m => m.type === type);
        console.log(`Movimientos de tipo ${type}:`, filtered);
        return of(filtered);
    }

    getMovementsCount(): Observable<{ entries: number, exits: number, total: number }> {
        const entries = this.movements.filter(m => m.type === 'entry').length;
        const exits = this.movements.filter(m => m.type === 'exit').length;
        const total = this.movements.length;
        
        console.log('Estadísticas de movimientos:', { entries, exits, total });
        return of({ entries, exits, total });
    }

    deleteMovement(movementId: number): Observable<boolean> {
        const index = this.movements.findIndex(m => m.id === movementId);
        if (index !== -1) {
            this.movements.splice(index, 1);
            console.log(`Movimiento ${movementId} eliminado`);
            return of(true);
        }
        console.log(`Movimiento ${movementId} no encontrado`);
        return of(false);
    }

    canDeleteMovement(movementId: number, currentUser: string): Observable<boolean> {
        const movement = this.movements.find(m => m.id === movementId);
        if (!movement) return of(false);
        
        // Solo el admin puede borrar movimientos
        const isAdmin = currentUser.toLowerCase() === 'admin';
        
        console.log(`Usuario ${currentUser} (Admin: ${isAdmin}) puede borrar movimiento ${movementId}: ${isAdmin}`);
        
        return of(isAdmin);
    }

    private getNextId(): number {
        return Math.max(...this.movements.map(m => m.id)) + 1;
    }
}
