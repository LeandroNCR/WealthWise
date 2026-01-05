import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { Account, CreateAccountDto, UpdateAccountDto } from '../../../../models/account.models';

export interface AccountDialogData {
  account?: Account;
}

@Component({
  selector: 'app-account-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    TranslateModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isEditing ? ('ACCOUNTS.EDIT' | translate) : ('ACCOUNTS.NEW' | translate) }}</h2>
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>{{ 'ACCOUNTS.FORM.ACCOUNT_NAME' | translate }}</mat-label>
          <input matInput formControlName="name" [placeholder]="'ACCOUNTS.FORM.PLACEHOLDER_NAME' | translate">
          <mat-error *ngIf="form.get('name')?.hasError('required')">{{ 'ACCOUNTS.ERRORS.NAME_REQUIRED' | translate }}</mat-error>
        </mat-form-field>

        <div class="row">
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>{{ 'ACCOUNTS.FORM.ACCOUNT_TYPE' | translate }}</mat-label>
            <mat-select formControlName="type">
              <mat-option value="Checking">{{ 'ACCOUNTS.TYPES.CHECKING' | translate }}</mat-option>
              <mat-option value="Savings">{{ 'ACCOUNTS.TYPES.SAVINGS' | translate }}</mat-option>
              <mat-option value="CreditCard">{{ 'ACCOUNTS.TYPES.CREDIT_CARD' | translate }}</mat-option>
              <mat-option value="Cash">{{ 'ACCOUNTS.TYPES.CASH' | translate }}</mat-option>
              <mat-option value="Investment">{{ 'ACCOUNTS.TYPES.INVESTMENT' | translate }}</mat-option>
            </mat-select>
            <mat-error *ngIf="form.get('type')?.hasError('required')">{{ 'ACCOUNTS.ERRORS.TYPE_REQUIRED' | translate }}</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="half-width">
            <mat-label>{{ 'ACCOUNTS.FORM.CURRENCY' | translate }}</mat-label>
            <mat-select formControlName="currency">
              <mat-option value="USD">USD</mat-option>
              <mat-option value="EUR">EUR</mat-option>
              <mat-option value="GBP">GBP</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width" *ngIf="!isEditing">
          <mat-label>{{ 'ACCOUNTS.FORM.INITIAL_BALANCE' | translate }}</mat-label>
          <input matInput type="number" formControlName="initialBalance">
          <span matPrefix>$&nbsp;</span>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>{{ 'ACCOUNTS.FORM.DESCRIPTION' | translate }}</mat-label>
          <textarea matInput formControlName="description" rows="3"></textarea>
        </mat-form-field>

      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>{{ 'COMMON.ACTIONS.CANCEL' | translate }}</button>
        <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
          {{ isEditing ? ('COMMON.ACTIONS.SAVE_CHANGES' | translate) : ('ACCOUNTS.FORM.CREATE' | translate) }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    .full-width { width: 100%; margin-bottom: 8px; }
    .half-width { width: 48%; }
    .row { display: flex; justify-content: space-between; gap: 4%; margin-bottom: 8px; }
    textarea { resize: vertical; }
  `]
})
export class AccountFormDialogComponent implements OnInit {
  form: FormGroup;
  isEditing: boolean = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<AccountFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AccountDialogData
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      type: ['', Validators.required],
      currency: ['USD', Validators.required],
      initialBalance: [0],
      description: ['']
    });
  }

  ngOnInit(): void {
    if (this.data?.account) {
      this.isEditing = true;
      this.form.patchValue({
        name: this.data.account.name,
        type: this.data.account.type,
        currency: this.data.account.currency,
        description: this.data.account.description
      });
      // Initial balance is typically not editable after creation in this simple model
      this.form.get('initialBalance')?.disable();
    }
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.dialogRef.close(this.form.getRawValue());
    }
  }
}
