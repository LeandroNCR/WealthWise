import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { BudgetProgress } from '../../../../models/dashboard.models';

@Component({
  selector: 'app-budget-progress',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatProgressBarModule, MatIconModule, TranslateModule],
  template: `
    <mat-card class="widget-card">
      <mat-card-header>
        <mat-card-title>{{ 'DASHBOARD.CHARTS.MONTHLY_BUDGETS' | translate }}</mat-card-title>
      </mat-card-header>
      <mat-card-content class="widget-content">
        <div class="budget-list" *ngIf="budgets.length; else noBudgets">
          <div class="budget-item" *ngFor="let budget of budgets">
            <div class="budget-header">
              <div class="budget-info">
                <span class="category-name">{{ budget.categoryName }}</span>
                <span class="amounts">
                  {{ budget.currentSpent | currency }} / {{ budget.budgetLimit | currency }}
                </span>
              </div>
              <div class="percentage" [class.over]="budget.isOverBudget">
                {{ budget.percentageUsed }}%
              </div>
            </div>
            
            <mat-progress-bar 
              mode="determinate" 
              [value]="budget.percentageUsed > 100 ? 100 : budget.percentageUsed"
              [color]="budget.isOverBudget ? 'warn' : 'primary'">
            </mat-progress-bar>
          </div>
        </div>
        
        <ng-template #noBudgets>
          <div class="no-data">
            <p>{{ 'DASHBOARD.CHARTS.NO_BUDGETS' | translate }}</p>
          </div>
        </ng-template>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .widget-card { height: 100%; }
    .widget-content { padding-top: 16px; min-height: 200px; }
    
    .budget-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .budget-item {
      .budget-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        margin-bottom: 4px;

        .budget-info {
          display: flex;
          flex-direction: column;
          
          .category-name { 
            font-weight: 500; 
            font-size: 0.95rem;
          }
          
          .amounts { 
            font-size: 0.8rem; 
            color: rgba(0,0,0,0.6); 
          }
        }

        .percentage {
          font-weight: 500;
          font-size: 0.9rem;
          &.over { color: #f44336; }
        }
      }
    }

    .no-data {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100%;
      color: rgba(0,0,0,0.5);
      min-height: 150px;
    }
  `]
})
export class BudgetProgressComponent {
  @Input() budgets: BudgetProgress[] = [];
}
