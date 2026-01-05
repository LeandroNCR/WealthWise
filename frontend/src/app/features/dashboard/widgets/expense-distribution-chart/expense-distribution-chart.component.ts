import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { TranslateModule } from '@ngx-translate/core';
import { CategoryDistribution } from '../../../../models/dashboard.models';

@Component({
  selector: 'app-expense-distribution-chart',
  standalone: true,
  imports: [CommonModule, MatCardModule, BaseChartDirective, TranslateModule],
  template: `
    <mat-card class="chart-card">
      <mat-card-header>
        <mat-card-title>{{ 'DASHBOARD.CHARTS.EXPENSE_DISTRIBUTION' | translate }}</mat-card-title>
      </mat-card-header>
      <mat-card-content class="chart-container">
        <canvas baseChart
          *ngIf="doughnutChartData.labels?.length"
          [data]="doughnutChartData"
          [options]="doughnutChartOptions"
          [type]="doughnutChartType">
        </canvas>
        <div *ngIf="!doughnutChartData.labels?.length" class="no-data">
          {{ 'DASHBOARD.CHARTS.NO_EXPENSE_DATA' | translate }}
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
export class ExpenseDistributionChartComponent implements OnChanges {
  @Input() data: CategoryDistribution[] = [];
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  public doughnutChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right' }
    }
  };
  public doughnutChartType: ChartType = 'doughnut';

  public doughnutChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: []
      }
    ]
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.data) {
      this.updateChart(this.data);
    }
  }

  updateChart(data: CategoryDistribution[]) {
    this.doughnutChartData.labels = data.map(d => d.categoryName);
    (this.doughnutChartData.datasets[0] as any).data = data.map(d => d.totalAmount);
    (this.doughnutChartData.datasets[0] as any).backgroundColor = data.map(d => d.categoryColor || this.getRandomColor());

    this.chart?.update();
  }

  getRandomColor() {
    return '#' + Math.floor(Math.random() * 16777215).toString(16);
  }
}
