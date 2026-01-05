import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { Category } from '../../../../models/category.models';

export interface CategoryDialogData {
    category?: Category;
    defaultType?: string;
}

@Component({
    selector: 'app-category-form-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatSelectModule,
        MatIconModule,
        TranslateModule
    ],
    templateUrl: './category-form-dialog.component.html',
    styleUrls: ['./category-form-dialog.component.scss']
})
export class CategoryFormDialogComponent implements OnInit {
    form: FormGroup;
    isEditMode = false;

    // Predefined icons and colors for selection
    icons = [
        'category', 'restaurant', 'shopping_cart', 'directions_car', 'home',
        'work', 'medical_services', 'school', 'fitness_center', 'flight',
        'pets', 'local_cafe', 'movie', 'gamepad', 'account_balance_wallet',
        'savings', 'attach_money', 'payments', 'trending_up', 'redeem'
    ];

    colors = [
        '#F44336', '#E91E63', '#9C27B0', '#673AB7', '#3F51B5',
        '#2196F3', '#03A9F4', '#00BCD4', '#009688', '#4CAF50',
        '#8BC34A', '#CDDC39', '#FFEB3B', '#FFC107', '#FF9800',
        '#FF5722', '#795548', '#9E9E9E', '#607D8B'
    ];

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<CategoryFormDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: CategoryDialogData
    ) {
        this.form = this.fb.group({
            name: ['', Validators.required],
            type: [data.defaultType || 'Expense', Validators.required],
            icon: ['category', Validators.required], // Default icon
            color: ['#9E9E9E', Validators.required] // Default color
        });
    }

    ngOnInit(): void {
        if (this.data.category) {
            this.isEditMode = true;
            this.form.patchValue({
                name: this.data.category.name,
                type: this.data.category.type,
                icon: this.data.category.icon,
                color: this.data.category.color
            });
            // Lock type on edit if desired, or allow change? 
            // Usually type doesn't change, but let's allow it for custom categories.
        }
    }

    onSubmit(): void {
        if (this.form.valid) {
            this.dialogRef.close(this.form.value);
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }
}
