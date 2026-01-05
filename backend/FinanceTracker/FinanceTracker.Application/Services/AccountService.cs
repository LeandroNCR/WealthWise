using FinanceTracker.Application.DTOs.Accounts;

namespace FinanceTracker.Application.Services;

using FinanceTracker.Application.Interfaces;
using FinanceTracker.Domain.Entities;
using FinanceTracker.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

public class AccountService : IAccountService
{
    private readonly IApplicationDbContext _context;
    private readonly ILogger<AccountService> _logger;

    public AccountService(IApplicationDbContext context, ILogger<AccountService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<List<AccountDto>> GetAllAccountsAsync(Guid userId)
    {
        try
        {
            return await _context.Accounts
                .Where(a => a.UserId == userId && a.IsActive)
                .Select(a => new AccountDto
                {
                    Id = a.Id,
                    UserId = a.UserId,
                    Name = a.Name,
                    Type = a.Type.ToString(),
                    Balance = a.Balance,
                    Currency = a.Currency,
                    Description = a.Description,
                    IsActive = a.IsActive,
                    CreatedAt = a.CreatedAt,
                    UpdatedAt = a.UpdatedAt
                })
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting accounts for user {UserId}", userId);
            throw;
        }
    }

    public async Task<AccountDto?> GetAccountByIdAsync(Guid id, Guid userId)
    {
        try
        {
            var account = await _context.Accounts
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

            if (account == null) return null;

            return new AccountDto
            {
                Id = account.Id,
                UserId = account.UserId,
                Name = account.Name,
                Type = account.Type.ToString(),
                Balance = account.Balance,
                Currency = account.Currency,
                Description = account.Description,
                IsActive = account.IsActive,
                CreatedAt = account.CreatedAt,
                UpdatedAt = account.UpdatedAt
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting account {AccountId}", id);
            throw;
        }
    }

    public async Task<AccountDto> CreateAccountAsync(CreateAccountDto accountDto, Guid userId)
    {
        try
        {
            if (!Enum.TryParse<AccountType>(accountDto.Type, true, out var accountType))
            {
                throw new ArgumentException($"Invalid account type: {accountDto.Type}");
            }

            var account = new Account
            {
                UserId = userId,
                Name = accountDto.Name,
                Type = accountType,
                Balance = accountDto.InitialBalance, // Initial balance
                Currency = accountDto.Currency,
                Description = accountDto.Description,
                IsActive = true
            };

            _context.Accounts.Add(account);
            await _context.SaveChangesAsync();

            return new AccountDto
            {
                Id = account.Id,
                UserId = account.UserId,
                Name = account.Name,
                Type = account.Type.ToString(),
                Balance = account.Balance,
                Currency = account.Currency,
                Description = account.Description,
                IsActive = account.IsActive,
                CreatedAt = account.CreatedAt,
                UpdatedAt = account.UpdatedAt
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating account for user {UserId}", userId);
            throw;
        }
    }

    public async Task<AccountDto?> UpdateAccountAsync(Guid id, UpdateAccountDto accountDto, Guid userId)
    {
        try
        {
            var account = await _context.Accounts
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

            if (account == null) return null;

            if (!string.IsNullOrWhiteSpace(accountDto.Name))
                account.Name = accountDto.Name;
                
            if (accountDto.Description != null)
                account.Description = accountDto.Description;
                
            if (accountDto.IsActive.HasValue)
                account.IsActive = accountDto.IsActive.Value;

            await _context.SaveChangesAsync();

            return new AccountDto
            {
                Id = account.Id,
                UserId = account.UserId,
                Name = account.Name,
                Type = account.Type.ToString(),
                Balance = account.Balance,
                Currency = account.Currency,
                Description = account.Description,
                IsActive = account.IsActive,
                CreatedAt = account.CreatedAt,
                UpdatedAt = account.UpdatedAt
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating account {AccountId}", id);
            throw;
        }
    }

    public async Task<bool> DeleteAccountAsync(Guid id, Guid userId)
    {
        try
        {
            var account = await _context.Accounts
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

            if (account == null) return false;

            account.IsActive = false; // Soft delete
            await _context.SaveChangesAsync();

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting account {AccountId}", id);
            throw;
        }
    }

    public async Task<List<BalanceHistoryDto>> GetBalanceHistoryAsync(Guid accountId, Guid userId, int days = 90)
    {
        try
        {
            // Verify account ownership
            var account = await _context.Accounts
                .FirstOrDefaultAsync(a => a.Id == accountId && a.UserId == userId);
            
            if (account == null) return new List<BalanceHistoryDto>();

            var endDate = DateTime.UtcNow;
            var startDate = endDate.AddDays(-days);

            // Fetch transactions
            var transactions = await _context.Transactions
                .Where(t => t.AccountId == accountId && t.TransactionDate >= startDate && t.TransactionDate <= endDate)
                .OrderByDescending(t => t.TransactionDate)
                .ToListAsync();

            var history = new List<BalanceHistoryDto>();
            var currentBalance = account.Balance;

            // Add today's balance point
            history.Add(new BalanceHistoryDto
            {
                Date = endDate.Date,
                Balance = currentBalance
            });

            // Calculate backwards
            // We iterate day by day backwards
            var currentDate = endDate.Date;
            var transIndex = 0;

            for (int i = 0; i < days; i++)
            {
                currentDate = currentDate.AddDays(-1);
                
                // Process transactions for the day we just moved FROM (which is currentDate + 1 day, i.e., the loop iteration start)
                // Actually, we are at `currentDate`. The balance at the END of `currentDate` is what we want.
                // Balance_End_Yesterday = Balance_End_Today - Income_Today + Expense_Today
                
                // Find transactions that happened on the day AFTER this new currentDate (i.e. the day we just stepped back from)
                var dayWeJustLeft = currentDate.AddDays(1);
                
                var dailyIncome = transactions
                    .Where(t => t.TransactionDate.Date == dayWeJustLeft)
                    .Where(t => t.Type == TransactionType.Income)
                    .Sum(t => t.Amount);

                var dailyExpense = transactions
                    .Where(t => t.TransactionDate.Date == dayWeJustLeft)
                    .Where(t => t.Type == TransactionType.Expense)
                    .Sum(t => t.Amount);

                currentBalance = currentBalance - dailyIncome + dailyExpense;

                history.Add(new BalanceHistoryDto
                {
                    Date = currentDate,
                    Balance = currentBalance
                });
            }

            return history.OrderBy(h => h.Date).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting balance history for account {AccountId}", accountId);
            throw;
        }
    }
}
