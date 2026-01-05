using FinanceTracker.Application.DTOs.Common;
using FinanceTracker.Application.DTOs.Reports;
using FinanceTracker.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FinanceTracker.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet("net-worth")]
    public async Task<ActionResult<ApiResponse<List<NetWorthPointDto>>>> GetNetWorth([FromQuery] int months = 12)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var data = await _reportService.GetNetWorthHistoryAsync(userId, months);
        return Ok(ApiResponse<List<NetWorthPointDto>>.SuccessResponse(data));
    }

    [HttpGet("cash-flow")]
    public async Task<ActionResult<ApiResponse<List<CashFlowPointDto>>>> GetCashFlow([FromQuery] int months = 12)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var data = await _reportService.GetCashFlowAsync(userId, months);
        return Ok(ApiResponse<List<CashFlowPointDto>>.SuccessResponse(data));
    }

    [HttpGet("category-expenses")]
    public async Task<ActionResult<ApiResponse<List<CategoryExpenseReportDto>>>> GetCategoryExpenses(
        [FromQuery] DateTime? start, [FromQuery] DateTime? end)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var startDate = start ?? DateTime.UtcNow.AddMonths(-1);
        var endDate = end ?? DateTime.UtcNow;

        var data = await _reportService.GetCategoryExpensesAsync(userId, startDate, endDate);
        return Ok(ApiResponse<List<CategoryExpenseReportDto>>.SuccessResponse(data));
    }

    [HttpGet("summary")]
    public async Task<ActionResult<ApiResponse<FinancialSummaryDto>>> GetSummary(
        [FromQuery] DateTime? start, [FromQuery] DateTime? end)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var startDate = start ?? DateTime.UtcNow.AddMonths(-1);
        var endDate = end ?? DateTime.UtcNow;

        var data = await _reportService.GetFinancialSummaryAsync(userId, startDate, endDate);
        return Ok(ApiResponse<FinancialSummaryDto>.SuccessResponse(data));
    }
}
