export interface Transaction {
    id: string;
    accountId: string;
    accountName: string;
    categoryId?: string;
    categoryName?: string;
    categoryIcon?: string;
    categoryColor?: string;
    recipientAccountId?: string; // For transfers
    amount: number;
    type: 'Income' | 'Expense' | 'Transfer';
    description?: string;
    notes?: string;
    transactionDate: Date; // string from API, usually converted to Date in service or pipe
    createdAt: Date;
}

export interface CreateTransactionDto {
    accountId: string;
    categoryId?: string;
    recipientAccountId?: string;
    type: 'Income' | 'Expense' | 'Transfer';
    amount: number;
    transactionDate: string; // ISO string 
    description?: string;
    notes?: string;
}

export interface UpdateTransactionDto {
    categoryId?: string;
    amount?: number;
    transactionDate?: string;
    description?: string;
    notes?: string;
}

export interface TransactionFilter {
    accountId?: string;
    categoryId?: string;
    type?: 'Income' | 'Expense' | 'Transfer';
    startDate?: string;
    endDate?: string;
    searchTerm?: string;
    pageNumber: number;
    pageSize: number;
}

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasPrevious: boolean;
    hasNext: boolean;
}
