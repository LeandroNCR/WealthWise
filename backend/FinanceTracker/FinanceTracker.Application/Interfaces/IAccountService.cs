using FinanceTracker.Application.DTOs.Accounts;

namespace FinanceTracker.Application.Interfaces;

public interface IAccountService
{
    Task<List<AccountDto>> GetAllAccountsAsync(Guid userId);
    Task<AccountDto?> GetAccountByIdAsync(Guid accountId, Guid userId);
    Task<AccountDto> CreateAccountAsync(CreateAccountDto dto, Guid userId);
    Task<AccountDto?> UpdateAccountAsync(Guid accountId, UpdateAccountDto dto, Guid userId);
    Task<bool> DeleteAccountAsync(Guid accountId, Guid userId);
    Task<List<BalanceHistoryDto>> GetBalanceHistoryAsync(Guid accountId, Guid userId, int days = 90);
}
