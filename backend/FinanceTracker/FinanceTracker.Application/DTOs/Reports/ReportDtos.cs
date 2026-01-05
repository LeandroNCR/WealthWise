namespace FinanceTracker.Application.DTOs.Reports;

public class NetWorthPointDto
{
    public DateTime Date { get; set; }
    public decimal Assets { get; set; }
    public decimal Liabilities { get; set; }
    public decimal NetWorth { get; set; }
}

public class CashFlowPointDto
{
    public string Month { get; set; } = string.Empty; // "Jan", "Feb" etc
    public int Year { get; set; }
    public int MonthNumber { get; set; }
    public decimal Income { get; set; }
    public decimal Expenses { get; set; }
    public decimal NetFlow { get; set; }
    public decimal SavingsRate { get; set; }
}

public class CategoryExpenseReportDto
{
    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public double Percentage { get; set; }
}

public class FinancialSummaryDto
{
    public decimal TotalIncome { get; set; }
    public decimal TotalExpenses { get; set; }
    public decimal TotalSaved { get; set; }
    public decimal SavingsRate { get; set; }
    public decimal NetWorthChange { get; set; }
}
