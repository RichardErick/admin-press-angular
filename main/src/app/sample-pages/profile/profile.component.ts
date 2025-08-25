import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { AuthService } from '../../auth/auth.service';

@Component({
  templateUrl: 'profile.component.html'
})
export class ProfileComponent implements OnInit {
  
  // Datos del perfil del usuario
  userProfile = {
    fullName: 'Administrador del Sistema',
    email: 'admin@sistema.com',
    phone: '+591 123 456 789',
    address: 'La Paz, Bolivia',
    role: 'Administrador',
    department: 'Sistema de Inventario',
    bio: 'Administrador principal del sistema de inventario de la empresa.',
    avatar: 'assets/images/users/5.jpg'
  };

  // Formulario de edición
  editForm = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  isEditing = false;
  isLoading = false;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.loadUserProfile();
  }

  loadUserProfile() {
    // Cargar datos del usuario actual
    const currentUser = this.authService.getRole();
    if (currentUser === 'admin') {
      this.userProfile = {
        fullName: 'Administrador del Sistema',
        email: 'admin@sistema.com',
        phone: '+591 123 456 789',
        address: 'La Paz, Bolivia',
        role: 'Administrador',
        department: 'Sistema de Inventario',
        bio: 'Administrador principal del sistema de inventario de la empresa.',
        avatar: 'assets/images/users/5.jpg'
      };
    } else {
      this.userProfile = {
        fullName: 'Usuario del Sistema',
        email: 'user@sistema.com',
        phone: '+591 987 654 321',
        address: 'Cochabamba, Bolivia',
        role: 'Usuario',
        department: 'Inventario',
        bio: 'Usuario del sistema de inventario con permisos de lectura.',
        avatar: 'assets/images/users/1.jpg'
      };
    }

    // Inicializar formulario de edición
    this.editForm = {
      fullName: this.userProfile.fullName,
      email: this.userProfile.email,
      phone: this.userProfile.phone,
      address: this.userProfile.address,
      bio: this.userProfile.bio,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  startEditing() {
    this.isEditing = true;
    // Copiar datos actuales al formulario
    this.editForm = {
      fullName: this.userProfile.fullName,
      email: this.userProfile.email,
      phone: this.userProfile.phone,
      address: this.userProfile.address,
      bio: this.userProfile.bio,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  cancelEditing() {
    this.isEditing = false;
    this.editForm = {
      fullName: this.userProfile.fullName,
      email: this.userProfile.email,
      phone: this.userProfile.phone,
      address: this.userProfile.address,
      bio: this.userProfile.bio,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  updateProfile() {
    this.isLoading = true;

    // Validaciones
    if (!this.editForm.fullName || !this.editForm.email) {
      Swal.fire({
        title: 'Campos Requeridos',
        text: 'El nombre completo y email son obligatorios',
        icon: 'warning',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      this.isLoading = false;
      return;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.editForm.email)) {
      Swal.fire({
        title: 'Email Inválido',
        text: 'Por favor ingresa un email válido',
        icon: 'warning',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false
      });
      this.isLoading = false;
      return;
    }

    // Validar cambio de contraseña si se está cambiando
    if (this.editForm.newPassword || this.editForm.confirmPassword) {
      if (!this.editForm.currentPassword) {
        Swal.fire({
          title: 'Contraseña Actual Requerida',
          text: 'Debes ingresar tu contraseña actual para cambiarla',
          icon: 'warning',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        this.isLoading = false;
        return;
      }

      if (this.editForm.newPassword !== this.editForm.confirmPassword) {
        Swal.fire({
          title: 'Contraseñas No Coinciden',
          text: 'La nueva contraseña y confirmación no coinciden',
          icon: 'warning',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        this.isLoading = false;
        return;
      }

      if (this.editForm.newPassword.length < 6) {
        Swal.fire({
          title: 'Contraseña Muy Corta',
          text: 'La nueva contraseña debe tener al menos 6 caracteres',
          icon: 'warning',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        });
        this.isLoading = false;
        return;
      }
    }

    // Simular actualización (en un sistema real, aquí iría la llamada al API)
    setTimeout(() => {
      // Actualizar datos del perfil
      this.userProfile = {
        ...this.userProfile,
        fullName: this.editForm.fullName,
        email: this.editForm.email,
        phone: this.editForm.phone,
        address: this.editForm.address,
        bio: this.editForm.bio
      };

      this.isEditing = false;
      this.isLoading = false;

      // Mostrar mensaje de éxito
      Swal.fire({
        title: '¡Perfil Actualizado!',
        html: `
          <div class="text-center">
            <div class="mb-3">
              <i class="mdi mdi-check-circle" style="font-size: 3rem; color: #28a745;"></i>
            </div>
            <h5>Tu perfil se ha actualizado exitosamente</h5>
            <div class="alert alert-success">
              <strong>✅ Nombre:</strong> ${this.userProfile.fullName}<br>
              <strong>✅ Email:</strong> ${this.userProfile.email}<br>
              <strong>✅ Teléfono:</strong> ${this.userProfile.phone}<br>
              <strong>✅ Dirección:</strong> ${this.userProfile.address}
            </div>
            <p class="text-muted">Los cambios se han guardado correctamente.</p>
          </div>
        `,
        icon: 'success',
        timer: 4000,
        timerProgressBar: true,
        showConfirmButton: false
      });

      // Limpiar formulario
      this.editForm.currentPassword = '';
      this.editForm.newPassword = '';
      this.editForm.confirmPassword = '';
    }, 1500);
  }

  changeAvatar() {
    Swal.fire({
      title: 'Cambiar Avatar',
      text: 'Función de cambio de avatar próximamente disponible',
      icon: 'info',
      timer: 3000,
      timerProgressBar: true,
      showConfirmButton: false
    });
  }
}
