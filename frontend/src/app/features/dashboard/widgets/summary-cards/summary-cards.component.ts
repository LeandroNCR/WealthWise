import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { DashboardSummary } from '../../../../models/dashboard.models';

@Component({
    selector: 'app-summary-cards',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatIconModule, TranslateModule],
    template: `
    <div class="summary-cards-grid" *ngIf="summary">
      <mat-card class="summary-card balance">
        <mat-card-header>
          <div mat-card-avatar class="icon-container">
            <mat-icon>account_balance_wallet</mat-icon>
          </div>
          <mat-card-title>{{ 'DASHBOARD.SUMMARY.TOTAL_BALANCE' | translate }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <span class="currency">{{ summary.totalBalance | currency }}</span>
        </mat-card-content>
      </mat-card>

      <mat-card class="summary-card income">
        <mat-card-header>
          <div mat-card-avatar class="icon-container">
            <mat-icon>trending_up</mat-icon>
          </div>
          <mat-card-title>{{ 'DASHBOARD.SUMMARY.INCOME' | translate }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <span class="currency">{{ summary.monthlyIncome | currency }}</span>
          <span class="period-label">{{ 'DASHBOARD.SUMMARY.THIS_MONTH' | translate }}</span>
        </mat-card-content>
      </mat-card>

      <mat-card class="summary-card expense">
        <mat-card-header>
          <div mat-card-avatar class="icon-container">
            <mat-icon>trending_down</mat-icon>
          </div>
          <mat-card-title>{{ 'DASHBOARD.SUMMARY.EXPENSES' | translate }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <span class="currency">{{ summary.monthlyExpenses | currency }}</span>
          <span class="period-label">{{ 'DASHBOARD.SUMMARY.THIS_MONTH' | translate }}</span>
        </mat-card-content>
      </mat-card>

      <mat-card class="summary-card savings">
        <mat-card-header>
          <div mat-card-avatar class="icon-container">
            <mat-icon>savings</mat-icon>
          </div>
          <mat-card-title>{{ 'DASHBOARD.SUMMARY.SAVINGS' | translate }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <span class="currency" [class.positive]="summary.monthlySavings > 0" [class.negative]="summary.monthlySavings < 0">
            {{ summary.monthlySavings | currency }}
          </span>
          <span class="rate" *ngIf="summary.monthlyIncome > 0">
            {{ summary.savingsRate }}% {{ 'DASHBOARD.SUMMARY.SAVINGS_RATE' | translate }}
          </span>
        </mat-card-content>
      </mat-card>
    </div>
  `,
    styles: [`
    .summary-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 24px;
      margin-bottom: 24px;
    }

    .summary-card {
      height: 100%;
      
      .icon-container {
        background-color: rgba(0,0,0,0.04);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        
        mat-icon {
          color: #666;
        }
      }

      &.balance .icon-container mat-icon { color: #3f51b5; }
      &.income .icon-container mat-icon { color: #4caf50; }
      &.expense .icon-container mat-icon { color: #f44336; }
      &.savings .icon-container mat-icon { color: #ff9800; }

      mat-card-title {
        font-size: 0.9rem;
        color: rgba(0, 0, 0, 0.6);
        margin-bottom: 0;
      }

      .currency {
        font-size: 1.8rem;
        font-weight: 500;
        display: block;
        margin-top: 12px;
        margin-bottom: 4px;
      }

      .income .currency { color: #4caf50; }
      .expense .currency { color: #f44336; }
      .savings .currency.positive { color: #4caf50; }
      .savings .currency.negative { color: #f44336; }

      .period-label, .rate {
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.5);
      }
    }
  `]
})
export class SummaryCardsComponent {
    @Input() summary: DashboardSummary | null = null;
}
