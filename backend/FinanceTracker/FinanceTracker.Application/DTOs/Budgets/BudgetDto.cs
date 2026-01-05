namespace FinanceTracker.Application.DTOs.Budgets;

public class BudgetDto
{
    public Guid Id { get; set; }
    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string? CategoryIcon { get; set; }
    public string? CategoryColor { get; set; }
    
    public decimal Amount { get; set; } // Limit
    public decimal Spent { get; set; }
    public decimal Remaining { get; set; }
    public double Percentage { get; set; }
    
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
    public bool IsOverBudget { get; set; }
}
