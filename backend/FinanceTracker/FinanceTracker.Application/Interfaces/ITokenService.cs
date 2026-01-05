using System.Security.Claims;

namespace FinanceTracker.Application.Interfaces;

public interface ITokenService
{
    string GenerateAccessToken(Guid userId, string username, string email);
    string GenerateRefreshToken();
    ClaimsPrincipal? ValidateToken(string token);
    Guid? GetUserIdFromToken(string token);
}
