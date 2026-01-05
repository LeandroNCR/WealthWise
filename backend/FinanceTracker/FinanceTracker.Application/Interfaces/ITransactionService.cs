using FinanceTracker.Application.DTOs.Transactions;
using FinanceTracker.Application.DTOs.Common;

namespace FinanceTracker.Application.Interfaces;

public interface ITransactionService
{
    Task<PagedResult<TransactionDto>> GetTransactionsAsync(Guid userId, TransactionFilterDto filter);
    Task<TransactionDto?> GetTransactionByIdAsync(Guid transactionId, Guid userId);
    Task<TransactionDto> CreateTransactionAsync(CreateTransactionDto dto, Guid userId);
    Task<TransactionDto?> UpdateTransactionAsync(Guid transactionId, UpdateTransactionDto dto, Guid userId);
    Task<bool> DeleteTransactionAsync(Guid transactionId, Guid userId);
}
