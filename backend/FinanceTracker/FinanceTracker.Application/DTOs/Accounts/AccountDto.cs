namespace FinanceTracker.Application.DTOs.Accounts;

public class AccountDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // checking, savings, credit, cash, investment
    public decimal Balance { get; set; }
    public string Currency { get; set; } = "USD";
    public string? Description { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
