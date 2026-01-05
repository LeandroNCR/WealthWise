namespace FinanceTracker.Application.DTOs.Dashboard;

public class BalancePointDto
{
    public DateTime Date { get; set; }
    public decimal TotalBalance { get; set; }
    public string FormattedDate { get; set; } = string.Empty;
}
