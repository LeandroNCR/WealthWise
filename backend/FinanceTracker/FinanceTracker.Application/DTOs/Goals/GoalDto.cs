namespace FinanceTracker.Application.DTOs.Goals;

public class GoalDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal TargetAmount { get; set; }
    public decimal CurrentAmount { get; set; }
    public decimal Remaining => TargetAmount - CurrentAmount;
    public decimal PercentageComplete => TargetAmount > 0 ? (CurrentAmount / TargetAmount) * 100 : 0;
    public DateTime? Deadline { get; set; }
    public bool IsCompleted { get; set; }
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
}
