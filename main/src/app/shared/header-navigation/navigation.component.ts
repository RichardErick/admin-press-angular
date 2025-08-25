import { AfterViewInit, Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import {
  NgbModal
} from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import Swal from 'sweetalert2';
import { AuthService, UserRole } from '../../auth/auth.service';
declare var $: any;

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styles: [`
    .unread {
      background-color: #f8f9fa;
      border-left: 3px solid #007bff;
    }
    
    .unread:hover {
      background-color: #e9ecef;
    }
    
    .quick-actions .btn {
      margin-bottom: 8px;
    }
    
    .quick-stats .stat-item {
      text-align: center;
    }
    
    .round-success { background-color: #28a745; }
    .round-info { background-color: #17a2b8; }
    .round-warning { background-color: #ffc107; }
    .round-danger { background-color: #dc3545; }
    .round-primary { background-color: #007bff; }
  `]
})
export class NavigationComponent implements AfterViewInit {
  @Output() toggleSidebar = new EventEmitter<void>();

  public config: PerfectScrollbarConfigInterface = {};
  
  constructor(
    private modalService: NgbModal,
    private authService: AuthService,
    private router: Router
  ) {}

  // Métodos de autenticación
  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  getUserRole(): UserRole | null {
    return this.authService.getRole();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/authentication/login']);
  }

  // Navegación al perfil
  navigateToProfile(): void {
    this.router.navigate(['/sample-pages/profile']);
  }

  // Mostrar balance del usuario
  showBalance(): void {
    const userRole = this.getUserRole();
    let balance = 0;
    let currency = 'Bs.';
    
    if (userRole === 'admin') {
      balance = 15000.50;
    } else {
      balance = 2500.75;
    }

    Swal.fire({
      title: 'Mi Balance',
      html: `
        <div class="text-center">
          <div class="mb-3">
            <i class="ti-wallet" style="font-size: 3rem; color: #28a745;"></i>
          </div>
          <h3 class="text-success">${currency} ${balance.toLocaleString('es-BO', {minimumFractionDigits: 2})}</h3>
          <p class="text-muted">Saldo disponible en tu cuenta</p>
          <div class="alert alert-info">
            <strong>Usuario:</strong> ${userRole === 'admin' ? 'Administrador' : 'Usuario'}<br>
            <strong>Estado:</strong> <span class="badge badge-success">Activo</span>
          </div>
        </div>
      `,
      icon: 'info',
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3085d6',
      timer: 5000,
      timerProgressBar: true,
      showConfirmButton: true
    });
  }

  // Mostrar bandeja de entrada
  showInbox(): void {
    const userRole = this.getUserRole();
    const messages = userRole === 'admin' ? 12 : 5;
    const unread = userRole === 'admin' ? 3 : 1;

    Swal.fire({
      title: 'Bandeja de Entrada',
      html: `
        <div class="text-center">
          <div class="mb-3">
            <i class="ti-email" style="font-size: 3rem; color: #007bff;"></i>
          </div>
          <div class="row">
            <div class="col-6">
              <div class="alert alert-primary">
                <h4>${messages}</h4>
                <small>Total Mensajes</small>
              </div>
            </div>
            <div class="col-6">
              <div class="alert alert-warning">
                <h4>${unread}</h4>
                <small>No Leídos</small>
              </div>
            </div>
          </div>
          <div class="alert alert-info">
            <strong>Último mensaje:</strong> Sistema de Inventario<br>
            <small class="text-muted">Hace 2 horas</small>
          </div>
                     <button class="btn btn-primary btn-sm" (click)="openInbox()">
             Ver Todos los Mensajes
           </button>
        </div>
      `,
      icon: 'info',
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3085d6',
      timer: 6000,
      timerProgressBar: true,
      showConfirmButton: true
    });
  }

  // Mostrar configuración
  showSettings(): void {
    const userRole = this.getUserRole();
    
    Swal.fire({
      title: 'Configuración del Sistema',
      html: `
        <div class="text-center">
          <div class="mb-3">
            <i class="ti-settings" style="font-size: 3rem; color: #6c757d;"></i>
          </div>
          <div class="row">
            <div class="col-6">
              <div class="alert alert-success">
                <i class="ti-check"></i><br>
                <small>Notificaciones</small>
              </div>
            </div>
            <div class="col-6">
              <div class="alert alert-success">
                <i class="ti-check"></i><br>
                <small>Seguridad</small>
              </div>
            </div>
          </div>
          <div class="row">
            <div class="col-6">
              <div class="alert alert-success">
                <i class="ti-check"></i><br>
                <small>Privacidad</small>
              </div>
            </div>
            <div class="col-6">
              <div class="alert alert-${userRole === 'admin' ? 'success' : 'secondary'}">
                <i class="ti-${userRole === 'admin' ? 'check' : 'lock'}"></i><br>
                <small>Administración</small>
              </div>
            </div>
          </div>
          <div class="alert alert-info">
            <strong>Rol:</strong> ${userRole === 'admin' ? 'Administrador (Acceso completo)' : 'Usuario (Acceso limitado)'}
          </div>
                     <button class="btn btn-secondary btn-sm" (click)="openAdvancedSettings()">
             Configuración Avanzada
           </button>
        </div>
      `,
      icon: 'info',
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#6c757d',
      timer: 7000,
      timerProgressBar: true,
      showConfirmButton: true
    });
  }

  // Notificaciones del sistema (solo para admin)
  systemNotifications: any[] = [
    {
      id: 1,
      type: 'round-success',
      icon: 'mdi mdi-account-plus',
      title: 'Nuevo Usuario Registrado',
      message: 'Usuario "Juan Pérez" se ha registrado en el sistema',
      time: 'Hace 5 minutos',
      read: false
    },
    {
      id: 2,
      type: 'round-info',
      icon: 'mdi mdi-package-variant',
      title: 'Producto Agregado',
      message: 'Se ha agregado el producto "Laptop HP" al inventario',
      time: 'Hace 15 minutos',
      read: false
    },
    {
      id: 3,
      type: 'round-warning',
      icon: 'mdi mdi-alert',
      title: 'Stock Bajo',
      message: 'El producto "Mouse Inalámbrico" tiene stock bajo (5 unidades)',
      time: 'Hace 1 hora',
      read: true
    },
    {
      id: 4,
      type: 'round-danger',
      icon: 'mdi mdi-delete',
      title: 'Movimiento Eliminado',
      message: 'Se ha eliminado un movimiento de salida del inventario',
      time: 'Hace 2 horas',
      read: true
    },
    {
      id: 5,
      type: 'round-primary',
      icon: 'mdi mdi-chart-line',
      title: 'Reporte Generado',
      message: 'Se ha generado el reporte mensual de inventario',
      time: 'Hace 3 horas',
      read: true
    }
  ];

  // This is for Mymessages
  mymessages: Object[] = [
    {
      useravatar: 'assets/images/users/1.jpg',
      status: 'online',
      from: 'Pavan kumar',
      subject: 'Just see the my admin!',
      time: '9:30 AM'
    },
    {
      useravatar: 'assets/images/users/2.jpg',
      status: 'busy',
      from: 'Sonu Nigam',
      subject: 'I have sung a song! See you at',
      time: '9:10 AM'
    },
    {
      useravatar: 'assets/images/users/2.jpg',
      status: 'away',
      from: 'Arijit Sinh',
      subject: 'I am a singer!',
      time: '9:08 AM'
    },
    {
      useravatar: 'assets/images/users/4.jpg',
      status: 'offline',
      from: 'Pavan kumar',
      subject: 'Just see the my admin!',
      time: '9:00 AM'
    }
  ];

  ngAfterViewInit() {}

  // Métodos para estadísticas rápidas (solo admin)
  getTotalProducts(): number {
    // Simular datos del inventario
    return 156;
  }

  getTodayMovements(): number {
    // Simular movimientos de hoy
    return 23;
  }

  getLowStockCount(): number {
    // Simular productos con stock bajo
    return 8;
  }

  getAlertCount(): number {
    // Simular alertas del sistema
    return 3;
  }

  // Métodos para notificaciones
  getUnreadNotificationsCount(): number {
    return this.systemNotifications.filter(n => !n.read).length;
  }

  markNotificationAsRead(notificationId: number): void {
    const notification = this.systemNotifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      // Aquí se podría hacer una llamada al API para marcar como leído
      console.log(`Notificación ${notificationId} marcada como leída`);
    }
  }

  markAllNotificationsAsRead(): void {
    this.systemNotifications.forEach(notification => {
      notification.read = true;
    });
    // Aquí se podría hacer una llamada al API para marcar todas como leídas
    console.log('Todas las notificaciones marcadas como leídas');
  }

  // Método para agregar nueva notificación (llamado desde otros componentes)
  addNotification(notification: any): void {
    const newNotification = {
      id: Date.now(), // ID único basado en timestamp
      type: notification.type || 'round-info',
      icon: notification.icon || 'mdi mdi-information',
      title: notification.title,
      message: notification.message,
      time: 'Ahora',
      read: false
    };
    
    this.systemNotifications.unshift(newNotification);
    
    // Limitar a 10 notificaciones
    if (this.systemNotifications.length > 10) {
      this.systemNotifications = this.systemNotifications.slice(0, 10);
    }
  }

  // Métodos para manejar clics en botones de SweetAlert
  openInbox(): void {
    Swal.fire({
      title: 'Bandeja de Entrada Completa',
      text: 'Aquí se mostrarían todos los mensajes del sistema',
      icon: 'info',
      confirmButtonText: 'Entendido',
      timer: 3000,
      timerProgressBar: true,
      showConfirmButton: false
    });
  }

  openAdvancedSettings(): void {
    Swal.fire({
      title: 'Configuración Avanzada',
      text: 'Aquí se mostrarían las opciones avanzadas de configuración',
      icon: 'info',
      confirmButtonText: 'Entendido',
      timer: 3000,
      timerProgressBar: true,
      showConfirmButton: false
    });
  }
}
