
import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, map } from 'rxjs';
import { environment } from '../../../environments/environment';

// Interfaces

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'user';
    isActive: boolean;
    age?: number | null;
    createdAt: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    age?: number;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: any;
    };
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private http = inject(HttpClient);
    private router = inject(Router);
    private apiUrl = environment.apiUrl;

    // Signals
    private currentUserSignal = signal<User | null>(this.getStoredUser());
    private tokenSignal = signal<string | null>(this.getStoredToken());
    private loadingSignal = signal<boolean>(false);
    private errorSignal = signal<string | null>(null);

    // Computed Signals
    isLoggedIn = computed(() =>
        !!this.tokenSignal() && !!this.currentUserSignal()
    );

    currentUser = computed(() => this.currentUserSignal());
    currentToken = computed(() => this.tokenSignal());
    isLoading = computed(() => this.loadingSignal());
    error = computed(() => this.errorSignal());

    // Login
    login(credentials: LoginRequest): Observable<AuthResponse> {

        this.loadingSignal.set(true);
        this.errorSignal.set(null);

        return this.http.post<ApiResponse<AuthResponse>>(
            `${this.apiUrl}/auth/login`,
            credentials
        ).pipe(
            tap({
                next: (response) => {
                    if (response.success && response.data) {
                        this.handleLoginSuccess(response.data);
                    }
                },
                error: (error) => {
                    this.loadingSignal.set(false);
                    this.errorSignal.set(
                        this.getErrorMessage(error, 'Login failed')
                    );
                }
            }),
            map(response => {
                this.loadingSignal.set(false);
                return response.data!;
            })
        );
    }

    // Register
    register(data: RegisterRequest): Observable<{ message: string }> {

        this.loadingSignal.set(true);
        this.errorSignal.set(null);

        return this.http.post<ApiResponse<{ message: string; userId: number }>>(
            `${this.apiUrl}/auth/register`,
            data
        ).pipe(
            tap({
                error: (error) => {
                    this.loadingSignal.set(false);
                    this.errorSignal.set(
                        this.getErrorMessage(error, 'Registration failed')
                    );
                }
            }),
            map(response => {
                this.loadingSignal.set(false);

                return {
                    message: response.data?.message || 'Registration successful'
                };
            })
        );
    }

    // Verify Email
    verifyEmail(token: string): Observable<{ message: string }> {

        return this.http.get<ApiResponse<null>>(
            `${this.apiUrl}/auth/verify-email?token=${token}`
        ).pipe(
            map(response => ({
                message: response.message || 'Email verified successfully'
            }))
        );
    }

    // Forgot Password
    forgotPassword(email: string): Observable<{ message: string }> {

        return this.http.post<ApiResponse<null>>(
            `${this.apiUrl}/auth/forgot-password`,
            { email }
        ).pipe(
            map(response => ({
                message: response.message || 'Reset link sent'
            }))
        );
    }

    // Reset Password
    resetPassword(
        token: string,
        newPassword: string
    ): Observable<{ message: string }> {

        return this.http.post<ApiResponse<null>>(
            `${this.apiUrl}/auth/reset-password`,
            { token, newPassword }
        ).pipe(
            map(response => ({
                message: response.message || 'Password reset successful'
            }))
        );
    }

    // Get Current User
    getCurrentUser(): Observable<User> {

        return this.http.get<ApiResponse<User>>(
            `${this.apiUrl}/auth/me`
        ).pipe(
            map(response => {
                if (!response.success || !response.data) {
                    throw new Error('Unable to retrieve user information.');
                }

                return response.data;
            }),
            tap(user => {
                this.currentUserSignal.set(user);

                localStorage.setItem(
                    'current_user',
                    JSON.stringify(user)
                );
            })
        );
    }

    // Logout
    logout(): void {

        this.currentUserSignal.set(null);
        this.tokenSignal.set(null);

        localStorage.removeItem('auth_token');
        localStorage.removeItem('current_user');

        this.router.navigate(['/auth/login']);
    }

    // Clear Error
    clearError(): void {
        this.errorSignal.set(null);
    }

    // Private Helpers

    private handleLoginSuccess(authData: AuthResponse): void {

        this.tokenSignal.set(authData.token);
        this.currentUserSignal.set(authData.user);

        localStorage.setItem('auth_token', authData.token);

        localStorage.setItem(
            'current_user',
            JSON.stringify(authData.user)
        );
    }

    private getErrorMessage(
        error: HttpErrorResponse,
        fallback: string
    ): string {

        if (error.status === 0) {
            return 'Unable to connect to the API server. Check that the backend is running and try again.';
        }

        return error.error?.error?.message
            || error.error?.message
            || fallback;
    }

    private getStoredToken(): string | null {
        return localStorage.getItem('auth_token');
    }

    private getStoredUser(): User | null {

        const stored = localStorage.getItem('current_user');

        if (!stored) {
            return null;
        }

        try {
            return JSON.parse(stored) as User;
        } catch {
            localStorage.removeItem('current_user');
            return null;
        }
    }
}
