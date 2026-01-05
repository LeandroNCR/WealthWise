import { Component, Input, OnChanges, SimpleChanges, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { MonthlyComparison } from '../../../../models/dashboard.models';

@Component({
  selector: 'app-income-expense-chart',
  standalone: true,
  imports: [CommonModule, MatCardModule, BaseChartDirective, TranslateModule],
  template: `
    <mat-card class="chart-card">
      <mat-card-header>
        <mat-card-title>{{ 'DASHBOARD.CHARTS.INCOME_VS_EXPENSES' | translate }}</mat-card-title>
      </mat-card-header>
      <mat-card-content class="chart-container">
        <canvas baseChart
          *ngIf="barChartData.labels?.length"
          [data]="barChartData"
          [options]="barChartOptions"
          [type]="barChartType">
        </canvas>
        <div *ngIf="!barChartData.labels?.length" class="no-data">
          {{ 'COMMON.EMPTY_STATES.NO_DATA' | translate }}
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chart-card { height: 100%; }
    .chart-container { height: 300px; position: relative; }
    .no-data {
      display: flex; justify-content: center; align-items: center;
      height: 100%; color: rgba(0,0,0,0.5);
    }
  `]
})
export class IncomeExpenseChartComponent implements OnChanges, OnInit, OnDestroy {
  @Input() data: MonthlyComparison[] = [];
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  private destroy$ = new Subject<void>();

  public barChartOptions: ChartConfiguration['options'] = {
    plugins: {
      legend: { display: true },
    },
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {},
      y: { min: 0 }
    }
  };
  public barChartType: ChartType = 'bar';

  public barChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [
      { data: [], label: 'Income', backgroundColor: '#4caf50' },
      { data: [], label: 'Expenses', backgroundColor: '#f44336' }
    ]
  };

  constructor(private translate: TranslateService) { }

  ngOnInit(): void {
    this.updateLabels();
    this.translate.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateLabels();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateLabels(): void {
    this.translate.get(['COMMON.TYPES.INCOME', 'COMMON.TYPES.EXPENSE']).subscribe(translations => {
      this.barChartData.datasets[0].label = translations['COMMON.TYPES.INCOME'];
      this.barChartData.datasets[1].label = translations['COMMON.TYPES.EXPENSE'];
      this.chart?.update();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.data) {
      this.updateChart(this.data);
    }
  }

  updateChart(data: MonthlyComparison[]) {
    this.barChartData.labels = data.map(d => d.month);
    this.barChartData.datasets[0].data = data.map(d => d.income);
    this.barChartData.datasets[1].data = data.map(d => d.expenses);

    this.chart?.update();
  }
}
