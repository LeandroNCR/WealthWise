import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';

import { AccountService } from '../../../../core/services/account.service';
import { Account } from '../../../../models/account.models';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { AccountFormDialogComponent } from '../../components/account-form-dialog/account-form-dialog.component';

@Component({
  selector: 'app-accounts-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    PageHeaderComponent,
    TranslateModule
  ],
  template: `
    <app-page-header 
      [title]="'ACCOUNTS.TITLE' | translate" 
      [subtitle]="'ACCOUNTS.SUBTITLE' | translate"
      [actionLabel]="'ACCOUNTS.NEW' | translate"
      actionIcon="add"
      (actionClick)="openAccountDialog()">
    </app-page-header>

    <div class="table-container mat-elevation-z2">
      <table mat-table [dataSource]="accounts">
        <!-- Icon Column -->
        <ng-container matColumnDef="icon">
          <th mat-header-cell *matHeaderCellDef>{{ 'ACCOUNTS.TABLE.TYPE' | translate }}</th>
          <td mat-cell *matCellDef="let account">
            <mat-icon [class.credit]="account.type === 'CreditCard'" 
                      [class.savings]="account.type === 'Savings'"
                      class="type-icon">
              {{ getIconForType(account.type) }}
            </mat-icon>
          </td>
        </ng-container>

        <!-- Name Column -->
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>{{ 'ACCOUNTS.TABLE.NAME' | translate }}</th>
          <td mat-cell *matCellDef="let account"> 
            <div class="account-name">
              <span class="main-text">{{ account.name }}</span>
              <span class="sub-text">{{ account.type }}</span>
            </div>
          </td>
        </ng-container>

        <!-- Balance Column -->
        <ng-container matColumnDef="balance">
          <th mat-header-cell *matHeaderCellDef>{{ 'ACCOUNTS.TABLE.BALANCE' | translate }}</th>
          <td mat-cell *matCellDef="let account" class="amount-cell">
            <span [class.negative]="account.balance < 0">
              {{ account.balance | currency:account.currency }}
            </span>
          </td>
        </ng-container>

        <!-- Status Column -->
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>{{ 'ACCOUNTS.TABLE.STATUS' | translate }}</th>
          <td mat-cell *matCellDef="let account">
            <mat-chip-option [selected]="false" [color]="account.isActive ? 'primary' : 'warn'">
              {{ account.isActive ? ('ACCOUNTS.STATUS.ACTIVE' | translate) : ('ACCOUNTS.STATUS.ARCHIVED' | translate) }}
            </mat-chip-option>
          </td>
        </ng-container>

        <!-- Actions Column -->
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef> </th>
          <td mat-cell *matCellDef="let account">
            <button mat-icon-button [matMenuTriggerFor]="menu">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #menu="matMenu">
              <button mat-menu-item (click)="openAccountDialog(account)">
                <mat-icon>edit</mat-icon>
                <span>{{ 'COMMON.ACTIONS.EDIT' | translate }}</span>
              </button>
              <button mat-menu-item (click)="deleteAccount(account)">
                <mat-icon color="warn">delete</mat-icon>
                <span>{{ 'COMMON.ACTIONS.DELETE' | translate }}</span>
              </button>
            </mat-menu>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>

        <tr class="mat-row" *matNoDataRow>
          <td class="mat-cell" colspan="5" style="text-align: center; padding: 24px;">
            {{ 'ACCOUNTS.EMPTY_STATE.TITLE' | translate }}
          </td>
        </tr>
      </table>
    </div>
  `,
  styles: [`
    .table-container {
      border-radius: 8px;
      overflow: hidden;
      background: white;
    }
    
    table { width: 100%; }

    .type-icon {
        color: #757575;
        &.credit { color: #f44336; }
        &.savings { color: #4caf50; }
    }

    .account-name {
      display: flex;
      flex-direction: column;
      .main-text { font-weight: 500; font-size: 14px; }
      .sub-text { font-size: 12px; color: rgba(0,0,0,0.54); }
    }

    .amount-cell {
      font-family: 'Roboto Mono', monospace;
      font-weight: 500;
      .negative { color: #f44336; }
    }
  `]
})
export class AccountsListComponent implements OnInit {
  accounts: Account[] = [];
  displayedColumns: string[] = ['icon', 'name', 'balance', 'status', 'actions'];
  private destroyRef = inject(DestroyRef);

  constructor(
    private accountService: AccountService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.loadAccounts();
  }

  loadAccounts(): void {
    this.accountService.getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.accounts = data,
        error: () => this.showSnackBar('Error loading accounts', 'error')
      });
  }

  openAccountDialog(account?: Account): void {
    const dialogRef = this.dialog.open(AccountFormDialogComponent, {
      width: '400px',
      data: { account }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (account) {
          // Update
          this.accountService.update(account.id, result).subscribe({
            next: () => {
              this.loadAccounts();
              this.showSnackBar('Account updated successfully');
            },
            error: () => this.showSnackBar('Error updating account', 'error')
          });
        } else {
          // Create
          this.accountService.create(result).subscribe({
            next: () => {
              this.loadAccounts();
              this.showSnackBar('Account created successfully');
            },
            error: () => this.showSnackBar('Error creating account', 'error')
          });
        }
      }
    });
  }

  deleteAccount(account: Account): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Account',
        message: `Are you sure you want to delete "${account.name}"? This action cannot be undone.`,
        confirmText: 'Delete',
        confirmColor: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.accountService.delete(account.id).subscribe({
          next: () => {
            this.loadAccounts();
            this.showSnackBar('Account deleted');
          },
          error: () => this.showSnackBar('Error deleting account', 'error')
        });
      }
    });
  }

  getIconForType(type: string): string {
    switch (type) {
      case 'Checking': return 'account_balance';
      case 'Savings': return 'savings';
      case 'CreditCard': return 'credit_card';
      case 'Cash': return 'account_balance_wallet';
      case 'Investment': return 'trending_up';
      default: return 'account_balance';
    }
  }

  private showSnackBar(message: string, type: 'success' | 'error' = 'success'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: type === 'error' ? ['error-snackbar'] : undefined
    });
  }
}
