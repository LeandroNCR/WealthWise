namespace FinanceTracker.Application.DTOs.Accounts;

public class CreateAccountDto
{
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // checking, savings, credit, cash, investment
    public decimal InitialBalance { get; set; } = 0;
    public string Currency { get; set; } = "USD";
    public string? Description { get; set; }
}
