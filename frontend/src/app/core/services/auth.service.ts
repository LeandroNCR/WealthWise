import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User } from '../../models/user.models';
import { ApiResponse } from './api.service';
import { Router } from '@angular/router';

export interface LoginResponse {
    token: string;
    refreshToken: string;
    expiresAt: string;
    user: User;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = `${environment.apiUrl}/auth`;
    private currentUserSubject: BehaviorSubject<User | null>;
    public currentUser: Observable<User | null>;

    constructor(private http: HttpClient, private router: Router) {
        const userJson = localStorage.getItem('user');
        this.currentUserSubject = new BehaviorSubject<User | null>(userJson ? JSON.parse(userJson) : null);
        this.currentUser = this.currentUserSubject.asObservable();
    }

    public get currentUserValue(): User | null {
        return this.currentUserSubject.value;
    }

    login(credentials: any): Observable<User> {
        return this.http.post<ApiResponse<LoginResponse>>(`${this.apiUrl}/login`, credentials)
            .pipe(map(response => {
                this.setSession(response.data);
                return response.data.user;
            }));
    }

    register(userData: any): Observable<User> {
        return this.http.post<ApiResponse<LoginResponse>>(`${this.apiUrl}/register`, userData)
            .pipe(map(response => {
                this.setSession(response.data);
                return response.data.user;
            }));
    }

    logout(): void {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
        // TODO: handle token expiration better maybe?
    }

    private setSession(authResult: LoginResponse): void {
        localStorage.setItem('token', authResult.token);
        localStorage.setItem('refreshToken', authResult.refreshToken);
        localStorage.setItem('user', JSON.stringify(authResult.user));
        this.currentUserSubject.next(authResult.user);
    }
}
