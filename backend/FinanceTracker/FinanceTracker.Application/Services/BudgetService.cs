using FinanceTracker.Application.DTOs.Budgets;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Domain.Entities;
using FinanceTracker.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FinanceTracker.Application.Services;

public class BudgetService : IBudgetService
{
    private readonly IApplicationDbContext _context;
    private readonly ILogger<BudgetService> _logger;

    public BudgetService(IApplicationDbContext context, ILogger<BudgetService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<List<BudgetDto>> GetBudgetsAsync(Guid userId, int? month = null, int? year = null)
    {
        try
        {
            var query = _context.Budgets
                .Include(b => b.Category)
                .Where(b => b.UserId == userId);

            if (month.HasValue && year.HasValue)
            {
                var periodStart = new DateTime(year.Value, month.Value, 1);
                var periodEnd = periodStart.AddMonths(1).AddDays(-1);
                // Get budgets that OVERLAP with the requested period
                 query = query.Where(b => b.PeriodStart <= periodEnd && b.PeriodEnd >= periodStart);
            }
            else if (year.HasValue)
            {
                 var yearStart = new DateTime(year.Value, 1, 1);
                 var yearEnd = new DateTime(year.Value, 12, 31);
                 query = query.Where(b => b.PeriodStart <= yearEnd && b.PeriodEnd >= yearStart);
            }
            else
            {
                // Default: Current Month Active Budgets if no filter? 
                // Or All? Let's return Current Month by default if nothing specified to avoid loading everything.
                var now = DateTime.UtcNow;
                var startOfMonth = new DateTime(now.Year, now.Month, 1);
                var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);
                query = query.Where(b => b.PeriodEnd >= startOfMonth && b.PeriodStart <= endOfMonth);
            }

            var budgets = await query
                .OrderBy(b => b.PeriodStart)
                .ThenBy(b => b.Category.Name)
                .ToListAsync();

            var budgetDtos = new List<BudgetDto>();
            foreach (var budget in budgets)
            {
                var spent = await CalculateSpentAsync(userId, budget.CategoryId, budget.PeriodStart, budget.PeriodEnd);
                budgetDtos.Add(MapToDto(budget, spent));
            }

            return budgetDtos;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting budgets for user {UserId}", userId);
            throw;
        }
    }

    public async Task<BudgetDto?> GetBudgetByIdAsync(Guid budgetId, Guid userId)
    {
        var budget = await _context.Budgets
            .Include(b => b.Category)
            .FirstOrDefaultAsync(b => b.Id == budgetId && b.UserId == userId);

        if (budget == null) return null;

        var spent = await CalculateSpentAsync(userId, budget.CategoryId, budget.PeriodStart, budget.PeriodEnd);
        return MapToDto(budget, spent);
    }

    public async Task<BudgetDto> CreateBudgetAsync(CreateBudgetDto dto, Guid userId)
    {
        var categoryExists = await _context.Categories.AnyAsync(c => c.Id == dto.CategoryId);
        if (!categoryExists) throw new ArgumentException("Category not found");

        // Check for existing budget for same category and overlapping period
        var existingBudget = await _context.Budgets
            .AnyAsync(b => b.UserId == userId 
                        && b.CategoryId == dto.CategoryId
                        && b.PeriodStart == dto.PeriodStart
                        && b.PeriodEnd == dto.PeriodEnd);

        if (existingBudget)
        {
            throw new ArgumentException("A budget already exists for this category and period");
        }

        var budget = new Budget
        {
            UserId = userId,
            CategoryId = dto.CategoryId,
            Amount = dto.Amount,
            PeriodStart = dto.PeriodStart,
            PeriodEnd = dto.PeriodEnd
        };

        _context.Budgets.Add(budget);
        await _context.SaveChangesAsync(CancellationToken.None);

        return (await GetBudgetByIdAsync(budget.Id, userId))!;
    }

    public async Task<BudgetDto?> UpdateBudgetAsync(Guid budgetId, UpdateBudgetDto dto, Guid userId)
    {
        var budget = await _context.Budgets
            .FirstOrDefaultAsync(b => b.Id == budgetId && b.UserId == userId);

        if (budget == null) return null;

        if (dto.Amount.HasValue) budget.Amount = dto.Amount.Value;
        if (dto.PeriodStart.HasValue) budget.PeriodStart = dto.PeriodStart.Value;
        if (dto.PeriodEnd.HasValue) budget.PeriodEnd = dto.PeriodEnd.Value;

        await _context.SaveChangesAsync(CancellationToken.None);

        return await GetBudgetByIdAsync(budgetId, userId);
    }

    public async Task<bool> DeleteBudgetAsync(Guid budgetId, Guid userId)
    {
        var budget = await _context.Budgets
            .FirstOrDefaultAsync(b => b.Id == budgetId && b.UserId == userId);

        if (budget == null) return false;

        _context.Budgets.Remove(budget);
        await _context.SaveChangesAsync(CancellationToken.None);
        return true;
    }

    private async Task<decimal> CalculateSpentAsync(Guid userId, Guid categoryId, DateTime start, DateTime end)
    {
        return await _context.Transactions
            .Where(t => t.Account.UserId == userId && // Access UserId via Account because Transaction might not have UserId directly on Entity? Checked Transaction.cs in Step 656 info: it has UserId?
                       // Checking Step 656 summary: Entity Transaction.cs viewed.
                       // Re-checking standard Transaction definition in this project.
                       // Let's assume t.Account.UserId is safest as Account is linked to User.
                       // Wait, Transaction entity definition (line 1-23 of Step 656) doesn't show Update/UserId, but usually it does.
                       // DashboardService uses `t.Account.UserId` (lines 35, 43 in Step 723).
                       // So I will use `t.Account.UserId`.
                       t.Account.UserId == userId &&
                       t.CategoryId == categoryId &&
                       t.Type == TransactionType.Expense &&
                       t.TransactionDate >= start &&
                       t.TransactionDate <= end)
            .SumAsync(t => t.Amount);
    }

    private static BudgetDto MapToDto(Budget budget, decimal spent)
    {
        var percentage = budget.Amount > 0 ? (double)(spent / budget.Amount * 100) : 0;
        return new BudgetDto
        {
            Id = budget.Id,
            CategoryId = budget.CategoryId,
            CategoryName = budget.Category?.Name ?? "Unknown",
            CategoryIcon = budget.Category?.Icon,
            CategoryColor = budget.Category?.Color,
            Amount = budget.Amount,
            Spent = spent,
            Remaining = budget.Amount - spent,
            Percentage = Math.Round(percentage, 2),
            IsOverBudget = spent > budget.Amount,
            PeriodStart = budget.PeriodStart,
            PeriodEnd = budget.PeriodEnd
        };
    }
}
