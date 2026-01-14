import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, AuthResponse, LoginRequest } from '../../shared/models/user.model';

const MOCK_USER: User = {
  id: '1',
  name: 'Gabriel Silva',
  email: 'gabriel@smartfinance.com'
};

const MOCK_TOKEN = 'fake-jwt-token-smartfinance';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor() {
    this.checkAuthStatus();
  }

  private checkAuthStatus(): void {
    const token = this.getToken();
    const user = this.getStoredUser();

    if (token && user) {
      this.currentUserSubject.next(user);
      this.isAuthenticatedSubject.next(true);
    }
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return new Observable(observer => {
      setTimeout(() => {
        // Simulando validação simples
        if (credentials.email && credentials.password) {
          const response: AuthResponse = {
            user: MOCK_USER,
            token: MOCK_TOKEN
          };

          localStorage.setItem('smartfinance_token', response.token);
          localStorage.setItem('smartfinance_user', JSON.stringify(response.user));

          this.currentUserSubject.next(response.user);
          this.isAuthenticatedSubject.next(true);

          observer.next(response);
          observer.complete();
        } else {
          observer.error({ message: 'Email e senha são obrigatórios' });
        }
      }, 1000);
    });
  }

  logout(): void {
    localStorage.removeItem('smartfinance_token');
    localStorage.removeItem('smartfinance_user');
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  getToken(): string | null {
    return localStorage.getItem('smartfinance_token');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  private getStoredUser(): User | null {
    const userStr = localStorage.getItem('smartfinance_user');
    return userStr ? JSON.parse(userStr) : null;
  }
}
