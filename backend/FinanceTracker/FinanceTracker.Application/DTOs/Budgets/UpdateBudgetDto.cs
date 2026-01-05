namespace FinanceTracker.Application.DTOs.Budgets;

public class UpdateBudgetDto
{
    public decimal? Amount { get; set; }
    public DateTime? PeriodStart { get; set; }
    public DateTime? PeriodEnd { get; set; }
}
