using FinanceTracker.Application.DTOs.Dashboard;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FinanceTracker.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IApplicationDbContext _context;
    private readonly ILogger<DashboardService> _logger;

    public DashboardService(IApplicationDbContext context, ILogger<DashboardService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync(Guid userId)
    {
        try
        {
            var now = DateTime.UtcNow;
            var startOfMonth = new DateTime(now.Year, now.Month, 1);
            var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);

            // Get total balance across all active accounts
            var totalBalance = await _context.Accounts
                .Where(a => a.UserId == userId && a.IsActive)
                .SumAsync(a => a.Balance);

            // Get monthly income (current month)
            var monthlyIncome = await _context.Transactions
                .Where(t => t.Account.UserId == userId &&
                           t.Type == TransactionType.Income &&
                           t.TransactionDate >= startOfMonth &&
                           t.TransactionDate <= endOfMonth)
                .SumAsync(t => t.Amount);

            // Get monthly expenses (current month)
            var monthlyExpenses = await _context.Transactions
                .Where(t => t.Account.UserId == userId &&
                           t.Type == TransactionType.Expense &&
                           t.TransactionDate >= startOfMonth &&
                           t.TransactionDate <= endOfMonth)
                .SumAsync(t => t.Amount);

            var monthlySavings = monthlyIncome - monthlyExpenses;
            var savingsRate = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;

            var activeAccountsCount = await _context.Accounts
                .CountAsync(a => a.UserId == userId && a.IsActive);

            var activeBudgetsCount = await _context.Budgets
                .CountAsync(b => b.UserId == userId && b.PeriodEnd >= now);

            var activeGoalsCount = await _context.Goals
                .CountAsync(g => g.UserId == userId && !g.IsCompleted);

            return new DashboardSummaryDto
            {
                TotalBalance = totalBalance,
                MonthlyIncome = monthlyIncome,
                MonthlyExpenses = monthlyExpenses,
                MonthlySavings = monthlySavings,
                SavingsRate = Math.Round(savingsRate, 2),
                ActiveAccountsCount = activeAccountsCount,
                ActiveBudgetsCount = activeBudgetsCount,
                ActiveGoalsCount = activeGoalsCount,
                PeriodStart = startOfMonth,
                PeriodEnd = endOfMonth
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting dashboard summary for user {UserId}", userId);
            throw;
        }
    }

    public async Task<List<BalancePointDto>> GetBalanceEvolutionAsync(Guid userId, int months = 6)
    {
        try
        {
            var endDate = DateTime.UtcNow.Date;
            var startDate = endDate.AddMonths(-months);

            // Get all transactions for the period
            var transactions = await _context.Transactions
                .Include(t => t.Account)
                .Where(t => t.Account.UserId == userId && t.TransactionDate >= startDate && t.TransactionDate <= endDate)
                .OrderBy(t => t.TransactionDate)
                .Select(t => new { Date = t.TransactionDate, t.Type, t.Amount })
                .ToListAsync();

            // Get current total balance
            var currentTotalBalance = await _context.Accounts
                .Where(a => a.UserId == userId && a.IsActive)
                .SumAsync(a => a.Balance);

            // Calculate net change during the period to derive starting balance
            var totalIncomeInPeriod = transactions.Where(t => t.Type == TransactionType.Income).Sum(t => t.Amount);
            var totalExpenseInPeriod = transactions.Where(t => t.Type == TransactionType.Expense).Sum(t => t.Amount);
            
            // Initial Balance = Current - (Income - Expense)
            // Initial = Current - Income + Expense
            var initialBalance = currentTotalBalance - totalIncomeInPeriod + totalExpenseInPeriod;

            // Group by day and calculate running balance
            var balancePoints = new List<BalancePointDto>();
            var currentBalance = initialBalance;

            // Group transactions by date
            var transactionsByDate = transactions
                .GroupBy(t => t.Date.Date)
                .OrderBy(g => g.Key)
                .ToList();

            foreach (var group in transactionsByDate)
            {
                foreach (var transaction in group)
                {
                    currentBalance += transaction.Type == TransactionType.Income
                        ? transaction.Amount
                        : -transaction.Amount;
                }

                balancePoints.Add(new BalancePointDto
                {
                    Date = group.Key,
                    TotalBalance = currentBalance,
                    FormattedDate = group.Key.ToString("MMM dd, yyyy")
                });
            }

            // Ensure the last point matches current balance (or add it if missing)
            if (!balancePoints.Any() || balancePoints.Last().Date < endDate.Date)
            {
                balancePoints.Add(new BalancePointDto
                {
                    Date = endDate,
                    TotalBalance = currentTotalBalance,
                    FormattedDate = endDate.ToString("MMM dd, yyyy")
                });
            }

            return balancePoints;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting balance evolution for user {UserId}", userId);
            throw;
        }
    }

    public async Task<List<MonthlyComparisonDto>> GetIncomeVsExpensesAsync(Guid userId, int months = 6)
    {
        try
        {
            var endDate = DateTime.UtcNow;
            var startDate = endDate.AddMonths(-months);

            var monthlyData = await _context.Transactions
                .Include(t => t.Account)
                .Where(t => t.Account.UserId == userId && 
                           t.TransactionDate >= startDate && 
                           t.TransactionDate <= endDate &&
                           t.Type != TransactionType.Transfer)
                .GroupBy(t => new { t.TransactionDate.Year, t.TransactionDate.Month })
                .Select(g => new
                {
                    g.Key.Year,
                    g.Key.Month,
                    Income = g.Where(t => t.Type == TransactionType.Income).Sum(t => t.Amount),
                    Expenses = g.Where(t => t.Type == TransactionType.Expense).Sum(t => t.Amount)
                })
                .OrderBy(x => x.Year)
                .ThenBy(x => x.Month)
                .ToListAsync();

            return monthlyData.Select(m => new MonthlyComparisonDto
            {
                Year = m.Year,
                MonthNumber = m.Month,
                Month = new DateTime(m.Year, m.Month, 1).ToString("MMM yyyy"),
                Income = m.Income,
                Expenses = m.Expenses,
                NetSavings = m.Income - m.Expenses
            }).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting income vs expenses for user {UserId}", userId);
            throw;
        }
    }

    public async Task<List<CategoryDistributionDto>> GetExpenseDistributionAsync(Guid userId, string period = "current-month")
    {
        try
        {
            var (startDate, endDate) = GetPeriodDates(period);

            var distribution = await _context.Transactions
                .Include(t => t.Account)
                .Include(t => t.Category)
                .Where(t => t.Account.UserId == userId &&
                           t.Type == TransactionType.Expense &&
                           t.TransactionDate >= startDate &&
                           t.TransactionDate <= endDate)
                .GroupBy(t => new
                {
                    t.Category.Id,
                    t.Category.Name,
                    t.Category.Icon,
                    t.Category.Color
                })
                .Select(g => new
                {
                    CategoryId = g.Key.Id,
                    CategoryName = g.Key.Name,
                    CategoryIcon = g.Key.Icon,
                    CategoryColor = g.Key.Color,
                    TotalAmount = g.Sum(t => t.Amount),
                    TransactionCount = g.Count()
                })
                .OrderByDescending(x => x.TotalAmount)
                .ToListAsync();

            var totalExpenses = distribution.Sum(d => d.TotalAmount);

            return distribution.Select(d => new CategoryDistributionDto
            {
                CategoryId = d.CategoryId,
                CategoryName = d.CategoryName,
                CategoryIcon = d.CategoryIcon,
                CategoryColor = d.CategoryColor,
                TotalAmount = d.TotalAmount,
                Percentage = totalExpenses > 0 ? Math.Round((d.TotalAmount / totalExpenses) * 100, 2) : 0,
                TransactionCount = d.TransactionCount
            }).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting expense distribution for user {UserId}", userId);
            throw;
        }
    }

    public async Task<List<BudgetProgressDto>> GetBudgetProgressAsync(Guid userId)
    {
        try
        {
            var currentDate = DateTime.UtcNow;
            var startOfMonth = new DateTime(currentDate.Year, currentDate.Month, 1);
            var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);

            var budgets = await _context.Budgets
                .Include(b => b.Category)
                .Where(b => b.UserId == userId && b.PeriodEnd >= startOfMonth)
                .ToListAsync();

            var budgetProgress = new List<BudgetProgressDto>();

            foreach (var budget in budgets)
            {
                // Calculate spent amount for this budget's category in current month
                var spent = await _context.Transactions
                    .Include(t => t.Account)
                    .Where(t => t.Account.UserId == userId &&
                               t.CategoryId == budget.CategoryId &&
                               t.Type == TransactionType.Expense &&
                               t.TransactionDate >= startOfMonth &&
                               t.TransactionDate <= endOfMonth)
                    .SumAsync(t => t.Amount);

                var remaining = budget.Amount - spent;
                var percentageUsed = budget.Amount > 0 ? (spent / budget.Amount) * 100 : 0;

                budgetProgress.Add(new BudgetProgressDto
                {
                    BudgetId = budget.Id,
                    CategoryName = budget.Category.Name,
                    CategoryIcon = budget.Category.Icon,
                    CategoryColor = budget.Category.Color,
                    BudgetLimit = budget.Amount,
                    CurrentSpent = spent,
                    Remaining = remaining,
                    PercentageUsed = Math.Round(percentageUsed, 2),
                    IsOverBudget = spent > budget.Amount,
                    Period = startOfMonth.ToString("MMMM yyyy")
                });
            }

            return budgetProgress.OrderByDescending(b => b.PercentageUsed).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting budget progress for user {UserId}", userId);
            throw;
        }
    }

    public async Task<List<DashboardTransactionDto>> GetRecentTransactionsAsync(Guid userId, int count = 5)
    {
        try
        {
            var transactions = await _context.Transactions
                .Include(t => t.Category)
                .Include(t => t.Account)
                .Where(t => t.Account.UserId == userId)
                .OrderByDescending(t => t.TransactionDate)
                .Take(count)
                .Select(t => new DashboardTransactionDto
                {
                    Id = t.Id,
                    Description = t.Description ?? (t.Category != null ? t.Category.Name : "Transaction"),
                    Amount = t.Amount,
                    Date = t.TransactionDate,
                    Type = t.Type.ToString(),
                    CategoryName = t.Category != null ? t.Category.Name : "Transfer",
                    CategoryIcon = t.Category != null ? t.Category.Icon : "swap_horiz",
                    CategoryColor = t.Category != null ? t.Category.Color : "#808080"
                })
                .ToListAsync();

            return transactions;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting recent transactions for user {UserId}", userId);
            throw;
        }
    }

    private (DateTime startDate, DateTime endDate) GetPeriodDates(string period)
    {
        var now = DateTime.UtcNow;
        
        return period.ToLower() switch
        {
            "current-month" => (new DateTime(now.Year, now.Month, 1), now),
            "last-month" => (new DateTime(now.Year, now.Month, 1).AddMonths(-1), 
                            new DateTime(now.Year, now.Month, 1).AddDays(-1)),
            "last-3-months" => (now.AddMonths(-3), now),
            "last-6-months" => (now.AddMonths(-6), now),
            "year-to-date" => (new DateTime(now.Year, 1, 1), now),
            _ => (new DateTime(now.Year, now.Month, 1), now)
        };
    }
}
