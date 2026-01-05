import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TranslateModule } from '@ngx-translate/core';
import { Goal, CreateGoalDto } from '../../../../core/services/goal.service';

export interface GoalDialogData {
    goal?: Goal;
}

@Component({
    selector: 'app-goal-form-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatCheckboxModule,
        TranslateModule
    ],
    templateUrl: './goal-form-dialog.component.html',
    styleUrls: ['./goal-form-dialog.component.scss']
})
export class GoalFormDialogComponent implements OnInit {
    form: FormGroup;
    isEditMode = false;

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<GoalFormDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: GoalDialogData
    ) {
        this.form = this.fb.group({
            name: ['', Validators.required],
            description: [''],
            targetAmount: [0, [Validators.required, Validators.min(0.01)]],
            currentAmount: [0, [Validators.required, Validators.min(0)]],
            deadline: [null],
            isCompleted: [false]
        });
    }

    ngOnInit(): void {
        if (this.data.goal) {
            this.isEditMode = true;
            this.form.patchValue({
                name: this.data.goal.name,
                description: this.data.goal.description,
                targetAmount: this.data.goal.targetAmount,
                currentAmount: this.data.goal.currentAmount,
                deadline: this.data.goal.deadline ? new Date(this.data.goal.deadline) : null,
                isCompleted: this.data.goal.isCompleted
            });
        }
    }

    onSubmit(): void {
        if (this.form.valid) {
            const formValue = this.form.value;

            const result = {
                name: formValue.name,
                description: formValue.description,
                targetAmount: formValue.targetAmount,
                currentAmount: formValue.currentAmount,
                deadline: formValue.deadline ? formValue.deadline.toISOString() : null,
                isCompleted: formValue.isCompleted
            };

            this.dialogRef.close(result);
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }
}
