import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { DashboardTransaction } from '../../../../models/dashboard.models';

@Component({
  selector: 'app-recent-transactions',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatListModule, MatButtonModule, TranslateModule],
  template: `
    <mat-card class="widget-card">
      <mat-card-header>
        <mat-card-title>{{ 'DASHBOARD.CHARTS.RECENT_TRANSACTIONS' | translate }}</mat-card-title>
        <button mat-icon-button class="more-btn">
          <mat-icon>arrow_forward</mat-icon>
        </button>
      </mat-card-header>
      <mat-card-content class="widget-content">
        <mat-list>
          <mat-list-item *ngFor="let transaction of transactions">
            <mat-icon matListItemIcon 
              [class.income]="transaction.type === 'Income'"
              [class.expense]="transaction.type === 'Expense'">
              {{ transaction.type === 'Income' ? 'arrow_downward' : 'arrow_upward' }}
            </mat-icon>
            <div matListItemTitle>{{ transaction.description || ('DASHBOARD.CHARTS.TRANSACTION' | translate) }}</div>
            <div matListItemLine>{{ transaction.date | date }}</div>
            <div matListItemMeta class="amount" 
              [class.income]="transaction.type === 'Income'"
              [class.expense]="transaction.type === 'Expense'">
              {{ transaction.type === 'Income' ? '+' : '-' }}{{ transaction.amount | currency }}
            </div>
          </mat-list-item>
          
          <div *ngIf="transactions.length === 0" class="no-data">
             {{ 'DASHBOARD.CHARTS.NO_TRANSACTIONS' | translate }}
          </div>
        </mat-list>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .widget-card { height: 100%; }
    .widget-content { padding: 0; }
    
    .more-btn {
      position: absolute;
      right: 8px;
      top: 8px;
    }

    mat-list-item {
      .amount {
        font-weight: 500;
        &.income { color: #4caf50; }
        &.expense { color: #f44336; }
      }

      mat-icon {
        &.income { color: #4caf50; background: #e8f5e9; border-radius: 50%; padding: 4px; }
        &.expense { color: #f44336; background: #ffebee; border-radius: 50%; padding: 4px; }
      }
    }

    .no-data {
      padding: 24px;
      text-align: center;
      color: rgba(0,0,0,0.5);
    }
  `]
})
export class RecentTransactionsComponent {
  @Input() transactions: DashboardTransaction[] = [];
}
