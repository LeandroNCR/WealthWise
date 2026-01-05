import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-page-header',
    standalone: true,
    imports: [CommonModule, MatButtonModule, MatIconModule],
    template: `
    <div class="page-header">
      <div class="title-section">
        <h1 *ngIf="title">{{ title }}</h1>
        <p *ngIf="subtitle" class="subtitle">{{ subtitle }}</p>
      </div>
      <div class="actions">
        <!-- Projection for custom actions -->
        <ng-content></ng-content>
        
        <!-- Standard Primary Action -->
        <button *ngIf="actionLabel" mat-raised-button color="primary" (click)="actionClick.emit()">
          <mat-icon *ngIf="actionIcon">{{ actionIcon }}</mat-icon>
          {{ actionLabel }}
        </button>
      </div>
    </div>
    <div class="divider"></div>
  `,
    styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .title-section {
      h1 {
        margin: 0;
        font-size: 24px;
        font-weight: 500;
        color: var(--text-primary, rgba(0,0,0,0.87));
      }

      .subtitle {
        margin: 4px 0 0 0;
        color: rgba(0,0,0,0.6);
        font-size: 14px;
      }
    }

    .actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .divider {
      height: 1px;
      background-color: rgba(0,0,0,0.12);
      margin-bottom: 24px;
    }
    
    // Dark mode support
    :host-context(.dark-theme) {
       .title-section h1 { color: #e0e0e0; }
       .title-section .subtitle { color: rgba(255,255,255,0.7); }
       .divider { background-color: rgba(255,255,255,0.12); }
    }
  `]
})
export class PageHeaderComponent {
    @Input() title: string = '';
    @Input() subtitle: string = '';
    @Input() actionLabel: string = '';
    @Input() actionIcon: string = 'add';
    @Output() actionClick = new EventEmitter<void>();
}
