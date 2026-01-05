namespace FinanceTracker.Application.DTOs.Dashboard;

public class MonthlyComparisonDto
{
    public string Month { get; set; } = string.Empty; // e.g., "2024-01" or "Jan 2024"
    public decimal Income { get; set; }
    public decimal Expenses { get; set; }
    public decimal NetSavings { get; set; }
    public int Year { get; set; }
    public int MonthNumber { get; set; }
}
