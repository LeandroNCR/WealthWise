using FinanceTracker.Application.DTOs.Common;
using FinanceTracker.Application.DTOs.Transactions;
using FinanceTracker.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FinanceTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransactionsController : ControllerBase
{
    private readonly ITransactionService _transactionService;
    private readonly ILogger<TransactionsController> _logger;

    public TransactionsController(ITransactionService transactionService, ILogger<TransactionsController> logger)
    {
        _transactionService = transactionService;
        _logger = logger;
    }

    private Guid GetUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            throw new UnauthorizedAccessException("User ID not found in token");
        }
        return userId;
    }

    // list transactions with filters
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<TransactionDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<PagedResult<TransactionDto>>>> GetAll([FromQuery] TransactionFilterDto filter)
    {
        try
        {
            var userId = GetUserId();
            var result = await _transactionService.GetTransactionsAsync(userId, filter);

            return Ok(ApiResponse<PagedResult<TransactionDto>>.SuccessResponse(
                result,
                $"Retrieved {result.Items.Count} transaction(s) from page {result.Page} of {result.TotalPages}"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving transactions");
            return StatusCode(500, ApiResponse<PagedResult<TransactionDto>>.ErrorResponse(
                "An error occurred while retrieving transactions"
            ));
        }
    }

    // get single transaction
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ApiResponse<TransactionDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<TransactionDto>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<TransactionDto>>> GetById(Guid id)
    {
        try
        {
            var userId = GetUserId();
            var transaction = await _transactionService.GetTransactionByIdAsync(id, userId);

            if (transaction == null)
            {
                return NotFound(ApiResponse<TransactionDto>.ErrorResponse(
                    "Transaction not found"
                ));
            }

            return Ok(ApiResponse<TransactionDto>.SuccessResponse(
                transaction,
                "Transaction retrieved successfully"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving transaction {TransactionId}", id);
            return StatusCode(500, ApiResponse<TransactionDto>.ErrorResponse(
                "An error occurred while retrieving the transaction"
            ));
        }
    }

    // add new transaction
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<TransactionDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse<TransactionDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<TransactionDto>>> Create([FromBody] CreateTransactionDto dto)
    {
        try
        {
            _logger.LogInformation("creating transaction: {@Dto}", dto);

            if (!ModelState.IsValid)
            {
                var errors = string.Join("; ", ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage));
                
                _logger.LogWarning("Invalid model state: {Errors}", errors);
                return BadRequest(ApiResponse<TransactionDto>.ErrorResponse($"Validation failed: {errors}"));
            }

            if (dto.Amount <= 0)
            {
                return BadRequest(ApiResponse<TransactionDto>.ErrorResponse(
                    "Amount must be greater than zero"
                ));
            }

            var userId = GetUserId();
            var transaction = await _transactionService.CreateTransactionAsync(dto, userId);

            return CreatedAtAction(
                nameof(GetById),
                new { id = transaction.Id },
                ApiResponse<TransactionDto>.SuccessResponse(
                    transaction,
                    "Transaction created successfully"
                )
            );
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid transaction data: {Message}", ex.Message);
            return BadRequest(ApiResponse<TransactionDto>.ErrorResponse(
                ex.Message
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating transaction");
            return StatusCode(500, ApiResponse<TransactionDto>.ErrorResponse(
                $"An error occurred while creating the transaction: {ex.Message}"
            ));
        }
    }

    // update transaction
    [HttpPut("{id}")]
    [ProducesResponseType(typeof(ApiResponse<TransactionDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<TransactionDto>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<TransactionDto>>> Update(Guid id, [FromBody] UpdateTransactionDto dto)
    {
        try
        {
            if (dto.Amount.HasValue && dto.Amount.Value <= 0)
            {
                return BadRequest(ApiResponse<TransactionDto>.ErrorResponse(
                    "Amount must be greater than zero"
                ));
            }

            var userId = GetUserId();
            var transaction = await _transactionService.UpdateTransactionAsync(id, dto, userId);

            if (transaction == null)
            {
                return NotFound(ApiResponse<TransactionDto>.ErrorResponse(
                    "Transaction not found"
                ));
            }

            return Ok(ApiResponse<TransactionDto>.SuccessResponse(
                transaction,
                "Transaction updated successfully"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating transaction {TransactionId}", id);
            return StatusCode(500, ApiResponse<TransactionDto>.ErrorResponse(
                "An error occurred while updating the transaction"
            ));
        }
    }

    // delete transaction
    [HttpDelete("{id}")]
    [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(Guid id)
    {
        try
        {
            var userId = GetUserId();
            var result = await _transactionService.DeleteTransactionAsync(id, userId);

            if (!result)
            {
                return NotFound(ApiResponse<bool>.ErrorResponse(
                    "Transaction not found"
                ));
            }

            return Ok(ApiResponse<bool>.SuccessResponse(
                true,
                "Transaction deleted successfully"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting transaction {TransactionId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse(
                "An error occurred while deleting the transaction"
            ));
        }
    }
}
