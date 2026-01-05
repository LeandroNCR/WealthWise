using FinanceTracker.Application.DTOs.Dashboard;

namespace FinanceTracker.Application.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync(Guid userId);
    Task<List<BalancePointDto>> GetBalanceEvolutionAsync(Guid userId, int months = 6);
    Task<List<MonthlyComparisonDto>> GetIncomeVsExpensesAsync(Guid userId, int months = 6);
    Task<List<CategoryDistributionDto>> GetExpenseDistributionAsync(Guid userId, string period = "current-month");
    Task<List<BudgetProgressDto>> GetBudgetProgressAsync(Guid userId);
    Task<List<DashboardTransactionDto>> GetRecentTransactionsAsync(Guid userId, int count = 5);
}
