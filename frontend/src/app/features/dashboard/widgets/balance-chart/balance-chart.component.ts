import { Component, Input, OnChanges, SimpleChanges, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { BalancePoint } from '../../../../models/dashboard.models';

@Component({
  selector: 'app-balance-chart',
  standalone: true,
  imports: [CommonModule, MatCardModule, BaseChartDirective, TranslateModule],
  template: `
    <mat-card class="chart-card">
      <mat-card-header>
        <mat-card-title>{{ 'DASHBOARD.CHARTS.BALANCE_EVOLUTION' | translate }}</mat-card-title>
      </mat-card-header>
      <mat-card-content class="chart-container">
        <canvas baseChart
          *ngIf="lineChartData.labels?.length"
          [data]="lineChartData"
          [options]="lineChartOptions"
          [type]="lineChartType">
        </canvas>
        <div *ngIf="!lineChartData.labels?.length" class="no-data">
          {{ 'COMMON.EMPTY_STATES.NO_DATA_PERIOD' | translate }}
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chart-card {
      height: 100%;
    }
    .chart-container {
      height: 300px;
      position: relative;
    }
    .no-data {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100%;
      color: rgba(0,0,0,0.5);
    }
  `]
})
export class BalanceChartComponent implements OnChanges, OnInit, OnDestroy {
  @Input() data: BalancePoint[] = [];

  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  private destroy$ = new Subject<void>();

  public lineChartData: ChartConfiguration['data'] = {
    datasets: [
      {
        data: [],
        label: 'Total Balance',
        backgroundColor: 'rgba(63, 81, 181, 0.2)',
        borderColor: 'rgba(63, 81, 181, 1)',
        pointBackgroundColor: 'rgba(63, 81, 181, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(63, 81, 181, 0.8)',
        fill: 'origin',
      }
    ],
    labels: []
  };

  public lineChartOptions: ChartConfiguration['options'] = {
    elements: {
      line: {
        tension: 0.4
      }
    },
    scales: {
      y: {
        position: 'left',
      },
    },
    plugins: {
      legend: { display: true },
    },
    responsive: true,
    maintainAspectRatio: false
  };

  public lineChartType: ChartType = 'line';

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
    this.translate.get('DASHBOARD.CHARTS.TOTAL_BALANCE').subscribe(label => {
      this.lineChartData.datasets[0].label = label;
      this.chart?.update();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.data) {
      this.updateChart(this.data);
    }
  }

  updateChart(data: BalancePoint[]) {
    this.lineChartData.labels = data.map(point => point.formattedDate);
    this.lineChartData.datasets[0].data = data.map(point => point.totalBalance);

    this.chart?.update();
  }
}
