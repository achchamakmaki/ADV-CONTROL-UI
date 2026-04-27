import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  login(username: string, role: string): void {
    localStorage.setItem('username', username);
    localStorage.setItem('role', role);
  }

  logout(): void {
    localStorage.clear();
    location.href = '/login';
  }

  getUsername(): string {
    return localStorage.getItem('username') || '';
  }

  getRole(): string {
    return localStorage.getItem('role') || '';
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('role');
  }

  isManager(): boolean {
    return this.getRole() === 'MANAGER';
  }

  isDG(): boolean {
    return this.getRole() === 'DG';
  }

  isADV(): boolean {
    return this.getRole() === 'ADV';
  }
}