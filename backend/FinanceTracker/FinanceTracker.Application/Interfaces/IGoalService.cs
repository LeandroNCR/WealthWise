using FinanceTracker.Application.DTOs.Goals;

namespace FinanceTracker.Application.Interfaces;

public interface IGoalService
{
    Task<List<GoalDto>> GetGoalsAsync(Guid userId);
    Task<GoalDto?> GetGoalByIdAsync(Guid goalId, Guid userId);
    Task<GoalDto> CreateGoalAsync(CreateGoalDto dto, Guid userId);
    Task<GoalDto?> UpdateGoalAsync(Guid goalId, UpdateGoalDto dto, Guid userId);
    Task<bool> DeleteGoalAsync(Guid goalId, Guid userId);
}
