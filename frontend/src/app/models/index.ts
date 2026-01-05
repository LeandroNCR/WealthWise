// Enums
export enum AccountType {
    Checking = 'checking',
    Savings = 'savings',
    Credit = 'credit',
    Cash = 'cash',
    Investment = 'investment'
}

export enum CategoryType {
    Income = 'income',
    Expense = 'expense'
}

export enum TransactionType {
    Income = 'income',
    Expense = 'expense',
    Transfer = 'transfer'
}

// Base Entity
export interface BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
}

// User
export interface User extends BaseEntity {
    email: string;
    username: string;
    firstName?: string;
    lastName?: string;
}

// Account
export interface Account extends BaseEntity {
    userId: string;
    name: string;
    type: AccountType;
    balance: number;
    currency: string;
    description?: string;
    isActive: boolean;
}

// Category
export interface Category extends BaseEntity {
    name: string;
    type: CategoryType;
    icon?: string;
    color?: string;
    isSystem: boolean;
}

// Transaction
export interface Transaction extends BaseEntity {
    userId: string;
    accountId: string;
    categoryId?: string;
    recipientAccountId?: string;
    amount: number;
    type: TransactionType;
    description?: string;
    transactionDate: Date;
    notes?: string;
}

// Budget
export interface Budget extends BaseEntity {
    userId: string;
    categoryId: string;
    amount: number;
    periodStart: Date;
    periodEnd: Date;
}

// Goal
export interface Goal extends BaseEntity {
    userId: string;
    name: string;
    description?: string;
    targetAmount: number;
    currentAmount: number;
    deadline?: Date;
    isCompleted: boolean;
    completedAt?: Date;
}

// DTOs for API requests/responses
export interface CreateAccountDto {
    name: string;
    type: AccountType;
    balance: number;
    currency: string;
    description?: string;
}

export interface CreateTransactionDto {
    accountId: string;
    categoryId?: string;
    recipientAccountId?: string;
    amount: number;
    type: TransactionType;
    description?: string;
    transactionDate: Date;
    notes?: string;
}

export interface CreateBudgetDto {
    categoryId: string;
    amount: number;
    periodStart: Date;
    periodEnd: Date;
}

export interface CreateGoalDto {
    name: string;
    description?: string;
    targetAmount: number;
    deadline?: Date;
}
export * from './dashboard.models';
