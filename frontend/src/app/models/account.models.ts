export interface Account {
    id: string;
    userId: string;
    name: string;
    type: string;
    balance: number;
    currency: string;
    description?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateAccountDto {
    name: string;
    type: string;
    initialBalance: number;
    currency: string;
    description?: string;
}

export interface UpdateAccountDto {
    name: string;
    type: string;
    description?: string;
}

export interface BalanceHistory {
    date: Date;
    balance: number;
}
