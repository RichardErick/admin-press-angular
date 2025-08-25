import { Component, OnInit } from '@angular/core';

export interface Category {
    id: number;
    name: string;
    description: string;
    color: string;
    active: boolean;
}

export interface Location {
    id: number;
    name: string;
    description: string;
    address: string;
    active: boolean;
}

export interface UserRole {
    id: number;
    name: string;
    description: string;
    permissions: string[];
    active: boolean;
}

@Component({
    selector: 'app-inventory-settings',
    templateUrl: './settings.component.html'
})
export class SettingsComponent implements OnInit {
    // Categorías
    categories: Category[] = [
        { id: 1, name: 'Electrónicos', description: 'Productos electrónicos y tecnología', color: 'primary', active: true },
        { id: 2, name: 'Accesorios', description: 'Accesorios y periféricos', color: 'success', active: true },
        { id: 3, name: 'Monitores', description: 'Pantallas y monitores', color: 'info', active: true },
        { id: 4, name: 'Impresoras', description: 'Impresoras y escáneres', color: 'warning', active: true }
    ];
    
    // Ubicaciones
    locations: Location[] = [
        { id: 1, name: 'Almacén A', description: 'Almacén principal', address: 'Calle Principal 123', active: true },
        { id: 2, name: 'Almacén B', description: 'Almacén secundario', address: 'Avenida Central 456', active: true },
        { id: 3, name: 'Almacén C', description: 'Almacén de distribución', address: 'Boulevard Norte 789', active: true }
    ];
    
    // Roles de usuario
    userRoles: UserRole[] = [
        { 
            id: 1, 
            name: 'Administrador', 
            description: 'Acceso completo al sistema', 
            permissions: ['read', 'write', 'delete', 'admin'], 
            active: true 
        },
        { 
            id: 2, 
            name: 'Usuario', 
            description: 'Acceso limitado al sistema', 
            permissions: ['read', 'write'], 
            active: true 
        },
        { 
            id: 3, 
            name: 'Solo Lectura', 
            description: 'Solo puede ver información', 
            permissions: ['read'], 
            active: true 
        }
    ];

    // Estados de formularios
    showCategoryForm: boolean = false;
    showLocationForm: boolean = false;
    showRoleForm: boolean = false;
    
    editingCategory: Category | null = null;
    editingLocation: Location | null = null;
    editingRole: UserRole | null = null;

    // Formularios
    categoryForm: Partial<Category> = {};
    locationForm: Partial<Location> = {};
    roleForm: Partial<UserRole> = {};

    // Colores disponibles para categorías
    availableColors = ['primary', 'success', 'info', 'warning', 'danger', 'secondary', 'dark', 'light'];

    // Permisos disponibles
    availablePermissions = ['read', 'write', 'delete', 'admin'];

    constructor() {}

    ngOnInit() {}

    // ===== GESTIÓN DE CATEGORÍAS =====
    addCategory() {
        this.editingCategory = null;
        this.categoryForm = {
            name: '',
            description: '',
            color: 'primary',
            active: true
        };
        this.showCategoryForm = true;
    }

    editCategory(category: Category) {
        this.editingCategory = { ...category };
        this.categoryForm = { ...category };
        this.showCategoryForm = true;
    }

    saveCategory() {
        if (this.categoryForm.name && this.categoryForm.description) {
            if (this.editingCategory) {
                // Editar categoría existente
                const index = this.categories.findIndex(c => c.id === this.editingCategory!.id);
                if (index !== -1) {
                    this.categories[index] = { ...this.categories[index], ...this.categoryForm };
                }
            } else {
                // Nueva categoría
                const newCategory: Category = {
                    id: this.getNextCategoryId(),
                    name: this.categoryForm.name!,
                    description: this.categoryForm.description!,
                    color: this.categoryForm.color || 'primary',
                    active: this.categoryForm.active !== false
                };
                this.categories.push(newCategory);
            }
            this.cancelCategoryForm();
        }
    }

    deleteCategory(id: number) {
        if (confirm('¿Está seguro de eliminar esta categoría?')) {
            this.categories = this.categories.filter(c => c.id !== id);
        }
    }

    cancelCategoryForm() {
        this.showCategoryForm = false;
        this.editingCategory = null;
        this.categoryForm = {};
    }

    // ===== GESTIÓN DE UBICACIONES =====
    addLocation() {
        this.editingLocation = null;
        this.locationForm = {
            name: '',
            description: '',
            address: '',
            active: true
        };
        this.showLocationForm = true;
    }

    editLocation(location: Location) {
        this.editingLocation = { ...location };
        this.locationForm = { ...location };
        this.showLocationForm = true;
    }

    saveLocation() {
        if (this.locationForm.name && this.locationForm.description && this.locationForm.address) {
            if (this.editingLocation) {
                // Editar ubicación existente
                const index = this.locations.findIndex(l => l.id === this.editingLocation!.id);
                if (index !== -1) {
                    this.locations[index] = { ...this.locations[index], ...this.locationForm };
                }
            } else {
                // Nueva ubicación
                const newLocation: Location = {
                    id: this.getNextLocationId(),
                    name: this.locationForm.name!,
                    description: this.locationForm.description!,
                    address: this.locationForm.address!,
                    active: this.locationForm.active !== false
                };
                this.locations.push(newLocation);
            }
            this.cancelLocationForm();
        }
    }

    deleteLocation(id: number) {
        if (confirm('¿Está seguro de eliminar esta ubicación?')) {
            this.locations = this.locations.filter(l => l.id !== id);
        }
    }

    cancelLocationForm() {
        this.showLocationForm = false;
        this.editingLocation = null;
        this.locationForm = {};
    }

    // ===== GESTIÓN DE ROLES =====
    addRole() {
        this.editingRole = null;
        this.roleForm = {
            name: '',
            description: '',
            permissions: ['read'],
            active: true
        };
        this.showRoleForm = true;
    }

    editRole(role: UserRole) {
        this.editingRole = { ...role };
        this.roleForm = { ...role };
        this.showRoleForm = true;
    }

    saveRole() {
        if (this.roleForm.name && this.roleForm.description && this.roleForm.permissions) {
            if (this.editingRole) {
                // Editar rol existente
                const index = this.userRoles.findIndex(r => r.id === this.editingRole!.id);
                if (index !== -1) {
                    this.userRoles[index] = { ...this.userRoles[index], ...this.roleForm };
                }
            } else {
                // Nuevo rol
                const newRole: UserRole = {
                    id: this.getNextRoleId(),
                    name: this.roleForm.name!,
                    description: this.roleForm.description!,
                    permissions: this.roleForm.permissions || ['read'],
                    active: this.roleForm.active !== false
                };
                this.userRoles.push(newRole);
            }
            this.cancelRoleForm();
        }
    }

    deleteRole(id: number) {
        if (confirm('¿Está seguro de eliminar este rol?')) {
            this.userRoles = this.userRoles.filter(r => r.id !== id);
        }
    }

    cancelRoleForm() {
        this.showRoleForm = false;
        this.editingRole = null;
        this.roleForm = {};
    }

    // ===== MÉTODOS AUXILIARES =====
    private getNextCategoryId(): number {
        return Math.max(...this.categories.map(c => c.id)) + 1;
    }

    private getNextLocationId(): number {
        return Math.max(...this.locations.map(l => l.id)) + 1;
    }

    private getNextRoleId(): number {
        return Math.max(...this.userRoles.map(r => r.id)) + 1;
    }

    togglePermission(permission: string) {
        if (!this.roleForm.permissions) {
            this.roleForm.permissions = [];
        }
        
        const index = this.roleForm.permissions.indexOf(permission);
        if (index > -1) {
            this.roleForm.permissions.splice(index, 1);
        } else {
            this.roleForm.permissions.push(permission);
        }
    }

    hasPermission(permission: string): boolean {
        return this.roleForm.permissions?.includes(permission) || false;
    }

    getCategoryColorClass(color: string): string {
        return `badge-${color}`;
    }

    getStatusClass(active: boolean): string {
        return active ? 'badge-success' : 'badge-danger';
    }

    getStatusText(active: boolean): string {
        return active ? 'Activo' : 'Inactivo';
    }
}


