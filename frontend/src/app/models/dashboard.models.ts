export interface DashboardTransaction {
    id: string;
    description: string;
    amount: number;
    date: Date;
    type: string;
    categoryName: string;
    categoryIcon?: string;
    categoryColor?: string;
}

export interface DashboardSummary {
    totalBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    monthlySavings: number;
    savingsRate: number;
    activeAccountsCount: number;
    activeBudgetsCount: number;
    activeGoalsCount: number;
    periodStart: Date;
    periodEnd: Date;
}

export interface BalancePoint {
    date: Date;
    totalBalance: number;
    formattedDate: string;
}

export interface MonthlyComparison {
    month: string;
    income: number;
    expenses: number;
    netSavings: number;
    year: number;
    monthNumber: number;
}

export interface CategoryDistribution {
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    totalAmount: number;
    percentage: number;
    transactionCount: number;
}

export interface BudgetProgress {
    budgetId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    budgetLimit: number;
    currentSpent: number;
    remaining: number;
    percentageUsed: number;
    isOverBudget: boolean;
    period: string;
}
