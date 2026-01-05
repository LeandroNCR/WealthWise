import { Component, Input, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';
import { TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { ReportService, CashFlowPoint } from '../../../../core/services/report.service';

@Component({
    selector: 'app-cash-flow-chart',
    standalone: true,
    imports: [CommonModule, BaseChartDirective],
    template: `
    <div class="chart-container">
        <canvas baseChart [data]="$any(barChartData)" [options]="barChartOptions" [type]="'bar'"></canvas>
    </div>
  `,
    styles: [`
    .chart-container {
        position: relative;
        height: 300px;
        width: 100%;
    }
  `]
})
export class CashFlowChartComponent implements OnInit, OnDestroy {
    @Input() months = 12;

    private destroy$ = new Subject<void>();

    public barChartData: ChartConfiguration['data'] = {
        labels: [],
        datasets: [
            { data: [], label: 'Income', backgroundColor: '#4CAF50' },
            { data: [], label: 'Expenses', backgroundColor: '#F44336' },
            { data: [], label: 'Net Flow', backgroundColor: '#2196F3', type: 'line' as const }
        ]
    };
    public barChartOptions: ChartOptions<'bar'> = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {},
            y: {
                beginAtZero: true
            }
        }
    };
    public barChartType: ChartType = 'bar';

    @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

    constructor(private reportService: ReportService, private translate: TranslateService) { }

    ngOnInit(): void {
        this.updateLabels();
        this.translate.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
            this.updateLabels();
        });
        this.loadData();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    private updateLabels(): void {
        this.translate.get(['REPORTS.CHARTS.INCOME', 'REPORTS.CHARTS.EXPENSES', 'REPORTS.CHARTS.NET_FLOW']).subscribe(t => {
            this.barChartData.datasets[0].label = t['REPORTS.CHARTS.INCOME'];
            this.barChartData.datasets[1].label = t['REPORTS.CHARTS.EXPENSES'];
            this.barChartData.datasets[2].label = t['REPORTS.CHARTS.NET_FLOW'];
            this.chart?.update();
        });
    }

    loadData(): void {
        this.reportService.getCashFlow(this.months).subscribe(points => {
            this.barChartData.labels = points.map(p => `${p.month} ${p.year}`);
            this.barChartData.datasets[0].data = points.map(p => p.income);
            this.barChartData.datasets[1].data = points.map(p => p.expenses);
            this.barChartData.datasets[2].data = points.map(p => p.netFlow);
            this.chart?.update();
        });
    }
}
