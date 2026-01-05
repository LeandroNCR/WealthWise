using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Application.DTOs.Accounts;
using FinanceTracker.Application.DTOs.Common;

namespace FinanceTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountsController : ControllerBase
{
    private readonly IAccountService _accountService;
    private readonly ILogger<AccountsController> _logger;

    public AccountsController(IAccountService accountService, ILogger<AccountsController> logger)
    {
        _accountService = accountService;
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

    /// <summary>
    /// Get all accounts for the authenticated user
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<List<AccountDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<List<AccountDto>>>> GetAll()
    {
        try
        {
            var userId = GetUserId();
            var accounts = await _accountService.GetAllAccountsAsync(userId);

            return Ok(ApiResponse<List<AccountDto>>.SuccessResponse(
                accounts,
                $"Retrieved {accounts.Count} account(s)"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving accounts");
            return StatusCode(500, ApiResponse<List<AccountDto>>.ErrorResponse(
                "An error occurred while retrieving accounts"
            ));
        }
    }

    /// <summary>
    /// Get a specific account by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ApiResponse<AccountDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<AccountDto>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<AccountDto>>> GetById(Guid id)
    {
        try
        {
            var userId = GetUserId();
            var account = await _accountService.GetAccountByIdAsync(id, userId);

            if (account == null)
            {
                return NotFound(ApiResponse<AccountDto>.ErrorResponse(
                    "Account not found"
                ));
            }

            return Ok(ApiResponse<AccountDto>.SuccessResponse(
                account,
                "Account retrieved successfully"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving account {AccountId}", id);
            return StatusCode(500, ApiResponse<AccountDto>.ErrorResponse(
                "An error occurred while retrieving the account"
            ));
        }
    }

    /// <summary>
    /// Create a new account
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<AccountDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse<AccountDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<AccountDto>>> Create([FromBody] CreateAccountDto dto)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
            {
                return BadRequest(ApiResponse<AccountDto>.ErrorResponse(
                    "Account name is required"
                ));
            }

            if (string.IsNullOrWhiteSpace(dto.Type))
            {
                return BadRequest(ApiResponse<AccountDto>.ErrorResponse(
                    "Account type is required"
                ));
            }

            var userId = GetUserId();
            var account = await _accountService.CreateAccountAsync(dto, userId);

            return CreatedAtAction(
                nameof(GetById),
                new { id = account.Id },
                ApiResponse<AccountDto>.SuccessResponse(
                    account,
                    "Account created successfully"
                )
            );
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid account data");
            return BadRequest(ApiResponse<AccountDto>.ErrorResponse(
                ex.Message
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating account");
            return StatusCode(500, ApiResponse<AccountDto>.ErrorResponse(
                "An error occurred while creating the account"
            ));
        }
    }

    /// <summary>
    /// Update an existing account
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(typeof(ApiResponse<AccountDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<AccountDto>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<AccountDto>>> Update(Guid id, [FromBody] UpdateAccountDto dto)
    {
        try
        {
            var userId = GetUserId();
            var account = await _accountService.UpdateAccountAsync(id, dto, userId);

            if (account == null)
            {
                return NotFound(ApiResponse<AccountDto>.ErrorResponse(
                    "Account not found"
                ));
            }

            return Ok(ApiResponse<AccountDto>.SuccessResponse(
                account,
                "Account updated successfully"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating account {AccountId}", id);
            return StatusCode(500, ApiResponse<AccountDto>.ErrorResponse(
                "An error occurred while updating the account"
            ));
        }
    }

    /// <summary>
    /// Delete (soft delete) an account
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(Guid id)
    {
        try
        {
            var userId = GetUserId();
            var result = await _accountService.DeleteAccountAsync(id, userId);

            if (!result)
            {
                return NotFound(ApiResponse<bool>.ErrorResponse(
                    "Account not found"
                ));
            }

            return Ok(ApiResponse<bool>.SuccessResponse(
                true,
                "Account deleted successfully"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting account {AccountId}", id);
            return StatusCode(500, ApiResponse<bool>.ErrorResponse(
                "An error occurred while deleting the account"
            ));
        }
    }

    /// <summary>
    /// Get balance history for an account
    /// </summary>
    [HttpGet("{id}/balance-history")]
    [ProducesResponseType(typeof(ApiResponse<List<BalanceHistoryDto>>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<List<BalanceHistoryDto>>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<List<BalanceHistoryDto>>>> GetBalanceHistory(
        Guid id,
        [FromQuery] int days = 90)
    {
        try
        {
            if (days < 1 || days > 365)
            {
                return BadRequest(ApiResponse<List<BalanceHistoryDto>>.ErrorResponse(
                    "Days must be between 1 and 365"
                ));
            }

            var userId = GetUserId();
            var history = await _accountService.GetBalanceHistoryAsync(id, userId, days);

            if (history.Count == 0)
            {
                return NotFound(ApiResponse<List<BalanceHistoryDto>>.ErrorResponse(
                    "Account not found or no history available"
                ));
            }

            return Ok(ApiResponse<List<BalanceHistoryDto>>.SuccessResponse(
                history,
                $"Retrieved {history.Count} balance history records for last {days} days"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving balance history for account {AccountId}", id);
            return StatusCode(500, ApiResponse<List<BalanceHistoryDto>>.ErrorResponse(
                "An error occurred while retrieving balance history"
            ));
        }
    }
}
