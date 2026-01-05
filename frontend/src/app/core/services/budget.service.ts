import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService, ApiResponse } from './api.service';

export interface Budget {
    id: string;
    categoryId: string;
    categoryName: string;
    categoryIcon?: string;
    categoryColor?: string;
    amount: number;
    spent: number;
    remaining: number;
    percentage: number;
    periodStart: string;
    periodEnd: string;
    isOverBudget: boolean;
}

export interface CreateBudgetDto {
    categoryId: string;
    amount: number;
    periodStart: string;
    periodEnd: string;
}

export interface UpdateBudgetDto {
    amount?: number;
    periodStart?: string;
    periodEnd?: string;
}

@Injectable({
    providedIn: 'root'
})
export class BudgetService {
    private readonly endpoint = '/budgets';

    constructor(private apiService: ApiService) { }

    getBudgets(month?: number, year?: number): Observable<Budget[]> {
        let params = '';
        if (month && year) {
            params = `?month=${month}&year=${year}`;
        }
        return this.apiService.get<ApiResponse<Budget[]>>(`${this.endpoint}${params}`).pipe(
            map(response => response.data)
        );
    }

    getBudgetById(id: string): Observable<Budget> {
        return this.apiService.get<ApiResponse<Budget>>(`${this.endpoint}/${id}`).pipe(
            map(response => response.data)
        );
    }

    createBudget(dto: CreateBudgetDto): Observable<Budget> {
        return this.apiService.post<ApiResponse<Budget>>(this.endpoint, dto).pipe(
            map(response => response.data)
        );
    }

    updateBudget(id: string, dto: UpdateBudgetDto): Observable<Budget> {
        return this.apiService.put<ApiResponse<Budget>>(`${this.endpoint}/${id}`, dto).pipe(
            map(response => response.data)
        );
    }

    deleteBudget(id: string): Observable<boolean> {
        return this.apiService.delete<ApiResponse<boolean>>(`${this.endpoint}/${id}`).pipe(
            map(response => response.success)
        );
    }
}
