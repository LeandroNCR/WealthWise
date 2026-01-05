using FinanceTracker.Application.DTOs.Common;
using FinanceTracker.Application.DTOs.Transactions;
using FinanceTracker.Domain.Entities;
using FinanceTracker.Domain.Enums;
using FinanceTracker.Application.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FinanceTracker.Application.Services;

public class TransactionService : ITransactionService
{
    private readonly IApplicationDbContext _context;
    private readonly ILogger<TransactionService> _logger;

    public TransactionService(IApplicationDbContext context, ILogger<TransactionService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<PagedResult<TransactionDto>> GetTransactionsAsync(Guid userId, TransactionFilterDto filter)
    {
        try
        {
            var query = _context.Transactions
                .Include(t => t.Category)
                .Include(t => t.Account)
                .Where(t => t.Account.UserId == userId)
                .AsQueryable();

            // Filters
            if (filter.AccountId.HasValue)
                query = query.Where(t => t.AccountId == filter.AccountId);

            if (filter.CategoryId.HasValue)
                query = query.Where(t => t.CategoryId == filter.CategoryId);

            if (!string.IsNullOrEmpty(filter.Type) && Enum.TryParse<TransactionType>(filter.Type, true, out var type))
                query = query.Where(t => t.Type == type);

            if (filter.StartDate.HasValue)
                query = query.Where(t => t.TransactionDate >= filter.StartDate);

            if (filter.EndDate.HasValue)
                query = query.Where(t => t.TransactionDate <= filter.EndDate);

            if (!string.IsNullOrEmpty(filter.SearchTerm))
                query = query.Where(t => (t.Description != null && t.Description.Contains(filter.SearchTerm)) || 
                                         (t.Category != null && t.Category.Name.Contains(filter.SearchTerm)));

            // Total count
            var totalCount = await query.CountAsync();

            // Pagination
            var items = await query
                .OrderByDescending(t => t.TransactionDate)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .Select(t => new TransactionDto
                {
                    Id = t.Id,
                    AccountId = t.AccountId,
                    AccountName = t.Account.Name,
                    CategoryId = t.CategoryId,
                    CategoryName = t.Category != null ? t.Category.Name : null,
                    CategoryIcon = t.Category != null ? t.Category.Icon : null,
                    CategoryColor = t.Category != null ? t.Category.Color : null,
                    Amount = t.Amount,
                    Type = t.Type.ToString(),
                    Description = t.Description,
                    TransactionDate = t.TransactionDate,
                    Notes = t.Notes
                })
                .ToListAsync();

            return new PagedResult<TransactionDto>
            {
                Items = items,
                TotalCount = totalCount,
                Page = filter.PageNumber,
                PageSize = filter.PageSize
                // TotalPages, HasNext, HasPrevious are calculated properties in PagedResult
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting transactions for user {UserId}", userId);
            throw;
        }
    }

    public async Task<TransactionDto?> GetTransactionByIdAsync(Guid id, Guid userId)
    {
        var t = await _context.Transactions
                .Include(t => t.Category)
                .Include(t => t.Account)
                .FirstOrDefaultAsync(t => t.Id == id && t.Account.UserId == userId);

        if (t == null) return null;

        return new TransactionDto
        {
            Id = t.Id,
            AccountId = t.AccountId,
            AccountName = t.Account.Name,
            CategoryId = t.CategoryId,
            CategoryName = t.Category?.Name,
            CategoryIcon = t.Category?.Icon,
            CategoryColor = t.Category?.Color,
            Amount = t.Amount,
            Type = t.Type.ToString(),
            Description = t.Description,
            TransactionDate = t.TransactionDate,
            Notes = t.Notes
        };
    }

    public async Task<TransactionDto> CreateTransactionAsync(CreateTransactionDto dto, Guid userId)
    {
        // Validate Account
        var account = await _context.Accounts.FirstOrDefaultAsync(a => a.Id == dto.AccountId && a.UserId == userId);
        if (account == null) throw new ArgumentException("Account not found");

        if (!Enum.TryParse<TransactionType>(dto.Type, true, out var type))
            throw new ArgumentException("Invalid transaction type");

        // Validate Recipient Account for Transfers
        Account? recipientAccount = null;
        if (type == TransactionType.Transfer)
        {
            if (!dto.RecipientAccountId.HasValue)
                throw new ArgumentException("Recipient account is required for transfers");
                
            if (dto.RecipientAccountId == dto.AccountId)
                 throw new ArgumentException("Cannot transfer to the same account");

            recipientAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Id == dto.RecipientAccountId && a.UserId == userId);
            if (recipientAccount == null) throw new ArgumentException("Recipient account not found");
        }

        // Create Entity
        var newTransaction = new Transaction
        {
            UserId = userId,
            AccountId = dto.AccountId,
            CategoryId = dto.CategoryId,
            RecipientAccountId = dto.RecipientAccountId,
            Amount = dto.Amount,
            Type = type,
            Description = dto.Description,
            TransactionDate = dto.TransactionDate,
            Notes = dto.Notes
        };

        _context.Transactions.Add(newTransaction);
        
        // Update Balance
        UpdateAccountBalance(account, dto.Amount, type, isReversal: false);
        
        if (type == TransactionType.Transfer && recipientAccount != null)
        {
             // For Transfer, we add amount to recipient (treat as Income for them)
             UpdateAccountBalance(recipientAccount, dto.Amount, TransactionType.Income, isReversal: false);
        }

        try
        {
            await _context.SaveChangesAsync();
            
            // Reload to get category info
            if (dto.CategoryId.HasValue) 
            {
                await _context.Entry(newTransaction).Reference(t => t.Category).LoadAsync();
            }

            return new TransactionDto
            {
                Id = newTransaction.Id,
                AccountId = newTransaction.AccountId,
                AccountName = account.Name,
                CategoryId = newTransaction.CategoryId,
                CategoryName = newTransaction.Category?.Name,
                CategoryIcon = newTransaction.Category?.Icon,
                CategoryColor = newTransaction.Category?.Color,
                Amount = newTransaction.Amount,
                Type = newTransaction.Type.ToString(),
                Description = newTransaction.Description,
                TransactionDate = newTransaction.TransactionDate,
                Notes = newTransaction.Notes
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating transaction");
            throw;
        }
    }

    public async Task<TransactionDto?> UpdateTransactionAsync(Guid id, UpdateTransactionDto dto, Guid userId)
    {
        var strategy = _context.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var existingTransaction = await _context.Transactions
                    .Include(t => t.Account)
                    .Include(t => t.Category)
                    .FirstOrDefaultAsync(t => t.Id == id && t.Account.UserId == userId);

                if (existingTransaction == null) return null;

                var account = existingTransaction.Account;

                // If Amount changed, revert old and apply new
                if (dto.Amount.HasValue && dto.Amount.Value != existingTransaction.Amount)
                {
                    // Revert old
                    UpdateAccountBalance(account, existingTransaction.Amount, existingTransaction.Type, isReversal: true);
                    
                    // Apply new
                    UpdateAccountBalance(account, dto.Amount.Value, existingTransaction.Type, isReversal: false);
                    
                    existingTransaction.Amount = dto.Amount.Value;
                }

                // Update Request fields
                if (dto.TransactionDate.HasValue) existingTransaction.TransactionDate = dto.TransactionDate.Value;
                if (dto.CategoryId.HasValue) existingTransaction.CategoryId = dto.CategoryId.Value;
                if (dto.Description != null) existingTransaction.Description = dto.Description;
                if (dto.Notes != null) existingTransaction.Notes = dto.Notes;

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return new TransactionDto
                {
                    Id = existingTransaction.Id,
                    AccountId = existingTransaction.AccountId,
                    AccountName = account.Name,
                    CategoryId = existingTransaction.CategoryId,
                    CategoryName = existingTransaction.Category?.Name,
                    CategoryIcon = existingTransaction.Category?.Icon,
                    CategoryColor = existingTransaction.Category?.Color,
                    Amount = existingTransaction.Amount,
                    Type = existingTransaction.Type.ToString(),
                    Description = existingTransaction.Description,
                    TransactionDate = existingTransaction.TransactionDate,
                    Notes = existingTransaction.Notes
                };
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                throw;
            }
        });
    }

    public async Task<bool> DeleteTransactionAsync(Guid id, Guid userId)
    {
        var strategy = _context.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                 var existingTransaction = await _context.Transactions
                    .Include(t => t.Account)
                    .FirstOrDefaultAsync(t => t.Id == id && t.Account.UserId == userId);

                 if (existingTransaction == null) return false;

                 // Revert Balance
                 UpdateAccountBalance(existingTransaction.Account, existingTransaction.Amount, existingTransaction.Type, isReversal: true);

                 _context.Transactions.Remove(existingTransaction);
                 await _context.SaveChangesAsync();
                 await transaction.CommitAsync();

                 return true;
            }
            catch (Exception ex)
            {
                 await transaction.RollbackAsync();
                 _logger.LogError(ex, "Error deleting transaction");
                 throw;
            }
        });
    }

    private void UpdateAccountBalance(Account account, decimal amount, TransactionType type, bool isReversal)
    {
        // If reversal, we flip the operation
        if (isReversal)
        {
            if (type == TransactionType.Income)
                account.Balance -= amount; // Revert Income: Subtract
            else
                account.Balance += amount; // Revert Expense: Add
        }
        else
        {
            if (type == TransactionType.Income)
                account.Balance += amount;
            else
                account.Balance -= amount;
        }
    }
}
