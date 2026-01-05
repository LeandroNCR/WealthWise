using FluentAssertions;
using FinanceTracker.Application.DTOs.Auth;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Domain.Entities;
using FinanceTracker.Infrastructure.Data;
using FinanceTracker.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;

namespace FinanceTracker.Tests.Services;

public class AuthServiceTests
{
    private readonly FinanceTrackerDbContext _context;
    private readonly Mock<ITokenService> _tokenMock;
    private readonly AuthService _authService;

    public AuthServiceTests()
    {
        var options = new DbContextOptionsBuilder<FinanceTrackerDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()) // Unique DB per test class/run
            .Options;

        _context = new FinanceTrackerDbContext(options);
        _tokenMock = new Mock<ITokenService>();
        _authService = new AuthService(_context, _tokenMock.Object);
    }

    [Fact]
    public async Task RegisterAsync_ShouldThrowException_WhenEmailExists()
    {
        // Arrange
        var existingUser = new User 
        { 
            Email = "test@example.com", 
            Username = "user1", 
            PasswordHash = "hash",
            FirstName = "Test",
            LastName = "User" 
        };
        _context.Users.Add(existingUser);
        await _context.SaveChangesAsync();

        var request = new RegisterRequest 
        { 
            Email = "test@example.com", 
            Username = "user2", 
            Password = "Password123!" 
        };

        // Act
        Func<Task> act = async () => await _authService.RegisterAsync(request);

        // Assert
        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("Email already in use");
    }

    [Fact]
    public async Task RegisterAsync_ShouldThrowException_WhenUsernameExists()
    {
        // Arrange
        var existingUser = new User 
        { 
            Email = "user1@example.com", 
            Username = "user1", 
            PasswordHash = "hash", 
            FirstName = "Test",
            LastName = "User"
        };
        _context.Users.Add(existingUser);
        await _context.SaveChangesAsync();

        var request = new RegisterRequest 
        { 
            Email = "user2@example.com", 
            Username = "user1", // Same username
            Password = "Password123!" 
        };

        // Act
        Func<Task> act = async () => await _authService.RegisterAsync(request);

        // Assert
        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("Username already in use");
    }

    [Fact]
    public async Task RegisterAsync_ShouldReturnToken_WhenRegistrationSuccessful()
    {
        // Arrange
        var request = new RegisterRequest 
        { 
            Email = "new@example.com", 
            Username = "newuser", 
            Password = "Password123!",
            FirstName = "New",
            LastName = "User"
        };

        _tokenMock.Setup(x => x.GenerateAccessToken(It.IsAny<Guid>(), request.Username, request.Email))
            .Returns("fake-jwt-token");
        _tokenMock.Setup(x => x.GenerateRefreshToken())
            .Returns("fake-refresh-token");

        // Act
        var response = await _authService.RegisterAsync(request);

        // Assert
        response.Should().NotBeNull();
        response.Token.Should().Be("fake-jwt-token");
        response.User.Email.Should().Be(request.Email);
        
        // Verify user was saved to DB
        var userInDb = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        userInDb.Should().NotBeNull();
    }

    [Fact]
    public async Task LoginAsync_ShouldThrowException_WhenUserNotFound()
    {
        // Arrange
        var request = new LoginRequest { UsernameOrEmail = "nonexistent", Password = "Password123!" };

        // Act
        Func<Task> act = async () => await _authService.LoginAsync(request);

        // Assert
        await act.Should().ThrowAsync<UnauthorizedAccessException>()
            .WithMessage("Invalid credentials");
    }

    [Fact]
    public async Task LoginAsync_ShouldReturnToken_WhenCredentialsValid()
    {
        // Arrange
        var password = "Password123!";
        var passwordHash = BCrypt.Net.BCrypt.HashPassword(password);
        var user = new User 
        { 
            Email = "login@example.com", 
            Username = "loginuser", 
            PasswordHash = passwordHash,
            FirstName = "Login",
            LastName = "User"
        };
        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var request = new LoginRequest { UsernameOrEmail = "loginuser", Password = password };

        _tokenMock.Setup(x => x.GenerateAccessToken(user.Id, user.Username, user.Email))
            .Returns("valid-token");
        _tokenMock.Setup(x => x.GenerateRefreshToken())
            .Returns("valid-refresh-token");

        // Act
        var response = await _authService.LoginAsync(request);

        // Assert
        response.Should().NotBeNull();
        response.Token.Should().Be("valid-token");
    }
}
