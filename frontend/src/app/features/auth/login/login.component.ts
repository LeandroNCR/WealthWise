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
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, RouterModule, MatInputModule, MatFormFieldModule, ReactiveFormsModule, TranslateModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-zinc-900 transition-colors duration-300">
      <mat-card class="p-8 w-full max-w-md">
        <mat-card-header class="mb-4">
          <mat-card-title class="text-2xl">{{ 'AUTH.LOGIN.TITLE' | translate }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
            
            <mat-form-field appearance="outline">
              <mat-label>{{ 'AUTH.LOGIN.USERNAME_EMAIL' | translate }}</mat-label>
              <input matInput formControlName="usernameOrEmail" [placeholder]="'AUTH.LOGIN.PLACEHOLDER_USER' | translate">
              <mat-error *ngIf="loginForm.get('usernameOrEmail')?.hasError('required')">
                {{ 'AUTH.LOGIN.ERROR_USER_REQUIRED' | translate }}
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'AUTH.LOGIN.PASSWORD' | translate }}</mat-label>
              <input matInput type="password" formControlName="password" [placeholder]="'AUTH.LOGIN.PLACEHOLDER_PASS' | translate">
              <mat-error *ngIf="loginForm.get('password')?.hasError('required')">
                {{ 'AUTH.LOGIN.ERROR_PASS_REQUIRED' | translate }}
              </mat-error>
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit" [disabled]="loginForm.invalid || isLoading">
              {{ isLoading ? ('AUTH.LOGIN.SIGNING_IN' | translate) : ('AUTH.LOGIN.SIGNIN' | translate) }}
            </button>
          </form>

          <div class="mt-4 flex flex-col gap-2">
            <a routerLink="/register" class="text-blue-500 hover:underline text-center">{{ 'AUTH.LOGIN.NEED_ACCOUNT' | translate }}</a>
            <a routerLink="/" class="text-gray-500 hover:underline text-center">{{ 'COMMON.ACTIONS.BACK_TO_HOME' | translate }}</a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  loginForm = this.fb.group({
    usernameOrEmail: ['', Validators.required],
    password: ['', Validators.required]
  });

  isLoading = false;

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const { usernameOrEmail, password } = this.loginForm.value;

      this.authService.login({ usernameOrEmail: usernameOrEmail!, password: password! }).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.isLoading = false;
          // Error handling is managed by ErrorInterceptor, but we can do specific UI logic here if needed
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    }
  }
}
