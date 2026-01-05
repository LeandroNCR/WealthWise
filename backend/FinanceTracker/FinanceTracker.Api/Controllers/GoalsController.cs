using FinanceTracker.Application.DTOs.Goals;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Application.DTOs.Common; // ApiResponse
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FinanceTracker.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class GoalsController : ControllerBase
{
    private readonly IGoalService _goalService;

    public GoalsController(IGoalService goalService)
    {
        _goalService = goalService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<GoalDto>>>> GetAll()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var goals = await _goalService.GetGoalsAsync(userId);
        return Ok(ApiResponse<List<GoalDto>>.SuccessResponse(goals));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<GoalDto>>> GetById(Guid id)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var goal = await _goalService.GetGoalByIdAsync(id, userId);

        if (goal == null)
            return NotFound(ApiResponse<GoalDto>.ErrorResponse("Goal not found"));

        return Ok(ApiResponse<GoalDto>.SuccessResponse(goal));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<GoalDto>>> Create(CreateGoalDto dto)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var goal = await _goalService.CreateGoalAsync(dto, userId);
        return CreatedAtAction(nameof(GetById), new { id = goal.Id }, ApiResponse<GoalDto>.SuccessResponse(goal));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<GoalDto>>> Update(Guid id, UpdateGoalDto dto)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var goal = await _goalService.UpdateGoalAsync(id, dto, userId);

        if (goal == null)
            return NotFound(ApiResponse<GoalDto>.ErrorResponse("Goal not found"));

        return Ok(ApiResponse<GoalDto>.SuccessResponse(goal));
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(Guid id)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = await _goalService.DeleteGoalAsync(id, userId);

        if (!result)
            return NotFound(ApiResponse<bool>.ErrorResponse("Goal not found"));

        return Ok(ApiResponse<bool>.SuccessResponse(true));
    }
}
