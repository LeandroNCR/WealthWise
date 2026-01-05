import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from './api.service';
import { map } from 'rxjs/operators';

export interface NetWorthPoint {
    date: Date;
    assets: number;
    liabilities: number;
    netWorth: number;
}

export interface CashFlowPoint {
    month: string;
    year: number;
    monthNumber: number;
    income: number;
    expenses: number;
    netFlow: number;
    savingsRate: number;
}

export interface CategoryExpenseReport {
    categoryId: string;
    categoryName: string;
    color: string;
    icon: string;
    amount: number;
    percentage: number;
}

export interface FinancialSummary {
    totalIncome: number;
    totalExpenses: number;
    totalSaved: number;
    savingsRate: number;
    netWorthChange: number;
}

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    private apiUrl = `${environment.apiUrl}/reports`;

    constructor(private http: HttpClient) { }

    getNetWorthHistory(months: number = 12): Observable<NetWorthPoint[]> {
        return this.http.get<ApiResponse<NetWorthPoint[]>>(`${this.apiUrl}/net-worth`, { params: { months } })
            .pipe(map(response => response.data));
    }

    getCashFlow(months: number = 12): Observable<CashFlowPoint[]> {
        return this.http.get<ApiResponse<CashFlowPoint[]>>(`${this.apiUrl}/cash-flow`, { params: { months } })
            .pipe(map(response => response.data));
    }

    getCategoryExpenses(start?: Date, end?: Date): Observable<CategoryExpenseReport[]> {
        const params: any = {};
        if (start) params.start = start.toISOString();
        if (end) params.end = end.toISOString();

        return this.http.get<ApiResponse<CategoryExpenseReport[]>>(`${this.apiUrl}/category-expenses`, { params })
            .pipe(map(response => response.data));
    }

    getFinancialSummary(start?: Date, end?: Date): Observable<FinancialSummary> {
        const params: any = {};
        if (start) params.start = start.toISOString();
        if (end) params.end = end.toISOString();

        return this.http.get<ApiResponse<FinancialSummary>>(`${this.apiUrl}/summary`, { params })
            .pipe(map(response => response.data));
    }
}
