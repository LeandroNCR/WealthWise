import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message: string;
    errors?: any;
}

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    // Generic HTTP methods
    get<T>(endpoint: string, options?: any): Observable<T> {
        return this.http.get<T>(`${this.apiUrl}${endpoint}`, options) as Observable<T>;
    }

    post<T>(endpoint: string, data: any): Observable<T> {
        return this.http.post<T>(`${this.apiUrl}${endpoint}`, data);
    }

    put<T>(endpoint: string, data: any): Observable<T> {
        return this.http.put<T>(`${this.apiUrl}${endpoint}`, data);
    }

    delete<T>(endpoint: string): Observable<T> {
        return this.http.delete<T>(`${this.apiUrl}${endpoint}`);
    }

    // Health check
    healthCheck(): Observable<{ status: string; timestamp: Date }> {
        return this.get<{ status: string; timestamp: Date }>('/health');
    }
}
