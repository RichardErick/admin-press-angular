import { RouteInfo } from './sidebar.metadata';

export const ROUTES: RouteInfo[] = [
    {
        path: '/dashboard/dashboard',
        title: 'Dashboard',
        icon: 'mdi mdi-gauge',
        class: '',
        label: '',
        labelClass: '',
        extralink: false,
        submenu: []
    },
    {
        path: '',
        title: 'Sistema de Inventario',
        icon: 'mdi mdi-warehouse',
        class: 'has-arrow',
        label: '',
        labelClass: '',
        extralink: false,
        submenu: [
            { path: '/inventory/products', title: 'Productos', icon: 'mdi mdi-package-variant', class: '', label: '', labelClass: '', extralink: false, submenu: [] },
            { path: '/inventory/movements', title: 'Movimientos', icon: 'mdi mdi-arrow-left-right', class: '', label: '', labelClass: '', extralink: false, submenu: [] },
            { path: '/inventory/stock', title: 'Inventario en Tiempo Real', icon: 'mdi mdi-chart-line', class: '', label: '', labelClass: '', extralink: false, submenu: [] },
            { path: '/inventory/reports', title: 'Reportes', icon: 'mdi mdi-file-chart', class: '', label: '', labelClass: '', extralink: false, submenu: [] },
            { path: '/inventory/settings', title: 'Configuración', icon: 'mdi mdi-cog', class: '', label: '', labelClass: '', extralink: false, submenu: [] },
            { path: '/inventory/alerts', title: 'Alertas', icon: 'mdi mdi-bell', class: '', label: '', labelClass: '', extralink: false, submenu: [] }
        ]
    }
];
