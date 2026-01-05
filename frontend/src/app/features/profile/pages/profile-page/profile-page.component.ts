import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

import { UserService } from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-profile-page',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        PageHeaderComponent,
        TranslateModule
    ],
    templateUrl: './profile-page.component.html',
    styleUrls: ['./profile-page.component.scss']
})
export class ProfilePageComponent implements OnInit {
    profileForm: FormGroup;
    passwordForm: FormGroup;
    isLoadingProfile = false;
    isLoadingPassword = false;

    constructor(
        private fb: FormBuilder,
        private userService: UserService,
        public authService: AuthService,
        private snackBar: MatSnackBar
    ) {
        this.profileForm = this.fb.group({
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            phoneNumber: [''],
            email: [{ value: '', disabled: true }],
            username: [{ value: '', disabled: true }]
        });

        this.passwordForm = this.fb.group({
            currentPassword: ['', Validators.required],
            newPassword: ['', [Validators.required, Validators.minLength(6)]],
            confirmNewPassword: ['', Validators.required]
        }, { validators: this.passwordMatchValidator });
    }

    ngOnInit(): void {
        this.loadProfile();
    }

    loadProfile(): void {
        this.isLoadingProfile = true;
        this.userService.getProfile()
            .pipe(finalize(() => this.isLoadingProfile = false))
            .subscribe({
                next: (user) => {
                    this.profileForm.patchValue({
                        firstName: user.firstName,
                        lastName: user.lastName,
                        phoneNumber: user.phoneNumber,
                        email: user.email,
                        username: user.username
                    });
                },
                error: () => {
                    this.snackBar.open('Error loading profile', 'Close', { duration: 3000 });
                }
            });
    }

    onUpdateProfile(): void {
        if (this.profileForm.invalid) return;

        this.isLoadingProfile = true;
        this.userService.updateProfile(this.profileForm.value)
            .pipe(finalize(() => this.isLoadingProfile = false))
            .subscribe({
                next: (user) => {
                    this.snackBar.open('Profile updated successfully', 'Close', { duration: 3000 });
                    // Optionally update AuthService user state if synchronized
                },
                error: () => {
                    this.snackBar.open('Error updating profile', 'Close', { duration: 3000 });
                }
            });
    }

    onChangePassword(): void {
        if (this.passwordForm.invalid) return;

        this.isLoadingPassword = true;
        this.userService.changePassword(this.passwordForm.value)
            .pipe(finalize(() => this.isLoadingPassword = false))
            .subscribe({
                next: () => {
                    this.snackBar.open('Password changed successfully', 'Close', { duration: 3000 });
                    this.passwordForm.reset();
                },
                error: (err) => {
                    const msg = err.error?.message || 'Error changing password';
                    this.snackBar.open(msg, 'Close', { duration: 3000 });
                }
            });
    }

    passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
        const newPassword = control.get('newPassword');
        const confirmNewPassword = control.get('confirmNewPassword');

        if (!newPassword || !confirmNewPassword) return null;

        return newPassword.value === confirmNewPassword.value ? null : { 'mismatch': true };
    }
}
