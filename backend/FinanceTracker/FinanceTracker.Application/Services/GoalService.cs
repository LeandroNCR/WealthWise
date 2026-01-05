using FinanceTracker.Application.DTOs.Goals;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FinanceTracker.Application.Services;

public class GoalService : IGoalService
{
    private readonly IApplicationDbContext _context;
    private readonly ILogger<GoalService> _logger;

    public GoalService(IApplicationDbContext context, ILogger<GoalService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<List<GoalDto>> GetGoalsAsync(Guid userId)
    {
        try
        {
            var goals = await _context.Goals
                .Where(g => g.UserId == userId)
                .OrderBy(g => g.Deadline)
                .ToListAsync();

            return goals.Select(MapToDto).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting goals for user {UserId}", userId);
            throw;
        }
    }

    public async Task<GoalDto?> GetGoalByIdAsync(Guid goalId, Guid userId)
    {
        var goal = await _context.Goals
            .FirstOrDefaultAsync(g => g.Id == goalId && g.UserId == userId);

        if (goal == null) return null;

        return MapToDto(goal);
    }

    public async Task<GoalDto> CreateGoalAsync(CreateGoalDto dto, Guid userId)
    {
        var goal = new Goal
        {
            UserId = userId,
            Name = dto.Name,
            Description = dto.Description,
            TargetAmount = dto.TargetAmount,
            CurrentAmount = dto.CurrentAmount,
            Deadline = dto.Deadline,
            IsCompleted = false,
            CreatedAt = DateTime.UtcNow
        };

        if (goal.CurrentAmount >= goal.TargetAmount && goal.TargetAmount > 0)
        {
            goal.IsCompleted = true;
            goal.CompletedAt = DateTime.UtcNow;
        }

        _context.Goals.Add(goal);
        await _context.SaveChangesAsync(CancellationToken.None);

        return MapToDto(goal);
    }

    public async Task<GoalDto?> UpdateGoalAsync(Guid goalId, UpdateGoalDto dto, Guid userId)
    {
        var goal = await _context.Goals
            .FirstOrDefaultAsync(g => g.Id == goalId && g.UserId == userId);

        if (goal == null) return null;

        if (dto.Name != null) goal.Name = dto.Name;
        if (dto.Description != null) goal.Description = dto.Description;
        if (dto.TargetAmount.HasValue) goal.TargetAmount = dto.TargetAmount.Value;
        if (dto.CurrentAmount.HasValue) goal.CurrentAmount = dto.CurrentAmount.Value;
        if (dto.Deadline.HasValue) goal.Deadline = dto.Deadline.Value; // Nullable update handled? dto.Deadline is nullable. If user passes null, it keeps old value? Or if explicit null? 
        // UpdateGoalDto definition: public DateTime? Deadline { get; set; }
        // If it's null, we don't update. If we want to CLEAR the deadline, we'd need mechanism. For now assume usually update to a value.
        
        if (dto.IsCompleted.HasValue)
        {
            goal.IsCompleted = dto.IsCompleted.Value;
            if (goal.IsCompleted && goal.CompletedAt == null)
            {
                goal.CompletedAt = DateTime.UtcNow;
            }
            else if (!goal.IsCompleted)
            {
                goal.CompletedAt = null;
            }
        }
        else
        {
            // Auto complete check
            if (goal.CurrentAmount >= goal.TargetAmount && goal.TargetAmount > 0 && !goal.IsCompleted)
            {
                goal.IsCompleted = true;
                goal.CompletedAt = DateTime.UtcNow;
            }
        }

        await _context.SaveChangesAsync(CancellationToken.None);
        return MapToDto(goal);
    }

    public async Task<bool> DeleteGoalAsync(Guid goalId, Guid userId)
    {
        var goal = await _context.Goals
            .FirstOrDefaultAsync(g => g.Id == goalId && g.UserId == userId);

        if (goal == null) return false;

        _context.Goals.Remove(goal);
        await _context.SaveChangesAsync(CancellationToken.None);
        return true;
    }

    private static GoalDto MapToDto(Goal goal)
    {
        return new GoalDto
        {
            Id = goal.Id,
            UserId = goal.UserId,
            Name = goal.Name,
            Description = goal.Description,
            TargetAmount = goal.TargetAmount,
            CurrentAmount = goal.CurrentAmount,
            Deadline = goal.Deadline,
            IsCompleted = goal.IsCompleted,
            CreatedAt = goal.CreatedAt
            // Properties like Remaining and PercentageComplete are calculated getters in GoalDto
        };
    }
}
