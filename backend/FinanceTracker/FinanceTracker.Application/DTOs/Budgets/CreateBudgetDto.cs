namespace FinanceTracker.Application.DTOs.Budgets;

public class CreateBudgetDto
{
    public Guid CategoryId { get; set; }
    public decimal Amount { get; set; }
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
}
