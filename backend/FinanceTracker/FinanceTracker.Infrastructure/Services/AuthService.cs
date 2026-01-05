using FinanceTracker.Application.DTOs.Auth;
using FinanceTracker.Application.DTOs.Users;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Domain.Entities;
using FinanceTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using BCrypt.Net;

namespace FinanceTracker.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly FinanceTrackerDbContext _context;
    private readonly ITokenService _tokenService;

    public AuthService(FinanceTrackerDbContext context, ITokenService tokenService)
    {
        _context = context;
        _tokenService = tokenService;
    }

    public async Task<LoginResponse> RegisterAsync(RegisterRequest request)
    {
        var existingEmail = await _context.Users
            .AnyAsync(u => u.Email.ToLower() == request.Email.ToLower());
        
        if (existingEmail)
        {
            throw new InvalidOperationException("Email already in use");
        }

        var existingUsername = await _context.Users
            .AnyAsync(u => u.Username.ToLower() == request.Username.ToLower());
        
        if (existingUsername)
        {
            throw new InvalidOperationException("Username already in use");
        }

        var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 11);

        var user = new User
        {
            Email = request.Email.ToLower().Trim(),
            Username = request.Username.ToLower().Trim(),
            PasswordHash = passwordHash,
            FirstName = request.FirstName?.Trim(),
            LastName = request.LastName?.Trim()
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var accessToken = _tokenService.GenerateAccessToken(user.Id, user.Username, user.Email);
        var refreshToken = _tokenService.GenerateRefreshToken();

        return new LoginResponse
        {
            Token = accessToken,
            RefreshToken = refreshToken,
            ExpiresAt = DateTime.UtcNow.AddHours(24), // Match with JWT expiration
            User = MapToUserDto(user)
        };
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        var user = await GetUserByUsernameOrEmailAsync(request.UsernameOrEmail);

        if (user == null)
        {
            throw new UnauthorizedAccessException("Invalid credentials");
        }

        var isValidPassword = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);
        
        if (!isValidPassword)
        {
            throw new UnauthorizedAccessException("Invalid credentials");
        }

        var accessToken = _tokenService.GenerateAccessToken(user.Id, user.Username, user.Email);
        var refreshToken = _tokenService.GenerateRefreshToken();

        return new LoginResponse
        {
            Token = accessToken,
            RefreshToken = refreshToken,
            ExpiresAt = DateTime.UtcNow.AddHours(24),
            User = MapToUserDto(user)
        };
    }

    public async Task<LoginResponse> RefreshTokenAsync(string refreshToken)
    {
        // Not implemented - requires database storage for refresh tokens
        throw new NotImplementedException("Refresh token functionality requires database storage");
    }

    public async Task<bool> LogoutAsync(Guid userId)
    {
        // Stateless JWT - logout handled client-side
        return await Task.FromResult(true);
    }

    public async Task<User?> GetUserByIdAsync(Guid userId)
    {
        return await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == userId);
    }

    public async Task<User?> GetUserByUsernameOrEmailAsync(string usernameOrEmail)
    {
        var normalized = usernameOrEmail.ToLower().Trim();
        
        return await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => 
                u.Username.ToLower() == normalized || 
                u.Email.ToLower() == normalized);
    }

    private static UserDto MapToUserDto(User user)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            Username = user.Username,
            FirstName = user.FirstName,
            LastName = user.LastName,
            PhoneNumber = user.PhoneNumber,
            CreatedAt = user.CreatedAt
        };
    }
}
