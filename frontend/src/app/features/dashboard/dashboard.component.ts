import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslateModule } from '@ngx-translate/core';
import { DashboardService } from './services/dashboard.service';
import {
    DashboardSummary,
    BalancePoint,
    MonthlyComparison,
    CategoryDistribution,
    BudgetProgress,
    DashboardTransaction
} from '../../models/dashboard.models';
import { SummaryCardsComponent } from './widgets/summary-cards/summary-cards.component';
import { BalanceChartComponent } from './widgets/balance-chart/balance-chart.component';
import { IncomeExpenseChartComponent } from './widgets/income-expense-chart/income-expense-chart.component';
import { ExpenseDistributionChartComponent } from './widgets/expense-distribution-chart/expense-distribution-chart.component';
import { BudgetProgressComponent } from './widgets/budget-progress/budget-progress.component';
import { RecentTransactionsComponent } from './widgets/recent-transactions/recent-transactions.component';
import { ThemeService } from '../../core/services/theme.service';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef, inject } from '@angular/core';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatGridListModule,
        MatProgressSpinnerModule,
        TranslateModule,
        SummaryCardsComponent,
        BalanceChartComponent,
        IncomeExpenseChartComponent,
        ExpenseDistributionChartComponent,
        BudgetProgressComponent,
        RecentTransactionsComponent
    ],
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
    summary: DashboardSummary | null = null;
    balanceHistory: BalancePoint[] = [];
    incomeExpenses: MonthlyComparison[] = [];
    expenseDistribution: CategoryDistribution[] = [];
    budgetProgress: BudgetProgress[] = [];
    recentTransactions: DashboardTransaction[] = [];

    isLoading = true;
    error: string | null = null;

    private destroyRef = inject(DestroyRef);

    constructor(
        private dashboardService: DashboardService,
        public themeService: ThemeService
    ) { }

    toggleTheme() {
        this.themeService.toggleTheme();
    }

    ngOnInit(): void {
        this.loadData();
    }

    loadData(): void {
        this.isLoading = true;
        this.error = null;

        forkJoin({
            summary: this.dashboardService.getSummary(),
            balanceHistory: this.dashboardService.getBalanceEvolution(),
            incomeExpenses: this.dashboardService.getIncomeVsExpenses(),
            expenseDistribution: this.dashboardService.getExpenseDistribution(),
            budgetProgress: this.dashboardService.getBudgetProgress(),
            recentTransactions: this.dashboardService.getRecentTransactions()
        }).pipe(
            takeUntilDestroyed(this.destroyRef)
        ).subscribe({
            next: (data) => {
                this.summary = data.summary;
                this.balanceHistory = data.balanceHistory;
                this.incomeExpenses = data.incomeExpenses;
                this.expenseDistribution = data.expenseDistribution;
                this.budgetProgress = data.budgetProgress;
                this.recentTransactions = data.recentTransactions;
                this.isLoading = false;
            },
            error: (err) => {
                // ignore 401s if user logs out mid-request
                if (err.status !== 401) {
                    console.error('oops dashboard failed', err);
                    this.error = 'Failed to load dashboard data';
                }
                this.isLoading = false;
            }
        });
    }
}
