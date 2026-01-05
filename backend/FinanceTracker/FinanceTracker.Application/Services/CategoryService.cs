using FinanceTracker.Application.DTOs.Categories;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Domain.Entities;
using FinanceTracker.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FinanceTracker.Application.Services;

public class CategoryService : ICategoryService
{
    private readonly IApplicationDbContext _context;
    private readonly ILogger<CategoryService> _logger;

    public CategoryService(IApplicationDbContext context, ILogger<CategoryService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<List<CategoryDto>> GetAllCategoriesAsync()
    {
        try
        {
            var categories = await _context.Categories
                .OrderBy(c => c.Type)
                .ThenBy(c => c.Name)
                .ToListAsync();

            return categories.Select(MapToDto).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all categories");
            throw;
        }
    }

    public async Task<List<CategoryDto>> GetCategoriesByTypeAsync(string type)
    {
        if (!Enum.TryParse<CategoryType>(type, true, out var categoryType))
        {
            throw new ArgumentException($"Invalid category type: {type}");
        }

        var categories = await _context.Categories
            .Where(c => c.Type == categoryType)
            .OrderBy(c => c.Name)
            .ToListAsync();

        return categories.Select(MapToDto).ToList();
    }

    public async Task<CategoryDto?> GetCategoryByIdAsync(Guid categoryId)
    {
        var category = await _context.Categories.FindAsync(categoryId);
        return category == null ? null : MapToDto(category);
    }

    public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto dto)
    {
        if (!Enum.TryParse<CategoryType>(dto.Type, true, out var type))
        {
            throw new ArgumentException($"Invalid category type: {dto.Type}");
        }

        var category = new Category
        {
            Name = dto.Name,
            Type = type,
            Icon = dto.Icon ?? "category", // Default icon
            Color = dto.Color ?? "#9E9E9E", // Default color
            IsSystem = false
        };

        _context.Categories.Add(category);
        await _context.SaveChangesAsync(CancellationToken.None);

        return MapToDto(category);
    }

    public async Task<CategoryDto?> UpdateCategoryAsync(Guid id, UpdateCategoryDto dto)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category == null) return null;

        if (category.IsSystem)
        {
            throw new InvalidOperationException("Cannot update system categories");
        }

        if (dto.Name != null) category.Name = dto.Name;
        if (dto.Icon != null) category.Icon = dto.Icon;
        if (dto.Color != null) category.Color = dto.Color;
        
        if (dto.Type != null)
        {
             if (Enum.TryParse<CategoryType>(dto.Type, true, out var type))
             {
                 category.Type = type;
             }
        }

        await _context.SaveChangesAsync(CancellationToken.None);
        return MapToDto(category);
    }

    public async Task<bool> DeleteCategoryAsync(Guid id)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category == null) return false;

        if (category.IsSystem)
        {
            throw new InvalidOperationException("Cannot delete system categories");
        }

        // Check if used in transactions? 
        // Logic: Ideally soft delete, or restrict. 
        // For simple app, let's restrict if used.
        var isUsed = await _context.Transactions.AnyAsync(t => t.CategoryId == id);
        if (isUsed)
        {
            throw new InvalidOperationException("Cannot delete category used in transactions");
        }

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync(CancellationToken.None);
        return true;
    }

    private static CategoryDto MapToDto(Category category)
    {
        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Type = category.Type.ToString(),
            Icon = category.Icon,
            Color = category.Color,
            IsSystem = category.IsSystem
        };
    }
}
