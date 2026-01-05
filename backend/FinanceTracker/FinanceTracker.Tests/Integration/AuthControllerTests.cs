using System.Net;
using System.Net.Http.Json;
using FinanceTracker.Application.DTOs.Auth;
using FinanceTracker.Application.DTOs.Common;
using FinanceTracker.Infrastructure.Data;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Configuration;
using Xunit;
using Xunit.Abstractions;

namespace FinanceTracker.Tests.Integration;

public class AuthControllerTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;
    private readonly ITestOutputHelper _output;

    public AuthControllerTests(WebApplicationFactory<Program> factory, ITestOutputHelper output)
    {
        _output = output;
        _factory = factory.WithWebHostBuilder(builder =>
        {
            builder.ConfigureServices(services =>
            {
                // Remove existing DbContext definition
                var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<FinanceTrackerDbContext>));
                if (descriptor != null)
                {
                    services.Remove(descriptor);
                }

                // Add InMemory DbContext
                services.AddDbContext<FinanceTrackerDbContext>(options =>
                {
                    options.UseInMemoryDatabase("IntegrationTestsDb");
                });
            });

            builder.ConfigureAppConfiguration((context, config) => {
                var settings = new Dictionary<string, string?> {
                    {"JWT_SECRET", "super_secret_key_integration_test_12345"},
                    {"JWT_ISSUER", "IntegrationTest"},
                    {"JWT_AUDIENCE", "IntegrationTestClient"}
                };
                config.AddInMemoryCollection(settings);
            });
        });
    }

    [Fact]
    public async Task Register_ReturnsOk_WhenRequestIsValid()
    {
        // Arrange
        var client = _factory.CreateClient();
        var request = new RegisterRequest
        {
            Username = "integration_user_new",
            Email = "integration_new@test.com",
            Password = "Password123!",
            FirstName = "Integration",
            LastName = "Test"
        };

        // Act
        var response = await client.PostAsJsonAsync("/api/auth/register", request);

        // Assert
        var json = await response.Content.ReadAsStringAsync();
        _output.WriteLine($"Response JSON: {json}");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var options = new System.Text.Json.JsonSerializerOptions { PropertyNameCaseInsensitive = true };
        var apiResponse = System.Text.Json.JsonSerializer.Deserialize<ApiResponse<LoginResponse>>(json, options);
        
        apiResponse.Should().NotBeNull();
        apiResponse!.Success.Should().BeTrue();
        apiResponse.Data.Should().NotBeNull();
        apiResponse.Data!.Token.Should().NotBeNullOrEmpty();
        apiResponse.Data.User.Username.Should().Be("integration_user_new");
    }

    [Fact]
    public async Task Register_ReturnsBadRequest_WhenEmailAlreadyExists()
    {
        // Arrange
        var client = _factory.CreateClient();
        var request = new RegisterRequest
        {
            Username = "integration_user2",
            Email = "duplicate@test.com",
            Password = "Password123!"
        };

        // Create first user
        await client.PostAsJsonAsync("/api/auth/register", request);

        // Act
        var response = await client.PostAsJsonAsync("/api/auth/register", request);

        // Assert
        response.IsSuccessStatusCode.Should().BeFalse();
    }
}
