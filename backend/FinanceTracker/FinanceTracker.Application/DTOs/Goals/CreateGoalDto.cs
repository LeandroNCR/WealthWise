namespace FinanceTracker.Application.DTOs.Goals;

public class CreateGoalDto
{
    public string Name { get; set; } = string.Empty;
    public decimal TargetAmount { get; set; }
    public decimal CurrentAmount { get; set; } = 0;
    public DateTime? Deadline { get; set; }
    public string? Description { get; set; }
}
