namespace FinanceTracker.Application.DTOs.Dashboard;

public class BudgetProgressDto
{
    public Guid BudgetId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string CategoryIcon { get; set; } = string.Empty;
    public string CategoryColor { get; set; } = string.Empty;
    public decimal BudgetLimit { get; set; }
    public decimal CurrentSpent { get; set; }
    public decimal Remaining { get; set; }
    public decimal PercentageUsed { get; set; }
    public bool IsOverBudget { get; set; }
    public string Period { get; set; } = string.Empty; // e.g., "December 2024"
}
