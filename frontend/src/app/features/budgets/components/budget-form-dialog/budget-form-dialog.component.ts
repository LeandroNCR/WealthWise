import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { Budget, CreateBudgetDto } from '../../../../core/services/budget.service';
import { Category } from '../../../../models/category.models';

export interface BudgetDialogData {
    budget?: Budget;
    categories: Category[];
}

@Component({
    selector: 'app-budget-form-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatIconModule,
        TranslateModule
    ],
    templateUrl: './budget-form-dialog.component.html',
    styleUrls: ['./budget-form-dialog.component.scss']
})
export class BudgetFormDialogComponent implements OnInit {
    form: FormGroup;
    isEditMode = false;
    months = [
        { value: 1, label: 'January' },
        { value: 2, label: 'February' },
        { value: 3, label: 'March' },
        { value: 4, label: 'April' },
        { value: 5, label: 'May' },
        { value: 6, label: 'June' },
        { value: 7, label: 'July' },
        { value: 8, label: 'August' },
        { value: 9, label: 'September' },
        { value: 10, label: 'October' },
        { value: 11, label: 'November' },
        { value: 12, label: 'December' }
    ];
    years: number[] = [];

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<BudgetFormDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: BudgetDialogData
    ) {
        const currentYear = new Date().getFullYear();
        for (let i = -1; i < 5; i++) {
            this.years.push(currentYear + i);
        }

        this.form = this.fb.group({
            categoryId: ['', Validators.required],
            amount: [0, [Validators.required, Validators.min(0.01)]],
            month: [new Date().getMonth() + 1, Validators.required],
            year: [currentYear, Validators.required]
        });
    }

    ngOnInit(): void {
        if (this.data.budget) {
            this.isEditMode = true;
            const startDate = new Date(this.data.budget.periodStart);
            this.form.patchValue({
                categoryId: this.data.budget.categoryId,
                amount: this.data.budget.amount,
                month: startDate.getMonth() + 1,
                year: startDate.getFullYear()
            });
            this.form.get('categoryId')?.disable(); // Can't change category/period on edit usually? Entity logic allows it? 
            // UpdateBudgetDto allows amount/period update. 
            // But let's keep category fixed for simplicity to avoid duplicate checks in frontend logic complexity, if user wants new category budget they create new.
            // But period change is valid (e.g. extending).
        }
    }

    onSubmit(): void {
        if (this.form.valid) {
            const formValue = this.form.getRawValue(); // Raw value to get disabled fields too if needed, but categoryId is inside.

            // Construct dates
            const startDate = new Date(formValue.year, formValue.month - 1, 1);
            // UTC issues? Backend expects DateTime. Frontend Date is local.
            // Send as ISO string. 
            // To ensure no timezone shifts, we can use UTC components.
            const utcStartDate = new Date(Date.UTC(formValue.year, formValue.month - 1, 1));
            const utcEndDate = new Date(Date.UTC(formValue.year, formValue.month, 0)); // Last day of month

            const result: CreateBudgetDto = {
                categoryId: formValue.categoryId,
                amount: formValue.amount,
                periodStart: utcStartDate.toISOString(),
                periodEnd: utcEndDate.toISOString()
            };

            this.dialogRef.close(result);
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }
}
