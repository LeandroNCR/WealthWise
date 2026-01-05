namespace FinanceTracker.Application.DTOs.Dashboard;

public class DashboardSummaryDto
{
    public decimal TotalBalance { get; set; }
    public decimal MonthlyIncome { get; set; }
    public decimal MonthlyExpenses { get; set; }
    public decimal MonthlySavings { get; set; }
    public decimal SavingsRate { get; set; } // Percentage
    public int ActiveAccountsCount { get; set; }
    public int ActiveBudgetsCount { get; set; }
    public int ActiveGoalsCount { get; set; }
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
}
