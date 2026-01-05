import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyService } from '../../../core/services/currency.service';

@Component({
    selector: 'app-currency-switcher',
    standalone: true,
    imports: [CommonModule, MatButtonModule, MatMenuModule, MatIconModule],
    template: `
    <button mat-button [matMenuTriggerFor]="menu">
      <mat-icon>attach_money</mat-icon>
      {{ currencyService.currentCurrency().code }}
    </button>
    <mat-menu #menu="matMenu">
      <button mat-menu-item *ngFor="let c of currencyService.getAvailableCurrencies()" (click)="currencyService.setCurrency(c.code)">
        <span>{{ c.code }} ({{ c.symbol }})</span>
      </button>
    </mat-menu>
  `
})
export class CurrencySwitcherComponent {
    constructor(public currencyService: CurrencyService) { }
}
