namespace FinanceTracker.Application.DTOs.Categories;

public class CreateCategoryDto
{
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // income, expense
    public string? Icon { get; set; }
    public string? Color { get; set; }
}

public class UpdateCategoryDto
{
    public string? Name { get; set; }
    public string? Type { get; set; }
    public string? Icon { get; set; }
    public string? Color { get; set; }
}
