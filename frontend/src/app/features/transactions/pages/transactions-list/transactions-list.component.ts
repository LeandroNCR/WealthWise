import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { TranslateModule } from '@ngx-translate/core';

import { TransactionService } from '../../../../core/services/transaction.service';
import { AccountService } from '../../../../core/services/account.service';
import { CategoryService } from '../../../../core/services/category.service';
import { DialogService } from '../../../../core/services/dialog.service';
import { Transaction, TransactionFilter, CreateTransactionDto, UpdateTransactionDto } from '../../../../models/transaction.models';
import { Account } from '../../../../models/account.models';
import { Category } from '../../../../models/category.models';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { TransactionFiltersComponent } from '../../components/transaction-filters/transaction-filters.component';
import { TransactionFormDialogComponent, TransactionDialogData } from '../../components/transaction-form-dialog/transaction-form-dialog.component';
import { finalize } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'app-transactions-list',
    standalone: true,
    imports: [
        CommonModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatCardModule,
        MatChipsModule,
        PageHeaderComponent,
        TransactionFiltersComponent,
        TranslateModule
    ],
    templateUrl: './transactions-list.component.html',
    styleUrls: ['./transactions-list.component.scss']
})
export class TransactionsListComponent implements OnInit {
    displayedColumns: string[] = ['date', 'category', 'description', 'account', 'amount', 'actions'];
    transactions: Transaction[] = [];
    totalCount = 0;
    isLoading = false;

    accounts: Account[] = [];
    categories: Category[] = [];

    filter: TransactionFilter = {
        pageNumber: 1,
        pageSize: 10
    };

    @ViewChild(MatPaginator) paginator!: MatPaginator;

    constructor(
        private transactionService: TransactionService,
        private accountService: AccountService,
        private categoryService: CategoryService,
        private dialog: MatDialog,
        private snackBar: MatSnackBar,
        private dialogService: DialogService
    ) { }

    ngOnInit(): void {
        this.loadDependencies();
    }

    loadDependencies(): void {
        // Load Accounts and Categories first for Filters/Dialog
        forkJoin({
            accounts: this.accountService.getAll(),
            categories: this.categoryService.getAllCategories()
        }).subscribe({
            next: (res) => {
                this.accounts = res.accounts;
                this.categories = res.categories;
                this.loadTransactions();
            },
            error: (err) => {
                console.error('Error loading dependencies', err);
                this.snackBar.open('Error loading accounts/categories', 'Close', { duration: 3000 });
            }
        });
    }

    loadTransactions(): void {
        this.isLoading = true;
        this.transactionService.getTransactions(this.filter)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: (result) => {
                    this.transactions = result.items;
                    this.totalCount = result.totalCount;
                },
                error: (err) => {
                    console.error('Error loading transactions', err);
                    this.snackBar.open('Error loading transactions', 'Close', { duration: 3000 });
                }
            });
    }

    onFilterChange(newFilter: TransactionFilter): void {
        this.filter = { ...this.filter, ...newFilter, pageNumber: 1 };
        if (this.paginator) this.paginator.firstPage();
        this.loadTransactions();
    }

    onPageChange(event: PageEvent): void {
        this.filter.pageNumber = event.pageIndex + 1;
        this.filter.pageSize = event.pageSize;
        this.loadTransactions();
    }

    openTransactionDialog(transaction?: Transaction): void {
        const dialogRef = this.dialog.open(TransactionFormDialogComponent, {
            width: '600px',
            data: {
                transaction,
                accounts: this.accounts,
                categories: this.categories
            } as TransactionDialogData
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                if (transaction) {
                    this.updateTransaction(transaction.id, result);
                } else {
                    this.createTransaction(result);
                }
            }
        });
    }

    createTransaction(dto: CreateTransactionDto): void {
        this.isLoading = true;
        this.transactionService.createTransaction(dto)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: () => {
                    this.snackBar.open('Transaction created', 'Close', { duration: 3000 });
                    this.loadTransactions();
                },
                error: (err) => {
                    console.error('Error creating transaction', err);
                    this.snackBar.open('Error creating transaction: ' + (err.error?.message || 'Unknown error'), 'Close', { duration: 3000 });
                }
            });
    }

    updateTransaction(id: string, dto: UpdateTransactionDto): void {
        this.isLoading = true;
        this.transactionService.updateTransaction(id, dto)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: () => {
                    this.snackBar.open('Transaction updated', 'Close', { duration: 3000 });
                    this.loadTransactions();
                },
                error: (err) => {
                    console.error('Error updating transaction', err);
                    this.snackBar.open('Error updating transaction: ' + (err.error?.message || 'Unknown error'), 'Close', { duration: 3000 });
                }
            });
    }

    deleteTransaction(transaction: Transaction): void {
        this.dialogService.confirm({
            title: 'Delete Transaction',
            message: 'Are you sure you want to delete this transaction? This action will revert the balance change.',
            confirmText: 'Delete',
            cancelText: 'Cancel',
            confirmColor: 'warn'
        }).subscribe(result => {
            if (result) {
                this.isLoading = true;
                this.transactionService.deleteTransaction(transaction.id)
                    .pipe(finalize(() => this.isLoading = false))
                    .subscribe({
                        next: () => {
                            this.snackBar.open('Transaction deleted', 'Close', { duration: 3000 });
                            this.loadTransactions();
                        },
                        error: (err) => {
                            console.error('Error deleting transaction', err);
                            this.snackBar.open('Error deleting transaction', 'Close', { duration: 3000 });
                        }
                    });
            }
        });
    }
}
