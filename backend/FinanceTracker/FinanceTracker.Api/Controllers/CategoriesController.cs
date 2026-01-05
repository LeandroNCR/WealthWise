using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Application.DTOs.Categories;
using FinanceTracker.Application.DTOs.Common;
using System.Security.Claims;

namespace FinanceTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CategoriesController : ControllerBase
{
    private readonly ICategoryService _categoryService;
    private readonly ILogger<CategoriesController> _logger;

    public CategoriesController(ICategoryService categoryService, ILogger<CategoriesController> logger)
    {
        _categoryService = categoryService;
        _logger = logger;
    }

    /// <summary>
    /// Get all categories
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<List<CategoryDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<List<CategoryDto>>>> GetAll()
    {
        try
        {
            var categories = await _categoryService.GetAllCategoriesAsync();

            return Ok(ApiResponse<List<CategoryDto>>.SuccessResponse(
                categories,
                $"Retrieved {categories.Count} categor{(categories.Count == 1 ? "y" : "ies")}"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving categories");
            return StatusCode(500, ApiResponse<List<CategoryDto>>.ErrorResponse(
                "An error occurred while retrieving categories"
            ));
        }
    }

    /// <summary>
    /// Get categories by type (income or expense)
    /// </summary>
    [HttpGet("type/{type}")]
    [ProducesResponseType(typeof(ApiResponse<List<CategoryDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<List<CategoryDto>>>> GetByType(string type)
    {
        try
        {
            var categories = await _categoryService.GetCategoriesByTypeAsync(type);

            return Ok(ApiResponse<List<CategoryDto>>.SuccessResponse(
                categories,
                $"Retrieved {categories.Count} {type} categor{(categories.Count == 1 ? "y" : "ies")}"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving categories by type {Type}", type);
            return StatusCode(500, ApiResponse<List<CategoryDto>>.ErrorResponse(
                "An error occurred while retrieving categories"
            ));
        }
    }

    /// <summary>
    /// Get a specific category by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ApiResponse<CategoryDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<CategoryDto>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> GetById(Guid id)
    {
        try
        {
            var category = await _categoryService.GetCategoryByIdAsync(id);

            if (category == null)
            {
                return NotFound(ApiResponse<CategoryDto>.ErrorResponse(
                    "Category not found"
                ));
            }

            return Ok(ApiResponse<CategoryDto>.SuccessResponse(
                category,
                "Category retrieved successfully"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving category {CategoryId}", id);
            return StatusCode(500, ApiResponse<CategoryDto>.ErrorResponse(
                "An error occurred while retrieving the category"
            ));
        }
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> Create(CreateCategoryDto dto)
    {
        try
        {
            var category = await _categoryService.CreateCategoryAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = category.Id }, ApiResponse<CategoryDto>.SuccessResponse(category));
        }
        catch (ArgumentException ex) { return BadRequest(ApiResponse<CategoryDto>.ErrorResponse(ex.Message)); }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> Update(Guid id, UpdateCategoryDto dto)
    {
        try
        {
            var category = await _categoryService.UpdateCategoryAsync(id, dto);
            if (category == null) return NotFound(ApiResponse<CategoryDto>.ErrorResponse("Category not found"));
            return Ok(ApiResponse<CategoryDto>.SuccessResponse(category));
        }
        catch (InvalidOperationException ex) { return BadRequest(ApiResponse<CategoryDto>.ErrorResponse(ex.Message)); }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(Guid id)
    {
        try
        {
            var result = await _categoryService.DeleteCategoryAsync(id);
            if (!result) return NotFound(ApiResponse<bool>.ErrorResponse("Category not found"));
            return Ok(ApiResponse<bool>.SuccessResponse(true));
        }
        catch (InvalidOperationException ex) { return BadRequest(ApiResponse<bool>.ErrorResponse(ex.Message)); }
    }
}
