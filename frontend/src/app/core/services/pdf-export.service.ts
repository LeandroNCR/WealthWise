import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Injectable({
    providedIn: 'root'
})
export class PdfExportService {

    constructor() {
        // Optimize canvas for multiple readback operations (fixes Chrome warnings)
        const originalGetContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (
            this: HTMLCanvasElement,
            contextId: string,
            options?: any
        ): RenderingContext | null {
            if (contextId === '2d') {
                options = { ...options, willReadFrequently: true };
            }
            return originalGetContext.call(this, contextId, options);
        } as typeof HTMLCanvasElement.prototype.getContext;
    }

    async generateDashboardReport(elements: HTMLElement[], title: string = 'Financial Report') {
        try {
            const pdf = new jsPDF('l', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const margin = 10;
            const contentWidth = pdfWidth - (margin * 2);

            // Page 1: Header + Summary + Net Worth Chart
            this.addHeader(pdf, title, margin, pdfWidth);
            let currentY = 38;

            if (elements[0]) {
                const canvas = await this.captureElement(elements[0]);
                const imgHeight = this.fitToWidth(canvas, contentWidth, pdf);
                pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin, currentY, contentWidth, imgHeight);
                currentY += imgHeight + 5;
            }

            if (elements[1]) {
                const canvas = await this.captureElement(elements[1]);
                const maxHeight = pdfHeight - currentY - margin;
                const imgHeight = Math.min(this.fitToWidth(canvas, contentWidth, pdf), maxHeight);
                pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin, currentY, contentWidth, imgHeight);
            }

            // Page 2: Cash Flow + Sankey Charts
            pdf.addPage();
            let page2Y = margin;

            if (elements[2]) {
                const canvas = await this.captureElement(elements[2]);
                const maxHeight = (pdfHeight - margin * 2 - 5) / 2;
                const imgHeight = Math.min(this.fitToWidth(canvas, contentWidth, pdf), maxHeight);
                pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin, page2Y, contentWidth, imgHeight);
                page2Y += imgHeight + 5;
            }

            if (elements[3]) {
                const canvas = await this.captureElement(elements[3]);
                const remainingHeight = pdfHeight - page2Y - margin;
                const imgHeight = Math.min(this.fitToWidth(canvas, contentWidth, pdf), remainingHeight);
                pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin, page2Y, contentWidth, imgHeight);
            }

            const fileName = `${title.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
            pdf.save(fileName);

        } catch (error) {
            console.error('Error generating PDF:', error);
        }
    }

    private addHeader(pdf: jsPDF, title: string, margin: number, pdfWidth: number): void {
        const today = new Date().toLocaleDateString();
        pdf.setFontSize(22);
        pdf.setTextColor(63, 81, 181);
        pdf.text(title, margin, 20);
        pdf.setFontSize(10);
        pdf.setTextColor(100);
        pdf.text(`Generated on: ${today}`, margin, 28);
        pdf.setLineWidth(0.5);
        pdf.line(margin, 32, pdfWidth - margin, 32);
    }

    private async captureElement(element: HTMLElement): Promise<HTMLCanvasElement> {
        return html2canvas(element, {
            scale: 4,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
            ignoreElements: (el) => el.hasAttribute('data-html2canvas-ignore')
        });
    }

    private fitToWidth(canvas: HTMLCanvasElement, targetWidth: number, pdf: jsPDF): number {
        const imgProps = pdf.getImageProperties(canvas.toDataURL('image/png'));
        return (imgProps.height * targetWidth) / imgProps.width;
    }
}
