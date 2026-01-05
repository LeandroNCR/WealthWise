import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category } from '../../models/category.models';
import { ApiResponse } from './api.service';
import { map } from 'rxjs/operators';

export interface CreateCategoryDto {
    name: string;
    type: string;
    icon?: string;
    color?: string;
}

export interface UpdateCategoryDto {
    name?: string;
    type?: string;
    icon?: string;
    color?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private apiUrl = `${environment.apiUrl}/categories`;

    constructor(private http: HttpClient) { }

    getAllCategories(): Observable<Category[]> {
        return this.http.get<ApiResponse<Category[]>>(this.apiUrl)
            .pipe(map(response => response.data));
    }

    getCategoriesByType(type: string): Observable<Category[]> {
        return this.http.get<ApiResponse<Category[]>>(`${this.apiUrl}/type/${type}`)
            .pipe(map(response => response.data));
    }

    createCategory(dto: CreateCategoryDto): Observable<Category> {
        return this.http.post<ApiResponse<Category>>(this.apiUrl, dto)
            .pipe(map(response => response.data));
    }

    updateCategory(id: string, dto: UpdateCategoryDto): Observable<Category> {
        return this.http.put<ApiResponse<Category>>(`${this.apiUrl}/${id}`, dto)
            .pipe(map(response => response.data));
    }

    deleteCategory(id: string): Observable<boolean> {
        return this.http.delete<ApiResponse<boolean>>(`${this.apiUrl}/${id}`)
            .pipe(map(response => response.data));
    }
}
