import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService, ApiResponse } from './api.service';
import { Account, CreateAccountDto, UpdateAccountDto, BalanceHistory } from '../../models/account.models';

@Injectable({
    providedIn: 'root'
})
export class AccountService {
    private readonly endpoint = '/accounts';

    constructor(private apiService: ApiService) { }

    getAll(): Observable<Account[]> {
        return this.apiService.get<ApiResponse<Account[]>>(this.endpoint).pipe(
            map(response => response.data)
        );
    }

    getById(id: string): Observable<Account> {
        return this.apiService.get<ApiResponse<Account>>(`${this.endpoint}/${id}`).pipe(
            map(response => response.data)
        );
    }

    create(account: CreateAccountDto): Observable<Account> {
        return this.apiService.post<ApiResponse<Account>>(this.endpoint, account).pipe(
            map(response => response.data)
        );
    }

    update(id: string, account: UpdateAccountDto): Observable<Account> {
        return this.apiService.put<ApiResponse<Account>>(`${this.endpoint}/${id}`, account).pipe(
            map(response => response.data)
        );
    }

    delete(id: string): Observable<boolean> {
        return this.apiService.delete<ApiResponse<boolean>>(`${this.endpoint}/${id}`).pipe(
            map(response => response.success)
        );
    }

    getBalanceHistory(id: string, days: number = 90): Observable<BalanceHistory[]> {
        return this.apiService.get<ApiResponse<BalanceHistory[]>>(`${this.endpoint}/${id}/balance-history?days=${days}`).pipe(
            map(response => response.data)
        );
    }
}
