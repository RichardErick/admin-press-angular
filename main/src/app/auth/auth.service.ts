import { Injectable } from '@angular/core';

export type UserRole = 'admin' | 'user';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly loginKey = 'isLoggedin';
    private readonly roleKey = 'role';

    public isAuthenticated(): boolean {
        return localStorage.getItem(this.loginKey) === 'true';
    }

    public getRole(): UserRole | null {
        const value = localStorage.getItem(this.roleKey);
        return value === 'admin' || value === 'user' ? value : null;
    }

    public login(role: UserRole = 'user'): void {
        localStorage.setItem(this.loginKey, 'true');
        localStorage.setItem(this.roleKey, role);
    }

    public logout(): void {
        localStorage.removeItem(this.loginKey);
        localStorage.removeItem(this.roleKey);
    }
}


