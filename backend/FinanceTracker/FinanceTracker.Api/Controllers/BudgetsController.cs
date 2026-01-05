using FinanceTracker.Application.DTOs.Budgets;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Application.DTOs.Common; // ApiResponse
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FinanceTracker.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class BudgetsController : ControllerBase
{
    private readonly IBudgetService _budgetService;

    public BudgetsController(IBudgetService budgetService)
    {
        _budgetService = budgetService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<BudgetDto>>>> GetAll([FromQuery] int? month, [FromQuery] int? year)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var budgets = await _budgetService.GetBudgetsAsync(userId, month, year);
        return Ok(ApiResponse<List<BudgetDto>>.SuccessResponse(budgets));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<BudgetDto>>> GetById(Guid id)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var budget = await _budgetService.GetBudgetByIdAsync(id, userId);
        
        if (budget == null)
            return NotFound(ApiResponse<BudgetDto>.ErrorResponse("Budget not found"));

        return Ok(ApiResponse<BudgetDto>.SuccessResponse(budget));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<BudgetDto>>> Create(CreateBudgetDto dto)
    {
        try
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var budget = await _budgetService.CreateBudgetAsync(dto, userId);
            
            return CreatedAtAction(nameof(GetById), new { id = budget.Id }, ApiResponse<BudgetDto>.SuccessResponse(budget));
        }
        catch (ArgumentException ex)
        {
             return BadRequest(ApiResponse<BudgetDto>.ErrorResponse(ex.Message));
        }
        catch (Microsoft.EntityFrameworkCore.DbUpdateException ex)
        {
             return BadRequest(ApiResponse<BudgetDto>.ErrorResponse("A budget already exists for this category and period"));
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<BudgetDto>>> Update(Guid id, UpdateBudgetDto dto)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var budget = await _budgetService.UpdateBudgetAsync(id, dto, userId);

        if (budget == null)
            return NotFound(ApiResponse<BudgetDto>.ErrorResponse("Budget not found"));

        return Ok(ApiResponse<BudgetDto>.SuccessResponse(budget));
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(Guid id)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = await _budgetService.DeleteBudgetAsync(id, userId);

        if (!result)
            return NotFound(ApiResponse<bool>.ErrorResponse("Budget not found"));

        return Ok(ApiResponse<bool>.SuccessResponse(true));
    }
}
