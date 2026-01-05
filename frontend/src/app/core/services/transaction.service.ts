import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
    Transaction,
    CreateTransactionDto,
    UpdateTransactionDto,
    TransactionFilter,
    PagedResult
} from '../../models/transaction.models';
import { ApiResponse } from './api.service';
import { map, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class TransactionService {
    private apiUrl = `${environment.apiUrl}/transactions`;

    constructor(private http: HttpClient) { }

    getTransactions(filter: TransactionFilter): Observable<PagedResult<Transaction>> {
        let params = new HttpParams()
            .set('pageNumber', filter.pageNumber.toString())
            .set('pageSize', filter.pageSize.toString());

        if (filter.accountId) params = params.set('accountId', filter.accountId);
        if (filter.categoryId) params = params.set('categoryId', filter.categoryId);
        if (filter.type) params = params.set('type', filter.type);
        if (filter.startDate) params = params.set('startDate', filter.startDate);
        if (filter.endDate) params = params.set('endDate', filter.endDate);
        if (filter.searchTerm) params = params.set('searchTerm', filter.searchTerm);

        return this.http.get<ApiResponse<PagedResult<Transaction>>>(this.apiUrl, { params })
            .pipe(map(response => response.data));
    }

    getTransactionById(id: string): Observable<Transaction> {
        return this.http.get<ApiResponse<Transaction>>(`${this.apiUrl}/${id}`)
            .pipe(map(response => response.data));
    }

    createTransaction(dto: CreateTransactionDto): Observable<Transaction> {
        return this.http.post<ApiResponse<Transaction>>(this.apiUrl, dto)
            .pipe(
                map(response => response.data),
                catchError(error => {
                    // Extract message from ApiResponse structure if available
                    const message = error.error?.messages?.join('; ') || error.error?.message || 'Unknown error';
                    return throwError(() => new Error(message));
                })
            );
    }

    updateTransaction(id: string, dto: UpdateTransactionDto): Observable<Transaction> {
        return this.http.put<ApiResponse<Transaction>>(`${this.apiUrl}/${id}`, dto)
            .pipe(map(response => response.data));
    }

    deleteTransaction(id: string): Observable<boolean> {
        return this.http.delete<ApiResponse<boolean>>(`${this.apiUrl}/${id}`)
            .pipe(map(response => response.data));
    }
}
