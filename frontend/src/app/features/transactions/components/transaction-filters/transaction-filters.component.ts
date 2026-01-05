import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { TranslateModule } from '@ngx-translate/core';
import { Category } from '../../../../models/category.models';
import { Account } from '../../../../models/account.models';
import { TransactionFilter } from '../../../../models/transaction.models';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
    selector: 'app-transaction-filters',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatButtonModule,
        MatIconModule,
        MatExpansionModule,
        TranslateModule
    ],
    templateUrl: './transaction-filters.component.html',
    styleUrls: ['./transaction-filters.component.scss']
})
export class TransactionFiltersComponent implements OnInit {
    @Input() categories: Category[] = [];
    @Input() accounts: Account[] = [];

    @Output() filterChange = new EventEmitter<TransactionFilter>();

    filterForm: FormGroup;

    constructor(private fb: FormBuilder) {
        this.filterForm = this.fb.group({
            searchTerm: [''],
            type: [''],
            categoryId: [''],
            accountId: [''],
            startDate: [null],
            endDate: [null]
        });
    }

    ngOnInit(): void {
        // Debounce search term to avoid too many requests
        this.filterForm.valueChanges
            .pipe(
                debounceTime(300),
                distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr))
            )
            .subscribe(val => {
                this.emitFilter();
            });
    }

    emitFilter(): void {
        const formVal = this.filterForm.value;

        // Format dates to ISO string if present
        const filter: any = {
            pageNumber: 1, // Reset to page 1 on filter change
            pageSize: 10,  // Default, parent can override
            searchTerm: formVal.searchTerm,
            type: formVal.type || undefined,
            categoryId: formVal.categoryId || undefined,
            accountId: formVal.accountId || undefined,
        };

        if (formVal.startDate) {
            filter.startDate = new Date(formVal.startDate).toISOString();
        }

        if (formVal.endDate) {
            filter.endDate = new Date(formVal.endDate).toISOString();
        }

        this.filterChange.emit(filter);
    }

    clearFilters(): void {
        this.filterForm.reset();
    }
}
