using FinanceTracker.Application.DTOs.Common;
using FinanceTracker.Application.DTOs.Dashboard;
using FinanceTracker.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FinanceTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;
    private readonly ILogger<DashboardController> _logger;

    public DashboardController(IDashboardService dashboardService, ILogger<DashboardController> logger)
    {
        _dashboardService = dashboardService;
        _logger = logger;
    }

    // dashboard stats
    [HttpGet("summary")]
    [ProducesResponseType(typeof(ApiResponse<DashboardSummaryDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GetSummary()
    {
        try
        {
            var userId = GetUserId();
            var summary = await _dashboardService.GetSummaryAsync(userId);
            
            return Ok(new ApiResponse<DashboardSummaryDto>
            {
                Success = true,
                Data = summary,
                Message = "Dashboard summary retrieved successfully"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving dashboard summary");
            return StatusCode(500, new ApiResponse<DashboardSummaryDto>
            {
                Success = false,
                Message = "An error occurred while retrieving dashboard summary"
            });
        }
    }

    // chart data for balance
    [HttpGet("balance-evolution")]
    [ProducesResponseType(typeof(ApiResponse<List<BalancePointDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetBalanceEvolution([FromQuery] int months = 6)
    {
        try
        {
            if (months < 1 || months > 24)
            {
                return BadRequest(new ApiResponse<List<BalancePointDto>>
                {
                    Success = false,
                    Message = "Months parameter must be between 1 and 24"
                });
            }

            var userId = GetUserId();
            var balancePoints = await _dashboardService.GetBalanceEvolutionAsync(userId, months);
            
            return Ok(new ApiResponse<List<BalancePointDto>>
            {
                Success = true,
                Data = balancePoints,
                Message = "Balance evolution retrieved successfully"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving balance evolution");
            return StatusCode(500, new ApiResponse<List<BalancePointDto>>
            {
                Success = false,
                Message = "An error occurred while retrieving balance evolution"
            });
        }
    }

    // bar chart data
    [HttpGet("income-vs-expenses")]
    [ProducesResponseType(typeof(ApiResponse<List<MonthlyComparisonDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetIncomeVsExpenses([FromQuery] int months = 6)
    {
        try
        {
            if (months < 1 || months > 24)
            {
                return BadRequest(new ApiResponse<List<MonthlyComparisonDto>>
                {
                    Success = false,
                    Message = "Months parameter must be between 1 and 24"
                });
            }

            var userId = GetUserId();
            var comparison = await _dashboardService.GetIncomeVsExpensesAsync(userId, months);
            
            return Ok(new ApiResponse<List<MonthlyComparisonDto>>
            {
                Success = true,
                Data = comparison,
                Message = "Income vs expenses comparison retrieved successfully"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving income vs expenses");
            return StatusCode(500, new ApiResponse<List<MonthlyComparisonDto>>
            {
                Success = false,
                Message = "An error occurred while retrieving income vs expenses comparison"
            });
        }
    }

    // pie chart distribution
    [HttpGet("expense-distribution")]
    [ProducesResponseType(typeof(ApiResponse<List<CategoryDistributionDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetExpenseDistribution([FromQuery] string period = "current-month")
    {
        try
        {
            var validPeriods = new[] { "current-month", "last-month", "last-3-months", "last-6-months", "year-to-date" };
            if (!validPeriods.Contains(period.ToLower()))
            {
                return BadRequest(new ApiResponse<List<CategoryDistributionDto>>
                {
                    Success = false,
                    Message = $"Invalid period. Must be one of: {string.Join(", ", validPeriods)}"
                });
            }

            var userId = GetUserId();
            var distribution = await _dashboardService.GetExpenseDistributionAsync(userId, period);
            
            return Ok(new ApiResponse<List<CategoryDistributionDto>>
            {
                Success = true,
                Data = distribution,
                Message = "Expense distribution retrieved successfully"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving expense distribution");
            return StatusCode(500, new ApiResponse<List<CategoryDistributionDto>>
            {
                Success = false,
                Message = "An error occurred while retrieving expense distribution"
            });
        }
    }

    /// <summary>
    /// Get budget progress for current month
    /// </summary>
    /// <returns>List of budgets with their usage progress</returns>
    [HttpGet("budget-progress")]
    [ProducesResponseType(typeof(ApiResponse<List<BudgetProgressDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetBudgetProgress()
    {
        try
        {
            var userId = GetUserId();
            var budgetProgress = await _dashboardService.GetBudgetProgressAsync(userId);
            
            return Ok(new ApiResponse<List<BudgetProgressDto>>
            {
                Success = true,
                Data = budgetProgress,
                Message = "Budget progress retrieved successfully"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving budget progress");
            return StatusCode(500, new ApiResponse<List<BudgetProgressDto>>
            {
                Success = false,
                Message = "An error occurred while retrieving budget progress"
            });
        }
    }

    /// <summary>
    /// Get recent transactions
    /// </summary>
    /// <param name="count">Number of transactions to retrieve (default: 5)</param>
    /// <returns>List of recent transactions</returns>
    [HttpGet("recent-transactions")]
    [ProducesResponseType(typeof(ApiResponse<List<DashboardTransactionDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetRecentTransactions([FromQuery] int count = 5)
    {
        try
        {
            var userId = GetUserId();
            var transactions = await _dashboardService.GetRecentTransactionsAsync(userId, count);
            
            return Ok(new ApiResponse<List<DashboardTransactionDto>>
            {
                Success = true,
                Data = transactions,
                Message = "Recent transactions retrieved successfully"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving recent transactions");
            return StatusCode(500, new ApiResponse<List<DashboardTransactionDto>>
            {
                Success = false,
                Message = "An error occurred while retrieving recent transactions"
            });
        }
    }

    private Guid GetUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            throw new UnauthorizedAccessException("User ID not found in token");
        }
        return userId;
    }
}
