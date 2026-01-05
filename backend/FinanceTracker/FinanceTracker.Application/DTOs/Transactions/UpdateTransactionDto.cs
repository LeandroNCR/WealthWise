namespace FinanceTracker.Application.DTOs.Transactions;

public class UpdateTransactionDto
{
    public Guid? CategoryId { get; set; }
    public decimal? Amount { get; set; }
    public DateTime? TransactionDate { get; set; }
    public string? Description { get; set; }
    public string? Notes { get; set; }
}
