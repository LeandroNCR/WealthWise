import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslateModule } from '@ngx-translate/core';

import { CategoryService, CreateCategoryDto, UpdateCategoryDto } from '../../../../core/services/category.service';
import { Category } from '../../../../models/category.models';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { CategoryFormDialogComponent, CategoryDialogData } from '../../components/category-form-dialog/category-form-dialog.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-categories-list',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        PageHeaderComponent,
        TranslateModule
    ],
    templateUrl: './categories-list.component.html',
    styleUrls: ['./categories-list.component.scss']
})
export class CategoriesListComponent implements OnInit {
    incomeCategories: Category[] = [];
    expenseCategories: Category[] = [];
    isLoading = false;
    displayedColumns: string[] = ['icon', 'name', 'actions'];

    constructor(
        private categoryService: CategoryService,
        private dialog: MatDialog,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.loadCategories();
    }

    loadCategories(): void {
        this.isLoading = true;
        this.categoryService.getAllCategories()
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: (categories) => {
                    this.incomeCategories = categories.filter(c => c.type === 'Income');
                    this.expenseCategories = categories.filter(c => c.type === 'Expense');
                },
                error: (err) => {
                    console.error('Error loading categories', err);
                    this.snackBar.open('Error loading categories', 'Close', { duration: 3000 });
                }
            });
    }

    openCategoryDialog(category?: Category, type: string = 'Expense'): void {
        const dialogRef = this.dialog.open(CategoryFormDialogComponent, {
            width: '400px',
            data: {
                category,
                defaultType: type
            } as CategoryDialogData
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                if (category) {
                    this.updateCategory(category.id, result);
                } else {
                    this.createCategory(result);
                }
            }
        });
    }

    createCategory(dto: CreateCategoryDto): void {
        this.isLoading = true;
        this.categoryService.createCategory(dto)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: () => {
                    this.snackBar.open('Category created', 'Close', { duration: 3000 });
                    this.loadCategories();
                },
                error: (err) => {
                    this.snackBar.open('Error creating category', 'Close', { duration: 3000 });
                }
            });
    }

    updateCategory(id: string, dto: UpdateCategoryDto): void {
        this.isLoading = true;
        this.categoryService.updateCategory(id, dto)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: () => {
                    this.snackBar.open('Category updated', 'Close', { duration: 3000 });
                    this.loadCategories();
                },
                error: (err) => {
                    this.snackBar.open('Error updating category', 'Close', { duration: 3000 });
                }
            });
    }

    deleteCategory(category: Category): void {
        if (category.isSystem) {
            this.snackBar.open('Cannot delete system categories', 'Close', { duration: 3000 });
            return;
        }

        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
                title: 'Delete Category',
                message: 'Are you sure you want to delete this category?',
                confirmText: 'Delete'
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.isLoading = true;
                this.categoryService.deleteCategory(category.id)
                    .pipe(finalize(() => this.isLoading = false))
                    .subscribe({
                        next: () => {
                            this.snackBar.open('Category deleted', 'Close', { duration: 3000 });
                            this.loadCategories();
                        },
                        error: (err) => {
                            this.snackBar.open('Error deleting category (might be in use)', 'Close', { duration: 3000 });
                        }
                    });
            }
        });
    }
}
