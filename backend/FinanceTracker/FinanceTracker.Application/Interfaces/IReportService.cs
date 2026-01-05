using FinanceTracker.Application.DTOs.Reports;

namespace FinanceTracker.Application.Interfaces;

public interface IReportService
{
    Task<List<NetWorthPointDto>> GetNetWorthHistoryAsync(Guid userId, int months = 12);
    Task<List<CashFlowPointDto>> GetCashFlowAsync(Guid userId, int months = 12);
    Task<List<CategoryExpenseReportDto>> GetCategoryExpensesAsync(Guid userId, DateTime start, DateTime end);
    Task<FinancialSummaryDto> GetFinancialSummaryAsync(Guid userId, DateTime start, DateTime end);
}
