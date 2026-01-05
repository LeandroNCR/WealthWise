namespace FinanceTracker.Application.DTOs.Accounts;

public class UpdateAccountDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public bool? IsActive { get; set; }
}
