import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService, ApiResponse } from './api.service';

export interface Goal {
    id: string;
    userId: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    remaining: number;
    percentageComplete: number;
    deadline?: string;
    isCompleted: boolean;
    description?: string;
    createdAt: string;
}

export interface CreateGoalDto {
    name: string;
    targetAmount: number;
    currentAmount: number;
    deadline?: string;
    description?: string;
}

export interface UpdateGoalDto {
    name?: string;
    targetAmount?: number;
    currentAmount?: number;
    deadline?: string;
    isCompleted?: boolean;
    description?: string;
}

@Injectable({
    providedIn: 'root'
})
export class GoalService {
    private readonly endpoint = '/goals';

    constructor(private apiService: ApiService) { }

    getGoals(): Observable<Goal[]> {
        return this.apiService.get<ApiResponse<Goal[]>>(this.endpoint).pipe(
            map(response => response.data)
        );
    }

    getGoalById(id: string): Observable<Goal> {
        return this.apiService.get<ApiResponse<Goal>>(`${this.endpoint}/${id}`).pipe(
            map(response => response.data)
        );
    }

    createGoal(dto: CreateGoalDto): Observable<Goal> {
        return this.apiService.post<ApiResponse<Goal>>(this.endpoint, dto).pipe(
            map(response => response.data)
        );
    }

    updateGoal(id: string, dto: UpdateGoalDto): Observable<Goal> {
        return this.apiService.put<ApiResponse<Goal>>(`${this.endpoint}/${id}`, dto).pipe(
            map(response => response.data)
        );
    }

    deleteGoal(id: string): Observable<boolean> {
        return this.apiService.delete<ApiResponse<boolean>>(`${this.endpoint}/${id}`).pipe(
            map(response => response.success)
        );
    }
}
