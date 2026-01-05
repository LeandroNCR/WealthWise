using Microsoft.AspNetCore.Mvc;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Application.DTOs.Auth;
using FinanceTracker.Application.DTOs.Common;

namespace FinanceTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly ILogger<AuthController> _logger;

    public AuthController(IAuthService authService, ILogger<AuthController> logger)
    {
        _authService = authService;
        _logger = logger;
    }

    /// <summary>
    /// Signs up a new user
    /// </summary>
    [HttpPost("register")]
    [ProducesResponseType(typeof(ApiResponse<LoginResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LoginResponse>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<LoginResponse>>> Register([FromBody] RegisterRequest request)
    {
        try
        {
            // sanity checks
            if (string.IsNullOrWhiteSpace(request.Email) || 
                string.IsNullOrWhiteSpace(request.Username) || 
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(ApiResponse<LoginResponse>.ErrorResponse(
                    "Email, username, and password are required",
                    new List<string> { "All fields are required" }
                ));
            }

            if (request.Password.Length < 6)
            {
                return BadRequest(ApiResponse<LoginResponse>.ErrorResponse(
                    "Password must be at least 6 characters",
                    new List<string> { "Password too short" }
                ));
            }

            var response = await _authService.RegisterAsync(request);
            
            return Ok(ApiResponse<LoginResponse>.SuccessResponse(
                response,
                "User registered successfully"
            ));
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Registration failed: {Message}", ex.Message);
            return BadRequest(ApiResponse<LoginResponse>.ErrorResponse(
                ex.Message,
                new List<string> { ex.Message }
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during registration");
            return StatusCode(500, ApiResponse<LoginResponse>.ErrorResponse(
                "An error occurred during registration",
                new List<string> { "Internal server error" }
            ));
        }
    }

    /// <summary>
    /// Login with username/email and password
    /// </summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(ApiResponse<LoginResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LoginResponse>), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<ApiResponse<LoginResponse>>> Login([FromBody] LoginRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.UsernameOrEmail) || 
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(ApiResponse<LoginResponse>.ErrorResponse(
                    "Username/email and password are required"
                ));
            }

            var response = await _authService.LoginAsync(request);
            
            return Ok(ApiResponse<LoginResponse>.SuccessResponse(
                response,
                "Login successful"
            ));
        }
        catch (UnauthorizedAccessException ex)
        {
            _logger.LogWarning("Login failed for user: {Username}", request.UsernameOrEmail);
            return Unauthorized(ApiResponse<LoginResponse>.ErrorResponse(
                ex.Message,
                new List<string> { "Invalid credentials" }
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during login");
            return StatusCode(500, ApiResponse<LoginResponse>.ErrorResponse(
                "An error occurred during login"
            ));
        }
    }

    /// <summary>
    /// Refresh access token using refresh token
    /// </summary>
    [HttpPost("refresh")]
    [ProducesResponseType(typeof(ApiResponse<LoginResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<LoginResponse>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<LoginResponse>>> RefreshToken([FromBody] RefreshTokenRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.RefreshToken))
            {
                return BadRequest(ApiResponse<LoginResponse>.ErrorResponse(
                    "Refresh token is required"
                ));
            }

            var response = await _authService.RefreshTokenAsync(request.RefreshToken);
            
            return Ok(ApiResponse<LoginResponse>.SuccessResponse(
                response,
                "Token refreshed successfully"
            ));
        }
        catch (NotImplementedException)
        {
            return BadRequest(ApiResponse<LoginResponse>.ErrorResponse(
                "Refresh token functionality not yet implemented"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during token refresh");
            return StatusCode(500, ApiResponse<LoginResponse>.ErrorResponse(
                "An error occurred during token refresh"
            ));
        }
    }

    /// <summary>
    /// Logout (client-side token removal, server-side optional blacklist)
    /// </summary>
    [HttpPost("logout")]
    [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<bool>>> Logout()
    {
        try
        {
            // TODO: invalidate refresh token in db
            // for now just client side cleanup is fine
            
            return Ok(ApiResponse<bool>.SuccessResponse(
                true,
                "Logout successful"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during logout");
            return StatusCode(500, ApiResponse<bool>.ErrorResponse(
                "An error occurred during logout"
            ));
        }
    }
}
