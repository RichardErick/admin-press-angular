import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit, AfterViewInit {
  username: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(public router: Router, private readonly auth: AuthService) {}

  ngOnInit() {
    // Si ya está autenticado, redirigir al dashboard
    if (this.auth.isAuthenticated()) {
      this.router.navigate(['/dashboard/dashboard']);
    }
  }

  ngAfterViewInit() {
    /*$(function() {
            $(".preloader").fadeOut();
        });
        $('#to-recover').on("click", function() {
            $("#loginform").slideUp();
            $("#recoverform").fadeIn();
        });*/
  }

  onLoggedin() {
    // Validación simple
    if (!this.username || !this.password) {
      this.errorMessage = 'Por favor complete todos los campos';
      return;
    }

    // Simular autenticación
    if (this.username === 'admin' && this.password === 'admin') {
      this.auth.login('admin');
      this.router.navigate(['/dashboard/dashboard']);
    } else if (this.username === 'user' && this.password === 'user') {
      this.auth.login('user');
      this.router.navigate(['/dashboard/dashboard']);
    } else {
      this.errorMessage = 'Credenciales incorrectas. Use admin/admin o user/user';
    }
  }

  goToDashboard() {
    this.router.navigate(['/dashboard/dashboard']);
  }
}
