import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { Account } from '../../../../models/account.models';
import { Category } from '../../../../models/category.models';
import { Transaction } from '../../../../models/transaction.models';

export interface TransactionDialogData {
    transaction?: Transaction;
    accounts: Account[];
    categories: Category[];
}

@Component({
    selector: 'app-transaction-form-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatIconModule,
        TranslateModule
    ],
    templateUrl: './transaction-form-dialog.component.html',
    styleUrls: ['./transaction-form-dialog.component.scss']
})
export class TransactionFormDialogComponent implements OnInit {
    form: FormGroup;
    isEditMode: boolean;
    accounts: Account[] = [];
    categories: Category[] = [];
    filteredCategories: Category[] = [];

    constructor(
        private fb: FormBuilder,
        public dialogRef: MatDialogRef<TransactionFormDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: TransactionDialogData
    ) {
        this.isEditMode = !!data.transaction;
        this.accounts = data.accounts;
        this.categories = data.categories;
        this.filteredCategories = [...this.categories];

        const t = data.transaction;

        this.form = this.fb.group({
            accountId: [t?.accountId || '', [Validators.required]],
            recipientAccountId: [t?.recipientAccountId || ''],
            type: [t?.type || 'Expense', [Validators.required]],
            categoryId: [t?.categoryId || '', [Validators.required]],
            amount: [t?.amount || '', [Validators.required, Validators.min(0.01)]],
            transactionDate: [t?.transactionDate ? new Date(t.transactionDate) : new Date(), [Validators.required]],
            description: [t?.description || '', [Validators.maxLength(100)]],
            notes: [t?.notes || '', [Validators.maxLength(500)]]
        });
    }

    ngOnInit(): void {
        this.form.get('type')?.valueChanges.subscribe(type => {
            this.updateValidators(type);
            this.filterCategories(type);
        });

        // Initial setup
        const initialType = this.form.get('type')?.value;
        this.updateValidators(initialType);
        this.filterCategories(initialType);
    }

    updateValidators(type: string): void {
        const categoryControl = this.form.get('categoryId');
        const recipientControl = this.form.get('recipientAccountId');

        if (type === 'Transfer') {
            categoryControl?.clearValidators();
            recipientControl?.setValidators([Validators.required]);
        } else {
            categoryControl?.setValidators([Validators.required]);
            recipientControl?.clearValidators();
        }
        categoryControl?.updateValueAndValidity();
        recipientControl?.updateValueAndValidity();
    }

    filterCategories(type: string): void {
        if (!type || type === 'Transfer') {
            this.filteredCategories = []; // No categories for transfer? Or allow optional?
            // User requirement: "no hay categoria (esto puede dejarse asi o bien agregar una categoria para este)"
            // "el problema es que cuando no hay categoria y es de tipo transferencia me deja crear la transaccion y este da error pues la categoria es obligatoria"
            // So disabling category for transfer is safest safest.
            return;
        }
        // Assuming Category has 'type' property matching Transaction Type
        // If Category type is 'Income' or 'Expense'.
        this.filteredCategories = this.categories.filter(c => c.type === type);

        // Check if current category value is still valid
        const currentCatId = this.form.get('categoryId')?.value;
        if (currentCatId && !this.filteredCategories.find(c => c.id === currentCatId)) {
            this.form.get('categoryId')?.setErrors({ invalidCategoryForType: true });
            // Optional: this.form.get('categoryId')?.setValue('');
        } else {
            this.form.get('categoryId')?.setErrors(null);
        }
    }

    onSubmit(): void {
        if (this.form.valid) {
            const formValue = this.form.value;
            // Convert date to ISO string
            const payload = {
                ...formValue,
                transactionDate: formValue.transactionDate.toISOString(),
                recipientAccountId: formValue.recipientAccountId === '' ? null : formValue.recipientAccountId,
                categoryId: formValue.categoryId === '' ? null : formValue.categoryId
            };
            this.dialogRef.close(payload);
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }
}
