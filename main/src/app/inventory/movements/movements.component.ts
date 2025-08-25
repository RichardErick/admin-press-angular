import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { AuthService } from '../../auth/auth.service';
import { Product, ProductService } from '../products/product.service';
import { Movement, MovementService } from './movement.service';

@Component({
    selector: 'app-inventory-movements',
    templateUrl: './movements.component.html'
})
export class MovementsComponent implements OnInit {
    movements: Movement[] = [];
    products: Product[] = [];
    filteredMovements: Movement[] = [];
    
    showEntryForm: boolean = false;
    showExitForm: boolean = false;
    
    // Usuario actual del sistema (viene del servicio de autenticación)
    currentUser: string = '';
    
    entryForm: Partial<Movement> = {
        type: 'entry',
        quantity: 0,
        price: 0,
        supplier: '',
        responsible: '',
        date: new Date()
    };
    
    exitForm: Partial<Movement> = {
        type: 'exit',
        quantity: 0,
        responsible: '',
        reason: '',
        date: new Date()
    };
    
    selectedProductId: number = 0;
    selectedProduct: Product | null = null;
    
    searchTerm: string = '';
    selectedType: string = '';
    startDate: string = '';
    endDate: string = '';

    constructor(
        private movementService: MovementService,
        private productService: ProductService,
        private authService: AuthService
    ) {}

    ngOnInit() {
        this.loadMovements();
        this.loadProducts();
        this.loadCurrentUser();
    }

    loadMovements() {
        this.movementService.getMovements().subscribe(movements => {
            this.movements = movements;
            this.filteredMovements = movements;
        });
    }

    loadProducts() {
        this.productService.getProducts().subscribe(products => {
            this.products = products;
        });
    }

    loadCurrentUser() {
        // Obtener el usuario autenticado del servicio de autenticación
        const role = this.authService.getRole();
        if (role === 'admin') {
            this.currentUser = 'Admin';
        } else if (role === 'user') {
            this.currentUser = 'Usuario';
        } else {
            // Si no hay usuario autenticado, por defecto es usuario (sin permisos)
            this.currentUser = 'Usuario';
        }
        console.log('👤 Usuario autenticado:', this.currentUser, 'Rol:', role);
        
        // Verificar permisos de borrado
        const canDelete = this.currentUser.toLowerCase() === 'admin';
        console.log('🔒 Permisos de borrado:', canDelete ? 'SÍ' : 'NO');
    }

    onProductChange() {
        console.log('=== CAMBIO DE PRODUCTO ===');
        console.log('Producto seleccionado ID:', this.selectedProductId);
        console.log('Tipo de selectedProductId:', typeof this.selectedProductId);
        console.log('Productos disponibles:', this.products);
        
        // Convertir a número si es string
        const productId = Number(this.selectedProductId);
        console.log('ProductId convertido:', productId);
        
        this.selectedProduct = this.products.find(p => p.id === productId) || null;
        
        if (this.selectedProduct) {
            console.log('✅ Producto encontrado:', this.selectedProduct);
            
            // Actualizar formulario de entrada
            this.entryForm.productId = this.selectedProduct.id;
            this.entryForm.productName = this.selectedProduct.name;
            
            // Actualizar formulario de salida
            this.exitForm.productId = this.selectedProduct.id;
            this.exitForm.productName = this.selectedProduct.name;
            
            console.log('✅ Formulario de entrada actualizado:', this.entryForm);
            console.log('✅ Formulario de salida actualizado:', this.exitForm);
            
            // Verificar que se asignó correctamente
            setTimeout(() => {
                console.log('🔍 Verificación después de asignación:');
                console.log('EntryForm.productId:', this.entryForm.productId);
                console.log('EntryForm.productName:', this.entryForm.productName);
                console.log('ExitForm.productId:', this.exitForm.productId);
                console.log('ExitForm.productName:', this.exitForm.productName);
            }, 100);
            
        } else {
            console.log('❌ No se encontró el producto con ID:', productId);
            console.log('Productos disponibles:', this.products.map(p => ({ id: p.id, name: p.name })));
            
            // Limpiar formularios si no hay producto seleccionado
            this.entryForm.productId = undefined;
            this.entryForm.productName = undefined;
            this.exitForm.productId = undefined;
            this.exitForm.productName = undefined;
        }
    }

    openEntryForm() {
        this.showEntryForm = true;
        this.showExitForm = false;
        this.resetEntryForm();
        
        // Si hay un producto seleccionado, asignarlo al formulario
        if (this.selectedProductId && this.selectedProduct) {
            console.log('🔄 Abriendo formulario de entrada con producto pre-seleccionado');
            this.entryForm.productId = this.selectedProduct.id;
            this.entryForm.productName = this.selectedProduct.name;
            console.log('✅ Formulario de entrada inicializado:', this.entryForm);
        }
    }

    openExitForm() {
        this.showExitForm = true;
        this.showEntryForm = false;
        this.resetExitForm();
        
        // Si hay un producto seleccionado, asignarlo al formulario
        if (this.selectedProductId && this.selectedProduct) {
            console.log('🔄 Abriendo formulario de salida con producto pre-seleccionado');
            this.exitForm.productId = this.selectedProduct.id;
            this.exitForm.productName = this.selectedProduct.name;
            console.log('✅ Formulario de salida inicializado:', this.exitForm);
        }
    }

    resetEntryForm() {
        this.entryForm = {
            type: 'entry',
            quantity: 0,
            price: 0,
            supplier: '',
            responsible: '',
            date: new Date()
        };
        this.selectedProductId = 0;
        this.selectedProduct = null;
    }

    resetExitForm() {
        this.exitForm = {
            type: 'exit',
            quantity: 0,
            responsible: '',
            reason: '',
            date: new Date()
        };
        this.selectedProductId = 0;
        this.selectedProduct = null;
    }

    saveEntry() {
        console.log('Intentando guardar entrada:', this.entryForm);
        
        if (!this.entryForm.productId) {
            console.error('Error: No se ha seleccionado un producto');
            
            Swal.fire({
                title: 'Producto Requerido',
                text: 'Por favor selecciona un producto',
                icon: 'warning',
                confirmButtonColor: '#ffc107',
                confirmButtonText: 'Entendido',
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: false
            });
            return;
        }
        
        if (!this.entryForm.quantity || this.entryForm.quantity <= 0) {
            console.error('Error: La cantidad debe ser mayor a 0');
            
            Swal.fire({
                title: 'Cantidad Inválida',
                text: 'La cantidad debe ser mayor a 0',
                icon: 'warning',
                confirmButtonColor: '#ffc107',
                confirmButtonText: 'Entendido',
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: false
            });
            return;
        }
        
        if (!this.entryForm.responsible || this.entryForm.responsible.trim() === '') {
            console.error('Error: El responsable es requerido');
            
            Swal.fire({
                title: 'Responsable Requerido',
                text: 'Por favor ingresa el responsable',
                icon: 'warning',
                confirmButtonColor: '#ffc107',
                confirmButtonText: 'Entendido',
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: false
            });
            return;
        }
        
        if (!this.entryForm.price || this.entryForm.price <= 0) {
            console.error('Error: El precio debe ser mayor a 0');
            
            Swal.fire({
                title: 'Precio Inválido',
                text: 'Por favor ingresa un precio válido mayor a 0',
                icon: 'warning',
                confirmButtonColor: '#ffc107',
                confirmButtonText: 'Entendido',
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: false
            });
            return;
        }
        
        // Crear el movimiento completo
        const movement: Movement = {
            id: 0, // Se asignará automáticamente
            type: 'entry',
            productId: this.entryForm.productId!,
            productName: this.entryForm.productName!,
            quantity: this.entryForm.quantity!,
            price: this.entryForm.price!,
            supplier: this.entryForm.supplier || '',
            responsible: this.entryForm.responsible!,
            date: this.entryForm.date || new Date()
        };
        
        console.log('Movimiento a guardar:', movement);
        
        this.movementService.addMovement(movement).subscribe({
            next: (savedMovement) => {
                console.log('Entrada guardada exitosamente:', savedMovement);
                
                // Mostrar éxito con SweetAlert2
                Swal.fire({
                    title: '¡Entrada Registrada!',
                    html: `
                        <div class="text-center">
                            <div class="mb-3">
                                <i class="mdi mdi-check-circle" style="font-size: 3rem; color: #28a745;"></i>
                            </div>
                            <h5>La entrada se ha registrado exitosamente</h5>
                            <div class="alert alert-success">
                                <strong>📦 Producto:</strong> ${savedMovement.productName}<br>
                                <strong>🔢 Cantidad:</strong> ${savedMovement.quantity}<br>
                                <strong>💰 Precio:</strong> $${savedMovement.price}<br>
                                <strong>👤 Responsable:</strong> ${savedMovement.responsible}<br>
                                <strong>📅 Fecha:</strong> ${new Date(savedMovement.date).toLocaleDateString()}
                            </div>
                            <p class="text-muted">El stock se ha actualizado automáticamente.</p>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonColor: '#28a745',
                    confirmButtonText: 'Aceptar',
                    timer: 4000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
                
                this.loadMovements();
                this.showEntryForm = false;
                this.resetEntryForm();
            },
            error: (error) => {
                console.error('Error al guardar la entrada:', error);
                
                // Mostrar error con SweetAlert2
                Swal.fire({
                    title: 'Error al Registrar',
                    text: 'No se pudo registrar la entrada. Por favor intenta de nuevo.',
                    icon: 'error',
                    confirmButtonColor: '#dc3545',
                    confirmButtonText: 'Aceptar',
                    timer: 5000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
            }
        });
    }

    saveExit() {
        console.log('=== INTENTANDO GUARDAR SALIDA ===');
        console.log('Formulario completo:', this.exitForm);
        console.log('ProductId:', this.exitForm.productId);
        console.log('ProductName:', this.exitForm.productName);
        console.log('Cantidad:', this.exitForm.quantity);
        console.log('Responsable:', this.exitForm.responsible);
        console.log('Producto seleccionado:', this.selectedProduct);
        console.log('ID del producto seleccionado:', this.selectedProductId);
        
        // Verificar si hay un producto seleccionado pero no asignado al formulario
        if (this.selectedProductId && !this.exitForm.productId) {
            console.log('🔄 Producto seleccionado pero no asignado al formulario, reasignando...');
            this.exitForm.productId = Number(this.selectedProductId);
            this.exitForm.productName = this.selectedProduct?.name || '';
        }
        
        if (!this.exitForm.productId) {
            console.error('❌ Error: No se ha seleccionado un producto');
            console.error('exitForm.productId:', this.exitForm.productId);
            console.error('selectedProductId:', this.selectedProductId);
            console.error('selectedProduct:', this.selectedProduct);
            
            Swal.fire({
                title: 'Producto Requerido',
                text: 'Por favor selecciona un producto',
                icon: 'warning',
                confirmButtonColor: '#ffc107',
                confirmButtonText: 'Entendido',
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: false
            });
            return;
        }
        
        if (!this.exitForm.quantity || this.exitForm.quantity <= 0) {
            console.error('Error: La cantidad debe ser mayor a 0');
            
            Swal.fire({
                title: 'Cantidad Inválida',
                text: 'La cantidad debe ser mayor a 0',
                icon: 'warning',
                confirmButtonColor: '#ffc107',
                confirmButtonText: 'Entendido',
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: false
            });
            return;
        }
        
        if (!this.exitForm.responsible || this.exitForm.responsible.trim() === '') {
            console.error('Error: El responsable es requerido');
            
            Swal.fire({
                title: 'Responsable Requerido',
                text: 'Por favor ingresa el responsable',
                icon: 'warning',
                confirmButtonColor: '#ffc107',
                confirmButtonText: 'Entendido',
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: false
            });
            return;
        }
        
        // Verificar que el producto tenga stock suficiente
        const product = this.products.find(p => p.id === this.exitForm.productId);
        if (product && product.stock < this.exitForm.quantity) {
            console.error('Error: Stock insuficiente');
            
            Swal.fire({
                title: 'Stock Insuficiente',
                html: `
                    <div class="text-center">
                        <div class="mb-3">
                            <i class="mdi mdi-alert-circle" style="font-size: 3rem; color: #dc3545;"></i>
                        </div>
                        <h5>No hay suficiente stock disponible</h5>
                        <div class="alert alert-danger">
                            <strong>Stock actual: ${product.stock} unidades</strong><br>
                            <strong>Cantidad solicitada: ${this.exitForm.quantity} unidades</strong>
                        </div>
                        <p class="text-muted">Por favor ajusta la cantidad o contacta al administrador.</p>
                    </div>
                `,
                icon: 'error',
                confirmButtonColor: '#dc3545',
                confirmButtonText: 'Entendido',
                timer: 5000,
                timerProgressBar: true,
                showConfirmButton: false
            });
            return;
        }
        
        // Crear el movimiento completo
        const movement: Movement = {
            id: 0, // Se asignará automáticamente
            type: 'exit',
            productId: this.exitForm.productId!,
            productName: this.exitForm.productName!,
            quantity: this.exitForm.quantity!,
            responsible: this.exitForm.responsible!,
            reason: this.exitForm.reason || '',
            date: this.exitForm.date || new Date()
        };
        
        console.log('Movimiento a guardar:', movement);
        
        this.movementService.addMovement(movement).subscribe({
            next: (savedMovement) => {
                console.log('Salida guardada exitosamente:', savedMovement);
                
                // Mostrar éxito con SweetAlert2
                Swal.fire({
                    title: '¡Salida Registrada!',
                    html: `
                        <div class="text-center">
                            <div class="mb-3">
                                <i class="mdi mdi-check-circle" style="font-size: 3rem; color: #28a745;"></i>
                            </div>
                            <h5>La salida se ha registrado exitosamente</h5>
                            <div class="alert alert-success">
                                <strong>📦 Producto:</strong> ${savedMovement.productName}<br>
                                <strong>🔢 Cantidad:</strong> ${savedMovement.quantity}<br>
                                <strong>👤 Responsable:</strong> ${savedMovement.responsible}<br>
                                <strong>📅 Fecha:</strong> ${new Date(savedMovement.date).toLocaleDateString()}
                            </div>
                            <p class="text-muted">El stock se ha actualizado automáticamente.</p>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonColor: '#28a745',
                    confirmButtonText: 'Aceptar',
                    timer: 4000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
                
                this.loadMovements();
                this.showExitForm = false;
                this.resetExitForm();
            },
            error: (error) => {
                console.error('Error al guardar la salida:', error);
                
                // Mostrar error con SweetAlert2
                Swal.fire({
                    title: 'Error al Registrar',
                    text: 'No se pudo registrar la salida. Por favor intenta de nuevo.',
                    icon: 'error',
                    confirmButtonColor: '#dc3545',
                    confirmButtonText: 'Aceptar',
                    timer: 5000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
            }
        });
    }

    cancelForm() {
        this.showEntryForm = false;
        this.showExitForm = false;
        this.resetEntryForm();
        this.resetExitForm();
    }

    filterMovements() {
        this.filteredMovements = this.movements.filter(movement => {
            const matchesSearch = !this.searchTerm || 
                movement.productName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                movement.responsible.toLowerCase().includes(this.searchTerm.toLowerCase());
            
            const matchesType = !this.selectedType || movement.type === this.selectedType;
            
            let matchesDate = true;
            if (this.startDate && this.endDate) {
                const start = new Date(this.startDate);
                const end = new Date(this.endDate);
                matchesDate = movement.date >= start && movement.date <= end;
            }
            
            return matchesSearch && matchesType && matchesDate;
        });
    }

    getMovementTypeClass(type: 'entry' | 'exit'): string {
        return type === 'entry' ? 'success' : 'danger';
    }

    getMovementTypeText(type: 'entry' | 'exit'): string {
        return type === 'entry' ? 'Entrada' : 'Salida';
    }

    debugMovements() {
        console.log('=== DEBUG MOVIMIENTOS ===');
        console.log('Movimientos totales:', this.movements);
        console.log('Movimientos filtrados:', this.filteredMovements);
        console.log('Productos disponibles:', this.products);
        console.log('Formulario de entrada:', this.entryForm);
        console.log('Formulario de salida:', this.exitForm);
        console.log('Producto seleccionado:', this.selectedProduct);
        console.log('ID del producto seleccionado:', this.selectedProductId);
        
        // Obtener estadísticas del servicio
        this.movementService.getMovementsCount().subscribe(stats => {
            console.log('Estadísticas del servicio:', stats);
        });
        
        this.movementService.getMovementsByType('exit').subscribe(exits => {
            console.log('Movimientos de salida del servicio:', exits);
        });
        
        // Mostrar resumen en SweetAlert2
        Swal.fire({
            title: 'Debug de Movimientos',
            html: `
                <div class="text-left">
                    <div class="row">
                        <div class="col-6">
                            <strong>📊 Total Movimientos:</strong><br>
                            <span class="badge badge-primary">${this.movements.length}</span>
                        </div>
                        <div class="col-6">
                            <strong>👤 Usuario Actual:</strong><br>
                            <span class="badge badge-${this.currentUser.toLowerCase() === 'admin' ? 'success' : 'info'}">${this.currentUser}</span>
                        </div>
                    </div>
                    <div class="row mt-2">
                        <div class="col-6">
                            <strong>📦 Productos:</strong><br>
                            <span class="badge badge-info">${this.products.length}</span>
                        </div>
                        <div class="col-6">
                            <strong>🔍 Filtrados:</strong><br>
                            <span class="badge badge-warning">${this.filteredMovements.length}</span>
                        </div>
                    </div>
                    <div class="mt-3">
                        <small class="text-muted">
                            Revisa la consola del navegador para más detalles
                        </small>
                    </div>
                </div>
            `,
            icon: 'info',
            confirmButtonColor: '#6c757d',
            confirmButtonText: 'Cerrar',
            timer: 4000,
            timerProgressBar: true,
            showConfirmButton: false
        });
    }



    canDeleteMovement(movement: Movement): boolean {
        // Solo el admin puede borrar movimientos
        return this.currentUser.toLowerCase() === 'admin';
    }

    getDeleteButtonTitle(movement: Movement): string {
        if (this.currentUser.toLowerCase() === 'admin') {
            return 'Admin: Puedes borrar cualquier movimiento';
        } else {
            return 'Solo el administrador puede borrar movimientos';
        }
    }

    getDeleteButtonMessage(movement: Movement): string {
        if (this.currentUser.toLowerCase() === 'admin') {
            return 'Admin: Autorizado';
        } else {
            return 'No autorizado';
        }
    }

    deleteMovement(movement: Movement) {
        console.log('=== INTENTANDO BORRAR MOVIMIENTO ===');
        console.log('Movimiento a borrar:', movement);
        
        // Obtener el usuario actual del sistema
        console.log('Usuario actual del sistema:', this.currentUser);
        console.log('Responsable del movimiento:', movement.responsible);
        
        // Verificar si puede borrar el movimiento
        this.movementService.canDeleteMovement(movement.id, this.currentUser).subscribe(canDelete => {
            if (canDelete) {
                console.log('✅ Usuario puede borrar el movimiento');
                
                // Mostrar confirmación con SweetAlert2
                Swal.fire({
                    title: '¿Estás seguro?',
                    html: `
                        <div class="text-left">
                            <p class="mb-3">¿Estás seguro de que quieres borrar este movimiento?</p>
                            <div class="alert alert-warning">
                                <strong>⚠️ Esta acción no se puede deshacer</strong>
                            </div>
                            <div class="row mt-3">
                                <div class="col-6">
                                    <strong>📋 Tipo:</strong><br>
                                    <span class="badge badge-${movement.type === 'entry' ? 'success' : 'danger'}">
                                        ${this.getMovementTypeText(movement.type)}
                                    </span>
                                </div>
                                <div class="col-6">
                                    <strong>📦 Producto:</strong><br>
                                    ${movement.productName}
                                </div>
                            </div>
                            <div class="row mt-2">
                                <div class="col-6">
                                    <strong>🔢 Cantidad:</strong><br>
                                    ${movement.quantity}
                                </div>
                                <div class="col-6">
                                    <strong>👤 Responsable:</strong><br>
                                    ${movement.responsible}
                                </div>
                            </div>
                            <div class="row mt-2">
                                <div class="col-12">
                                    <strong>📅 Fecha:</strong><br>
                                    ${new Date(movement.date).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    `,
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonColor: '#d33',
                    cancelButtonColor: '#3085d6',
                    confirmButtonText: 'Sí, borrar',
                    cancelButtonText: 'Cancelar',
                    width: '600px',
                    customClass: {
                        confirmButton: 'btn btn-danger',
                        cancelButton: 'btn btn-secondary'
                    }
                }).then((result) => {
                    if (result.isConfirmed) {
                        console.log('✅ Usuario confirmó el borrado');
                        
                        // Mostrar loading con SweetAlert2
                        Swal.fire({
                            title: 'Borrando movimiento...',
                            html: 'Por favor espera mientras se procesa la solicitud',
                            allowOutsideClick: false,
                            didOpen: () => {
                                Swal.showLoading();
                            }
                        });
                        
                        // Proceder con el borrado
                        this.movementService.deleteMovement(movement.id).subscribe(success => {
                            if (success) {
                                console.log('✅ Movimiento borrado exitosamente');
                                
                                                // Mostrar éxito con SweetAlert2
                Swal.fire({
                    title: '¡Eliminado!',
                    text: 'El movimiento ha sido borrado exitosamente',
                    icon: 'success',
                    confirmButtonColor: '#28a745',
                    confirmButtonText: 'Aceptar',
                    timer: 4000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
                                
                                this.loadMovements(); // Recargar la lista
                            } else {
                                console.error('❌ Error al borrar el movimiento');
                                
                                // Mostrar error con SweetAlert2
                                Swal.fire({
                                    title: 'Error',
                                    text: 'No se pudo borrar el movimiento. Por favor intenta de nuevo.',
                                    icon: 'error',
                                    confirmButtonColor: '#dc3545',
                                    confirmButtonText: 'Aceptar',
                                    timer: 5000,
                                    timerProgressBar: true,
                                    showConfirmButton: false
                                });
                            }
                        });
                    } else {
                        console.log('❌ Usuario canceló el borrado');
                    }
                });
            } else {
                console.log('❌ Usuario no puede borrar este movimiento');
                
                // Mostrar error de permisos con SweetAlert2
                Swal.fire({
                    title: 'Acceso Denegado',
                    text: 'Solo el administrador puede borrar movimientos.',
                    icon: 'warning',
                    confirmButtonColor: '#ffc107',
                    confirmButtonText: 'Entendido',
                    timer: 4000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
            }
        });
    }
}


