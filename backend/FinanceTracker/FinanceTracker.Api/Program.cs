using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using FinanceTracker.Infrastructure.Data;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Infrastructure.Services;
using FinanceTracker.Application.Services;


AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddResponseCompression();

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
var databaseUrl = Environment.GetEnvironmentVariable("DATABASE_URL");

Console.WriteLine($"[Startup] Checking for DATABASE_URL...");

if (!string.IsNullOrEmpty(databaseUrl))
{
    databaseUrl = databaseUrl.Trim();
    Console.WriteLine($"[Startup] DATABASE_URL environment variable found (Length: {databaseUrl.Length}). Processing...");

    try 
    {
        if (databaseUrl.StartsWith("postgres://") || databaseUrl.StartsWith("postgresql://"))
        {
             Console.WriteLine("[Startup] Detected PostgreSQL URI format. Parsing...");
             var uri = new Uri(databaseUrl);
             var userInfo = uri.UserInfo.Split(':');
             var username = userInfo[0];
             var password = userInfo.Length > 1 ? userInfo[1] : "";
             var port = uri.Port > 0 ? uri.Port : 5432;
             var database = uri.AbsolutePath.TrimStart('/');
             var host = uri.Host;

             connectionString = $"Host={host};Port={port};Database={database};Username={username};Password={password};Ssl Mode=Require;Trust Server Certificate=true";
             Console.WriteLine($"[Startup] Successfully parsed URI. connection string for host: {host}, database: {database}");
        }
        else
        {
             // Assume it's already a valid ADO.NET connection string (e.g. "Host=...")
             Console.WriteLine("[Startup] Detected standard Connection String format (not a URI). Using directly.");
             connectionString = databaseUrl;
        }
    }
    catch (Exception ex)
    {
        Console.WriteLine($"[Startup] CRITICAL ERROR processing DATABASE_URL: {ex.Message}");
        Console.WriteLine($"[Startup] DATABASE_URL value (first 20 chars): {(databaseUrl.Length > 20 ? databaseUrl.Substring(0, 20) : databaseUrl)}...");
        throw new InvalidOperationException($"Failed to process DATABASE_URL: {ex.Message}", ex);
    }
}
else
{
    Console.WriteLine("[Startup] DATABASE_URL not found. Using DefaultConnection from appsettings.");
}

if (string.IsNullOrEmpty(connectionString))
{
    Console.WriteLine("[Startup] CRITICAL: Connection string is null or empty!");
    throw new InvalidOperationException("Connection string is null or empty. Please set DATABASE_URL or DefaultConnection.");
}

builder.Services.AddDbContext<FinanceTrackerDbContext>(options =>
    options.UseNpgsql(connectionString));

builder.Services.AddScoped<IApplicationDbContext>(provider => provider.GetRequiredService<FinanceTrackerDbContext>());

// Register Application Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAccountService, FinanceTracker.Application.Services.AccountService>();
builder.Services.AddScoped<ITransactionService, FinanceTracker.Application.Services.TransactionService>();
builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<IBudgetService, BudgetService>();
builder.Services.AddScoped<IGoalService, GoalService>();
builder.Services.AddScoped<IReportService, ReportService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();

// Configure JWT Authentication
var jwtSecret = builder.Configuration["JWT_SECRET"] 
    ?? builder.Configuration["Jwt:Secret"] 
    ?? throw new InvalidOperationException("JWT Secret not configured");
var jwtIssuer = builder.Configuration["JWT_ISSUER"] ?? builder.Configuration["Jwt:Issuer"] ?? "FinanceTrackerAPI";
var jwtAudience = builder.Configuration["JWT_AUDIENCE"] ?? builder.Configuration["Jwt:Audience"] ?? "FinanceTrackerWeb";

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.SaveToken = true;
    options.RequireHttpsMetadata = false; // Set to true in production
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = jwtIssuer,
        ValidateAudience = true,
        ValidAudience = jwtAudience,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddAuthorization();

// Configure CORS for Angular frontend
var frontendUrl = builder.Configuration["FRONTEND_URL"] ?? "http://localhost:4200";
var allowedOrigins = new List<string> { frontendUrl };

// Always allow localhost for development
if (!allowedOrigins.Contains("http://localhost:4200"))
{
    allowedOrigins.Add("http://localhost:4200");
}

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins(allowedOrigins.ToArray())
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});

// Add Swagger/OpenAPI with JWT support
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { 
        Title = "Finance Tracker API", 
        Version = "v1",
        Description = "Personal Finance Tracker REST API with JWT Authentication"
    });
    
    // Add JWT Authentication to Swagger
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token in the text input below.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Finance Tracker API V1");
        c.RoutePrefix = "swagger";
    });
}

app.UseHttpsRedirection();

app.UseCors("AllowAngularApp");

app.UseResponseCompression();

// Authentication & Authorization middleware (ORDER MATTERS!)
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Health check endpoint
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }))
    .WithName("HealthCheck")
    .WithOpenApi();

app.Run();

public partial class Program { }
