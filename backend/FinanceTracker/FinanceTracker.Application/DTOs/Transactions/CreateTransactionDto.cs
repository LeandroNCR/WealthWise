namespace FinanceTracker.Application.DTOs.Transactions;

public class CreateTransactionDto
{
    public Guid AccountId { get; set; }
    public Guid? CategoryId { get; set; }
    public Guid? RecipientAccountId { get; set; } // For transfers
    public string Type { get; set; } = string.Empty; // income, expense, transfer
    public decimal Amount { get; set; }
    public DateTime TransactionDate { get; set; }
    public string? Description { get; set; }
    public string? Notes { get; set; }
}
