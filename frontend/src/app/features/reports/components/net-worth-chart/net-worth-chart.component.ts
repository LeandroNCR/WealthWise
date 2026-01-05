import { Component, Input, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';
import { TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { ReportService, NetWorthPoint } from '../../../../core/services/report.service';

@Component({
    selector: 'app-net-worth-chart',
    standalone: true,
    imports: [CommonModule, BaseChartDirective],
    template: `
    <div class="chart-container">
        <canvas baseChart [data]="$any(lineChartData)" [options]="lineChartOptions" [type]="'line'"></canvas>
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
export class NetWorthChartComponent implements OnInit, OnDestroy {
    @Input() months = 12; // Default to 12 months

    private destroy$ = new Subject<void>();

    public lineChartData: ChartConfiguration['data'] = {
        labels: [],
        datasets: [
            {
                data: [],
                label: 'Net Worth',
                fill: true,
                tension: 0.4,
                borderColor: '#4CAF50',
                backgroundColor: 'rgba(76, 175, 80, 0.1)'
            }
        ]
    };
    public lineChartOptions: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false }
        },
        scales: {
            y: {
                beginAtZero: false
            }
        }
    };
    public lineChartType: ChartType = 'line';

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
        this.translate.get('REPORTS.CHARTS.NET_WORTH').subscribe(label => {
            this.lineChartData.datasets[0].label = label;
            this.chart?.update();
        });
    }

    loadData(): void {
        this.reportService.getNetWorthHistory(this.months).subscribe(points => {
            this.lineChartData.labels = points.map(p => new Date(p.date).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }));
            this.lineChartData.datasets[0].data = points.map(p => p.netWorth);
            this.chart?.update();
        });
    }
}
