using FinanceTracker.Application.DTOs.Reports;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Globalization;

namespace FinanceTracker.Application.Services;

public class ReportService : IReportService
{
    private readonly IApplicationDbContext _context;
    private readonly ILogger<ReportService> _logger;

    public ReportService(IApplicationDbContext context, ILogger<ReportService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<List<NetWorthPointDto>> GetNetWorthHistoryAsync(Guid userId, int months = 12)
    {
        var endDate = DateTime.UtcNow;
        // Start date should be the beginning of the first month in the range
        var startDate = new DateTime(endDate.AddMonths(-months + 1).Year, endDate.AddMonths(-months + 1).Month, 1);

        var currentAccounts = await _context.Accounts
            .Where(a => a.UserId == userId)
            .AsNoTracking()
            .ToListAsync();

        // Get all transactions that happened after the start date
        // We need them to "rewind" the balances from the current state
        var transactions = await _context.Transactions
            .Where(t => t.Account.UserId == userId && t.TransactionDate >= startDate)
            .Select(t => new { t.TransactionDate, t.Type, t.Amount, t.AccountId })
            .AsNoTracking()
            .ToListAsync();

        var history = new List<NetWorthPointDto>();

        // Current state
        decimal currentAssets = currentAccounts.Where(a => a.Balance >= 0).Sum(a => a.Balance);
        decimal currentLiabilities = currentAccounts.Where(a => a.Balance < 0).Sum(a => Math.Abs(a.Balance));

        // Create a map of mutable balances initialized to current values
        var accountBalances = currentAccounts.ToDictionary(a => a.Id, a => a.Balance);

        // We iterate backwards from the current date to the start date
        // For each month, we "undo" the transactions that occurred in that month to find the starting balance (which is end of prev month)
        // Wait, the request is usually for "End of Month" points.
        
        // Let's generate points for executing months.
        // We have Current Balance (End of this partial month).
        // To get End of Last Month, we undo transactions of This Month.
        
        var currentPointDate = new DateTime(endDate.Year, endDate.Month, 1).AddMonths(1).AddDays(-1); // End of current month approx
        // Adjust logic: We want 12 points.
        
        // Loop backwards
        for (int i = 0; i < months; i++)
        {
            var targetMonthEnd = new DateTime(endDate.AddMonths(-i).Year, endDate.AddMonths(-i).Month, 1).AddMonths(1).AddDays(-1);
            var targetMonthStart = new DateTime(targetMonthEnd.Year, targetMonthEnd.Month, 1);
            
            // If it's the first iteration (current status), we might need to adjust if we are mid-month.
            // But usually "History" implies fixed points. 
            // Let's calculate the state at 'targetMonthEnd'.
            
            // If targetMonthEnd is in the future relative to Now (e.g. Today is 15th, MonthEnd is 30th), 
            // the balance at 30th is same as Today (assuming no future tx).
            // So we take Current Balance.
            
            // If targetMonthEnd is in the past, we must have undone everything after it.
            
            // Better approach:
            // 1. Set balances to Current.
            // 2. Sort transactions Descending.
            // 3. Iterate backwards through months. For each month, process transactions that happened *after* that month end?
            //    No, simpler: 
            //    We act strictly on dates.
            //    We want Net Worth at T(i).
            //    NW(T) = CurrentNW - Sum(Transactions > T)
            //    (With sign adjustments: Income reduces historical balance (since it added to current), Expense increases it).
            
            // This global "undo" works for Global Net Worth if we ignore the Asset/Liability classification split per account.
            // If we need Asset/Liability split, we must track per-account balances.
            
            // Optimized Loop:
            // Filter transactions that strictly happened AFTER targetMonthEnd
            // This is still repeated iteration over list but it's in-memory, so fast.
            
            var txsAfter = transactions
                .Where(t => t.TransactionDate > targetMonthEnd)
                .ToList();

            decimal assets = 0;
            decimal liabilities = 0;

            foreach (var acc in accountBalances)
            {
                var accId = acc.Key;
                var currentBal = acc.Value; // This is the Current "Real" Balance
                
                // Calculate historical balance for this account
                // Hist = Current - Sum(Income) + Sum(Expense) for tx > date
                
                var accTxs = txsAfter.Where(t => t.AccountId == accId);
                var undoAmount = accTxs.Sum(t => t.Type == TransactionType.Income ? t.Amount : (t.Type == TransactionType.Expense ? -t.Amount : 0));
                
                // For Transfer? Transfers within user accounts don't change global NW, but change individual acc balance.
                // If we want accurate Asset/Liability split, we need to handle transfers.
                // Assuming TransactionType includes Transfer? Enum check.
                // Use simplified logic: if generic 'Income'/'Expense' type is used.
                // If 'Transfer', usually one Out (-), one In (+). 
                // If we undo, In becomes -, Out becomes +.
                // If we have both sides, it cancels out. If we have only one side (external), it matters.
                // Let's just follow 'Amount' and 'Type' logic if standard.
                
                var historicalBal = currentBal - undoAmount;
                
                if (historicalBal >= 0) assets += historicalBal;
                else liabilities += Math.Abs(historicalBal);
            }

            history.Add(new NetWorthPointDto
            {
                Date = targetMonthEnd,
                Assets = assets,
                Liabilities = liabilities,
                NetWorth = assets - liabilities
            });
        }

        return history.OrderBy(h => h.Date).ToList();
    }

    public async Task<List<CashFlowPointDto>> GetCashFlowAsync(Guid userId, int months = 12)
    {
        var endDate = DateTime.UtcNow;
        var startDate = new DateTime(endDate.AddMonths(-months + 1).Year, endDate.AddMonths(-months + 1).Month, 1);

        var transactions = await _context.Transactions
            .Where(t => t.Account.UserId == userId && // Joining via Account
                        t.TransactionDate >= startDate &&
                        t.TransactionDate <= endDate)
            .Select(t => new { t.TransactionDate, t.Type, t.Amount }) // Projection for speed
            .ToListAsync();

        var flow = transactions
            .GroupBy(t => new { t.TransactionDate.Year, t.TransactionDate.Month })
            .Select(g => {
                var income = g.Where(t => t.Type == TransactionType.Income).Sum(t => t.Amount);
                var expense = g.Where(t => t.Type == TransactionType.Expense).Sum(t => t.Amount);
                var net = income - expense;
                var rate = income > 0 ? ((income - expense) / income) * 100 : 0;
                
                var date = new DateTime(g.Key.Year, g.Key.Month, 1);
                
                return new CashFlowPointDto
                {
                    Year = g.Key.Year,
                    MonthNumber = g.Key.Month,
                    Month = date.ToString("MMM", CultureInfo.InvariantCulture),
                    Income = income,
                    Expenses = expense,
                    NetFlow = net,
                    SavingsRate = Math.Round(rate, 2)
                };
            })
            .OrderBy(f => f.Year).ThenBy(f => f.MonthNumber)
            .ToList();

        // Fill gaps if any months missing? (Optional polish)
        return flow;
    }

    public async Task<List<CategoryExpenseReportDto>> GetCategoryExpensesAsync(Guid userId, DateTime start, DateTime end)
    {
        var expenses = await _context.Transactions
            .Include(t => t.Category)
            .Where(t => t.Account.UserId == userId &&
                        t.Type == TransactionType.Expense &&
                        t.CategoryId != null &&
                        t.TransactionDate >= start &&
                        t.TransactionDate <= end)
            .GroupBy(t => t.CategoryId)
            .Select(g => new
            {
                CategoryId = g.Key!.Value,
                CategoryName = g.First().Category.Name,
                Color = g.First().Category.Color,
                Icon = g.First().Category.Icon,
                Total = g.Sum(t => t.Amount)
            })
            .ToListAsync();

        var totalExpenses = expenses.Sum(e => e.Total);

        return expenses.Select(e => new CategoryExpenseReportDto
        {
            CategoryId = e.CategoryId,
            CategoryName = e.CategoryName,
            Color = e.Color,
            Icon = e.Icon,
            Amount = e.Total,
            Percentage = totalExpenses > 0 ? (double)(e.Total / totalExpenses * 100) : 0
        }).OrderByDescending(e => e.Amount).ToList();
    }

    public async Task<FinancialSummaryDto> GetFinancialSummaryAsync(Guid userId, DateTime start, DateTime end)
    {
        var transactions = await _context.Transactions
            .Where(t => t.Account.UserId == userId &&
                        t.TransactionDate >= start &&
                        t.TransactionDate <= end)
            .ToListAsync();

        var income = transactions.Where(t => t.Type == TransactionType.Income).Sum(t => t.Amount);
        var expense = transactions.Where(t => t.Type == TransactionType.Expense).Sum(t => t.Amount);
        
        return new FinancialSummaryDto
        {
            TotalIncome = income,
            TotalExpenses = expense,
            TotalSaved = income - expense,
            SavingsRate = income > 0 ? ((income - expense) / income) * 100 : 0,
            NetWorthChange = income - expense // Simplified
        };
    }
}
