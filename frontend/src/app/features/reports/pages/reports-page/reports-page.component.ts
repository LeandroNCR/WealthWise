import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslateModule } from '@ngx-translate/core';

import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { NetWorthChartComponent } from '../../components/net-worth-chart/net-worth-chart.component';
import { CashFlowChartComponent } from '../../components/cash-flow-chart/cash-flow-chart.component';
import { CashFlowSankeyComponent } from '../../components/cash-flow-sankey/cash-flow-sankey.component';
import { ReportService, FinancialSummary } from '../../../../core/services/report.service';
import { PdfExportService } from '../../../../core/services/pdf-export.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { DynamicCurrencyPipe } from '../../../../shared/pipes/dynamic-currency.pipe';

@Component({
    selector: 'app-reports-page',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTabsModule,
        MatProgressSpinnerModule,
        TranslateModule,
        DynamicCurrencyPipe,
        PageHeaderComponent,
        NetWorthChartComponent,
        CashFlowChartComponent,
        CashFlowSankeyComponent
    ],
    templateUrl: './reports-page.component.html',
    styleUrls: ['./reports-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReportsPageComponent implements OnInit {
    summary: FinancialSummary | null = null;
    isLoading = false;

    @ViewChild('reportContent', { static: false }) reportContent!: ElementRef;

    constructor(
        private reportService: ReportService,
        private pdfService: PdfExportService,
        private themeService: ThemeService,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.loadSummary();
    }

    loadSummary(): void {
        this.isLoading = true;
        this.reportService.getFinancialSummary().subscribe({
            next: (data) => {
                this.summary = data;
                this.isLoading = false;
                this.cd.markForCheck();
            },
            error: () => {
                this.isLoading = false;
                this.cd.markForCheck();
            }
        });
    }

    exportPdf(): void {
        if (!this.reportContent) return;

        const wasDark = this.themeService.isDark();

        // Create full-screen overlay appended to body (covers sidebar too)
        const overlay = this.createGlobalOverlay(wasDark);
        document.body.appendChild(overlay);

        // Switch to light mode for PDF capture
        if (wasDark) {
            this.themeService.setTheme(false);
        }

        // Wait for theme/charts to update
        setTimeout(() => {
            const container = this.reportContent.nativeElement;
            const elementsToCapture: HTMLElement[] = [];

            // 1. Summary Grid
            const summaryGrid = container.querySelector('.grid.grid-cols-1.md\\:grid-cols-4');
            if (summaryGrid) elementsToCapture.push(summaryGrid as HTMLElement);

            // 2. Charts - capture each card (fixed selector for Sankey)
            const chartCards = container.querySelectorAll('.grid.grid-cols-1.lg\\:grid-cols-2 mat-card, mat-card.mt-6');
            chartCards.forEach((card: Element) => elementsToCapture.push(card as HTMLElement));

            this.pdfService.generateDashboardReport(elementsToCapture).then(() => {
                // Restore theme and remove overlay
                if (wasDark) {
                    this.themeService.setTheme(true);
                }
                document.body.removeChild(overlay);
            }).catch(() => {
                if (wasDark) {
                    this.themeService.setTheme(true);
                }
                document.body.removeChild(overlay);
            });
        }, 500);
    }

    private createGlobalOverlay(isDark: boolean): HTMLElement {
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 999999;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(8px);
            background: ${isDark ? '#1e1e1e' : '#f5f5f5'};
        `;

        const content = document.createElement('div');
        content.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1rem;
            padding: 2rem 3rem;
            border-radius: 12px;
            background: ${isDark ? '#2d2d2d' : 'white'};
            box-shadow: ${isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(0,0,0,0.15)'};
        `;

        // Spinner (simple CSS spinner)
        const spinner = document.createElement('div');
        spinner.style.cssText = `
            width: 48px;
            height: 48px;
            border: 4px solid ${isDark ? '#555' : '#ddd'};
            border-top-color: #3f51b5;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        `;

        // Add spinner animation
        const style = document.createElement('style');
        style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
        document.head.appendChild(style);

        const message = document.createElement('span');
        message.textContent = 'Generating PDF...';
        message.style.cssText = `
            font-size: 1.1rem;
            font-weight: 500;
            color: ${isDark ? '#fff' : '#333'};
            font-family: Roboto, sans-serif;
        `;

        content.appendChild(spinner);
        content.appendChild(message);
        overlay.appendChild(content);

        return overlay;
    }
}
