import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { SankeyController, Flow } from 'chartjs-chart-sankey';
import { TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';

// Register Chart.js components and Sankey plugin
Chart.register(...registerables, SankeyController, Flow);

@Component({
    selector: 'app-cash-flow-sankey',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="chart-container relative h-[400px] w-full">
      <canvas #sankeyChart></canvas>
    </div>
  `,
    styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class CashFlowSankeyComponent implements AfterViewInit, OnDestroy {
    @ViewChild('sankeyChart') canvas!: ElementRef<HTMLCanvasElement>;
    chart: Chart | undefined;
    private destroy$ = new Subject<void>();

    constructor(private translate: TranslateService) { }

    ngAfterViewInit() {
        this.createChart();
        this.translate.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
            if (this.chart) {
                this.chart.destroy();
            }
            this.createChart();
        });
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
        if (this.chart) {
            this.chart.destroy();
        }
    }

    createChart() {
        if (!this.canvas) return;

        const ctx = this.canvas.nativeElement.getContext('2d');
        if (!ctx) return;

        // Get translations
        this.translate.get([
            'REPORTS.SANKEY.SALARY', 'REPORTS.SANKEY.FREELANCE', 'REPORTS.SANKEY.INCOME',
            'REPORTS.SANKEY.HOUSING', 'REPORTS.SANKEY.FOOD', 'REPORTS.SANKEY.TRANSPORT',
            'REPORTS.SANKEY.SAVINGS', 'REPORTS.SANKEY.UTILITIES', 'REPORTS.SANKEY.EMERGENCY_FUND',
            'REPORTS.SANKEY.INVESTMENTS'
        ]).subscribe(t => {
            const labels = {
                salary: t['REPORTS.SANKEY.SALARY'],
                freelance: t['REPORTS.SANKEY.FREELANCE'],
                income: t['REPORTS.SANKEY.INCOME'],
                housing: t['REPORTS.SANKEY.HOUSING'],
                food: t['REPORTS.SANKEY.FOOD'],
                transport: t['REPORTS.SANKEY.TRANSPORT'],
                savings: t['REPORTS.SANKEY.SAVINGS'],
                utilities: t['REPORTS.SANKEY.UTILITIES'],
                emergencyFund: t['REPORTS.SANKEY.EMERGENCY_FUND'],
                investments: t['REPORTS.SANKEY.INVESTMENTS']
            };

            // Colors for nodes
            const colors: { [key: string]: string } = {
                [labels.salary]: '#4ade80',
                [labels.freelance]: '#4ade80',
                [labels.income]: '#22c55e',
                [labels.housing]: '#f87171',
                [labels.food]: '#fb923c',
                [labels.transport]: '#60a5fa',
                [labels.savings]: '#c084fc',
                [labels.utilities]: '#94a3b8'
            };

            const getColor = (name: string) => colors[name] || '#cbd5e1';

            this.chart = new Chart(ctx, {
                type: 'sankey',
                data: {
                    datasets: [{
                        label: 'Cash Flow',
                        data: [
                            { from: labels.salary, to: labels.income, flow: 4000 },
                            { from: labels.freelance, to: labels.income, flow: 1200 },

                            { from: labels.income, to: labels.housing, flow: 1500 },
                            { from: labels.income, to: labels.food, flow: 800 },
                            { from: labels.income, to: labels.transport, flow: 300 },
                            { from: labels.income, to: labels.utilities, flow: 200 },
                            { from: labels.income, to: labels.savings, flow: 2400 },

                            { from: labels.savings, to: labels.emergencyFund, flow: 1000 },
                            { from: labels.savings, to: labels.investments, flow: 1400 }
                        ],
                        colorFrom: (c: any) => getColor(c.dataset.data[c.dataIndex].from),
                        colorTo: (c: any) => getColor(c.dataset.data[c.dataIndex].to),
                        colorMode: 'gradient',
                        size: 'max',
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: (context: any) => {
                                    const point = context.raw;
                                    return `${point.from} -> ${point.to}: $${point.flow}`;
                                }
                            }
                        }
                    }
                }
            } as any);
        });
    }
}
