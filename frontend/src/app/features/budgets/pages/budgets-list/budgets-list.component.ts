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

import { BudgetService, Budget, CreateBudgetDto, UpdateBudgetDto } from '../../../../core/services/budget.service';
import { CategoryService } from '../../../../core/services/category.service';
import { Category } from '../../../../models/category.models';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { BudgetFormDialogComponent, BudgetDialogData } from '../../components/budget-form-dialog/budget-form-dialog.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-budgets-list',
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
    templateUrl: './budgets-list.component.html',
    styleUrls: ['./budgets-list.component.scss']
})
export class BudgetsListComponent implements OnInit {
    budgets: Budget[] = [];
    categories: Category[] = [];
    isLoading = false;
    currentDate = new Date();

    constructor(
        private budgetService: BudgetService,
        private categoryService: CategoryService,
        private dialog: MatDialog,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.loadData();
    }

    loadData(): void {
        this.isLoading = true;
        forkJoin({
            budgets: this.budgetService.getBudgets(this.currentDate.getMonth() + 1, this.currentDate.getFullYear()),
            categories: this.categoryService.getAllCategories()
        })
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: (res) => {
                    this.budgets = res.budgets;
                    this.categories = res.categories;
                },
                error: (err) => {
                    console.error('Error loading budgets', err);
                    this.snackBar.open('Error loading budgets', 'Close', { duration: 3000 });
                }
            });
    }

    openBudgetDialog(budget?: Budget): void {
        const dialogRef = this.dialog.open(BudgetFormDialogComponent, {
            width: '500px',
            data: {
                budget,
                categories: this.categories
            } as BudgetDialogData
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                if (budget) {
                    this.updateBudget(budget.id, result);
                } else {
                    this.createBudget(result);
                }
            }
        });
    }

    createBudget(dto: CreateBudgetDto): void {
        this.isLoading = true;
        this.budgetService.createBudget(dto)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: () => {
                    this.snackBar.open('Budget created', 'Close', { duration: 3000 });
                    this.loadData();
                },
                error: (err) => {
                    this.snackBar.open('Error creating budget', 'Close', { duration: 3000 });
                }
            });
    }

    updateBudget(id: string, dto: UpdateBudgetDto): void {
        this.isLoading = true;
        this.budgetService.updateBudget(id, dto)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: () => {
                    this.snackBar.open('Budget updated', 'Close', { duration: 3000 });
                    this.loadData();
                },
                error: (err) => {
                    this.snackBar.open('Error updating budget', 'Close', { duration: 3000 });
                }
            });
    }

    deleteBudget(budget: Budget): void {
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
                title: 'Delete Budget',
                message: 'Are you sure you want to delete this budget?',
                confirmText: 'Delete'
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.isLoading = true;
                this.budgetService.deleteBudget(budget.id)
                    .pipe(finalize(() => this.isLoading = false))
                    .subscribe({
                        next: () => {
                            this.snackBar.open('Budget deleted', 'Close', { duration: 3000 });
                            this.loadData();
                        },
                        error: (err) => {
                            this.snackBar.open('Error deleting budget', 'Close', { duration: 3000 });
                        }
                    });
            }
        });
    }
}
