# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy solution and project files
COPY ["FinanceTracker/FinanceTracker.sln", "FinanceTracker/"]
COPY ["FinanceTracker/FinanceTracker.Api/FinanceTracker.Api.csproj", "FinanceTracker/FinanceTracker.Api/"]
COPY ["FinanceTracker/FinanceTracker.Application/FinanceTracker.Application.csproj", "FinanceTracker/FinanceTracker.Application/"]
COPY ["FinanceTracker/FinanceTracker.Domain/FinanceTracker.Domain.csproj", "FinanceTracker/FinanceTracker.Domain/"]
COPY ["FinanceTracker/FinanceTracker.Infrastructure/FinanceTracker.Infrastructure.csproj", "FinanceTracker/FinanceTracker.Infrastructure/"]

# Restore dependencies
RUN dotnet restore "FinanceTracker/FinanceTracker.Api/FinanceTracker.Api.csproj"

# Copy the rest of the code  
COPY FinanceTracker/ FinanceTracker/

# Build the application
WORKDIR "/src/FinanceTracker/FinanceTracker.Api"
RUN dotnet build "FinanceTracker.Api.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "FinanceTracker.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Create a non-root user
RUN groupadd -r appuser && useradd -r -g appuser appuser

# Copy published files
COPY --from=publish /app/publish .

# Change ownership to non-root user
RUN chown -R appuser:appuser /app

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 8080

# Set environment variables
ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

# Start the application
ENTRYPOINT ["dotnet", "FinanceTracker.Api.dll"]