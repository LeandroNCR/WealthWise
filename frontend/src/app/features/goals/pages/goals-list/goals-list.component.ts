import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';

import { GoalService, Goal, CreateGoalDto, UpdateGoalDto } from '../../../../core/services/goal.service';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { GoalFormDialogComponent, GoalDialogData } from '../../components/goal-form-dialog/goal-form-dialog.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-goals-list',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatProgressBarModule,
        MatMenuModule,
        PageHeaderComponent,
        TranslateModule
    ],
    templateUrl: './goals-list.component.html',
    styleUrls: ['./goals-list.component.scss']
})
export class GoalsListComponent implements OnInit {
    goals: Goal[] = [];
    isLoading = false;

    constructor(
        private goalService: GoalService,
        private dialog: MatDialog,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.loadGoals();
    }

    loadGoals(): void {
        this.isLoading = true;
        this.goalService.getGoals()
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: (goals) => {
                    this.goals = goals;
                },
                error: (err) => {
                    console.error('Error loading goals', err);
                    this.snackBar.open('Error loading goals', 'Close', { duration: 3000 });
                }
            });
    }

    openGoalDialog(goal?: Goal): void {
        const dialogRef = this.dialog.open(GoalFormDialogComponent, {
            width: '500px',
            data: {
                goal
            } as GoalDialogData
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                if (goal) {
                    this.updateGoal(goal.id, result);
                } else {
                    this.createGoal(result);
                }
            }
        });
    }

    createGoal(dto: CreateGoalDto): void {
        this.isLoading = true;
        this.goalService.createGoal(dto)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: () => {
                    this.snackBar.open('Goal created', 'Close', { duration: 3000 });
                    this.loadGoals();
                },
                error: (err) => {
                    this.snackBar.open('Error creating goal', 'Close', { duration: 3000 });
                }
            });
    }

    updateGoal(id: string, dto: UpdateGoalDto): void {
        this.isLoading = true;
        this.goalService.updateGoal(id, dto)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: () => {
                    this.snackBar.open('Goal updated', 'Close', { duration: 3000 });
                    this.loadGoals();
                },
                error: (err) => {
                    this.snackBar.open('Error updating goal', 'Close', { duration: 3000 });
                }
            });
    }

    deleteGoal(goal: Goal): void {
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
                title: 'Delete Goal',
                message: 'Are you sure you want to delete this goal?',
                confirmText: 'Delete'
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.isLoading = true;
                this.goalService.deleteGoal(goal.id)
                    .pipe(finalize(() => this.isLoading = false))
                    .subscribe({
                        next: () => {
                            this.snackBar.open('Goal deleted', 'Close', { duration: 3000 });
                            this.loadGoals();
                        },
                        error: (err) => {
                            this.snackBar.open('Error deleting goal', 'Close', { duration: 3000 });
                        }
                    });
            }
        });
    }
}
