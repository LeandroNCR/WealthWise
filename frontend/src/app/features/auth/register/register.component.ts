import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule, Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, RouterModule, MatInputModule, MatFormFieldModule, ReactiveFormsModule, TranslateModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-zinc-900 transition-colors duration-300">
      <mat-card class="p-8 w-full max-w-md">
        <mat-card-header class="mb-4">
          <mat-card-title class="text-2xl">{{ 'AUTH.REGISTER.TITLE' | translate }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
            
            <div class="flex gap-4">
              <mat-form-field appearance="outline" class="w-1/2">
                <mat-label>{{ 'AUTH.REGISTER.FIRST_NAME' | translate }}</mat-label>
                <input matInput formControlName="firstName" [placeholder]="'AUTH.REGISTER.PLACEHOLDER_FIRST' | translate">
                <mat-error *ngIf="registerForm.get('firstName')?.hasError('required')">{{ 'COMMON.ERRORS.REQUIRED' | translate }}</mat-error>
              </mat-form-field>
              
              <mat-form-field appearance="outline" class="w-1/2">
                <mat-label>{{ 'AUTH.REGISTER.LAST_NAME' | translate }}</mat-label>
                <input matInput formControlName="lastName" [placeholder]="'AUTH.REGISTER.PLACEHOLDER_LAST' | translate">
                <mat-error *ngIf="registerForm.get('lastName')?.hasError('required')">{{ 'COMMON.ERRORS.REQUIRED' | translate }}</mat-error>
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'AUTH.REGISTER.USERNAME' | translate }}</mat-label>
              <input matInput formControlName="username" [placeholder]="'AUTH.REGISTER.PLACEHOLDER_USER' | translate">
              <mat-error *ngIf="registerForm.get('username')?.hasError('required')">{{ 'AUTH.REGISTER.ERROR_USER_REQUIRED' | translate }}</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'AUTH.REGISTER.EMAIL' | translate }}</mat-label>
              <input matInput formControlName="email" type="email" [placeholder]="'AUTH.REGISTER.PLACEHOLDER_EMAIL' | translate">
              <mat-error *ngIf="registerForm.get('email')?.hasError('required')">{{ 'AUTH.REGISTER.ERROR_EMAIL_REQUIRED' | translate }}</mat-error>
              <mat-error *ngIf="registerForm.get('email')?.hasError('email')">{{ 'COMMON.ERRORS.INVALID_EMAIL' | translate }}</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'AUTH.REGISTER.PASSWORD' | translate }}</mat-label>
              <input matInput formControlName="password" type="password" [placeholder]="'AUTH.REGISTER.PLACEHOLDER_PASS' | translate">
              <mat-error *ngIf="registerForm.get('password')?.hasError('required')">{{ 'AUTH.REGISTER.ERROR_PASS_REQUIRED' | translate }}</mat-error>
              <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">{{ 'COMMON.ERRORS.MIN_LENGTH' | translate:{min: 6} }}</mat-error>
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit" [disabled]="registerForm.invalid || isLoading">
              {{ isLoading ? ('AUTH.REGISTER.CREATING' | translate) : ('AUTH.REGISTER.CREATE_ACCOUNT' | translate) }}
            </button>
          </form>

          <div class="mt-4 flex flex-col gap-2">
            <a routerLink="/login" class="text-blue-500 hover:underline text-center">{{ 'AUTH.REGISTER.HAVE_ACCOUNT' | translate }}</a>
            <a routerLink="/" class="text-gray-500 hover:underline text-center">{{ 'COMMON.ACTIONS.BACK_TO_HOME' | translate }}</a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  registerForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  isLoading = false;

  onSubmit() {
    if (this.registerForm.valid) {
      this.isLoading = true;
      const val = this.registerForm.value;
      const registerData = {
        firstName: val.firstName!,
        lastName: val.lastName!,
        username: val.username!,
        email: val.email!,
        password: val.password!
      };

      this.authService.register(registerData).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: () => this.isLoading = false,
        complete: () => this.isLoading = false
      });
    }
  }
}
