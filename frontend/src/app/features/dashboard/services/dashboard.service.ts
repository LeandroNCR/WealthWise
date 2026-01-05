import { Injectable } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService, ApiResponse } from '../../../core/services/api.service';
import {
    DashboardSummary,
    BalancePoint,
    MonthlyComparison,
    CategoryDistribution,
    BudgetProgress,
    DashboardTransaction
} from '../../../models/dashboard.models';

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private readonly endpoint = '/dashboard';

    constructor(private apiService: ApiService) { }

    getSummary(): Observable<DashboardSummary> {
        return this.apiService.get<ApiResponse<DashboardSummary>>(`${this.endpoint}/summary`).pipe(
            map(response => response.data)
        );
    }

    getBalanceEvolution(months: number = 6): Observable<BalancePoint[]> {
        return this.apiService.get<ApiResponse<BalancePoint[]>>(`${this.endpoint}/balance-evolution`, { months }).pipe(
            map(response => response.data)
        );
    }

    getIncomeVsExpenses(months: number = 6): Observable<MonthlyComparison[]> {
        return this.apiService.get<ApiResponse<MonthlyComparison[]>>(`${this.endpoint}/income-vs-expenses`, { months }).pipe(
            map(response => response.data)
        );
    }

    getExpenseDistribution(period: string = 'current-month'): Observable<CategoryDistribution[]> {
        return this.apiService.get<ApiResponse<CategoryDistribution[]>>(`${this.endpoint}/expense-distribution`, { period }).pipe(
            map(response => response.data)
        );
    }

    getBudgetProgress(): Observable<BudgetProgress[]> {
        return this.apiService.get<ApiResponse<BudgetProgress[]>>('/dashboard/budget-progress').pipe(
            map(response => response.data)
        );
    }

    getRecentTransactions(count: number = 5): Observable<DashboardTransaction[]> {
        return this.apiService.get<ApiResponse<DashboardTransaction[]>>(`/dashboard/recent-transactions?count=${count}`).pipe(
            map(response => response.data)
        );
    }
}
