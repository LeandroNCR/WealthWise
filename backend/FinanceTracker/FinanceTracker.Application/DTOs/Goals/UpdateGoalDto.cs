namespace FinanceTracker.Application.DTOs.Goals;

public class UpdateGoalDto
{
    public string? Name { get; set; }
    public decimal? TargetAmount { get; set; }
    public decimal? CurrentAmount { get; set; }
    public DateTime? Deadline { get; set; }
    public bool? IsCompleted { get; set; }
    public string? Description { get; set; }
}
