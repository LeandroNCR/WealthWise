import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User } from '../../models/user.models';
import { ApiResponse } from './api.service';

export interface UpdateProfileDto {
    firstName: string;
    lastName: string;
    phoneNumber?: string;
}

export interface ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
}

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = `${environment.apiUrl}/users`;

    constructor(private http: HttpClient) { }

    getProfile(): Observable<User> {
        return this.http.get<ApiResponse<User>>(`${this.apiUrl}/profile`)
            .pipe(map(response => response.data));
    }

    updateProfile(dto: UpdateProfileDto): Observable<User> {
        return this.http.put<ApiResponse<User>>(`${this.apiUrl}/profile`, dto)
            .pipe(map(response => response.data));
    }

    changePassword(dto: ChangePasswordDto): Observable<boolean> {
        return this.http.post<ApiResponse<boolean>>(`${this.apiUrl}/change-password`, dto)
            .pipe(map(response => response.data));
    }
}
