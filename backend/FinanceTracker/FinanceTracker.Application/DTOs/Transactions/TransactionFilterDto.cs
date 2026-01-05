using FinanceTracker.Application.DTOs.Common;

namespace FinanceTracker.Application.DTOs.Transactions;

public class TransactionFilterDto : PagedRequestDto
{
    public Guid? AccountId { get; set; }
    public Guid? CategoryId { get; set; }
    public string? Type { get; set; } // income, expense, transfer
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public decimal? MinAmount { get; set; }
    public decimal? MaxAmount { get; set; }
    public string? SearchTerm { get; set; }
}
