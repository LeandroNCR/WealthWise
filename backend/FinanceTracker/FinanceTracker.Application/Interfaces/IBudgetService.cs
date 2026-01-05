using FinanceTracker.Application.DTOs.Budgets;

namespace FinanceTracker.Application.Interfaces;

public interface IBudgetService
{
    Task<List<BudgetDto>> GetBudgetsAsync(Guid userId, int? month = null, int? year = null);
    Task<BudgetDto?> GetBudgetByIdAsync(Guid budgetId, Guid userId);
    Task<BudgetDto> CreateBudgetAsync(CreateBudgetDto dto, Guid userId);
    Task<BudgetDto?> UpdateBudgetAsync(Guid budgetId, UpdateBudgetDto dto, Guid userId);
    Task<bool> DeleteBudgetAsync(Guid budgetId, Guid userId);
}
