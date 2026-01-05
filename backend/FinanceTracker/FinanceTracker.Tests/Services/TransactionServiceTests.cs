using System;
using System.Threading.Tasks;
using FinanceTracker.Application.DTOs.Transactions;
using FinanceTracker.Application.Interfaces;
using FinanceTracker.Domain.Entities;
using FinanceTracker.Domain.Enums;
using FinanceTracker.Infrastructure.Data;
using FinanceTracker.Application.Services;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;
using Microsoft.Extensions.Logging;

namespace FinanceTracker.Tests.Services
{
    public class TransactionServiceTests
    {
        private readonly FinanceTrackerDbContext _context;
        private readonly Mock<ILogger<TransactionService>> _loggerMock;
        private readonly TransactionService _service;

        public TransactionServiceTests()
        {
            var options = new DbContextOptionsBuilder<FinanceTrackerDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new FinanceTrackerDbContext(options);
            _loggerMock = new Mock<ILogger<TransactionService>>();
            
            _service = new TransactionService(_context, _loggerMock.Object);
        }

        [Fact]
        public async Task CreateTransactionAsync_ShouldAddTransactionAndUpdateBalance_WhenTypeIsIncome()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var accountId = Guid.NewGuid();
            var account = new Account
            {
                Id = accountId,
                UserId = userId,
                Name = "Test Bank",
                Currency = "USD",
                Balance = 1000m,
                IsActive = true
            };
            _context.Accounts.Add(account);
            await _context.SaveChangesAsync();

            var dto = new CreateTransactionDto
            {
                AccountId = accountId,
                Amount = 500m,
                Type = "Income",
                TransactionDate = DateTime.UtcNow,
                Description = "Salary"
            };

            // Act
            var result = await _service.CreateTransactionAsync(dto, userId);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(500m, result.Amount);
            Assert.Equal("Income", result.Type);

            var updatedAccount = await _context.Accounts.FindAsync(accountId);
            Assert.Equal(1500m, updatedAccount.Balance);
        }

        [Fact]
        public async Task CreateTransactionAsync_ShouldDeductBalance_WhenTypeIsExpense()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var accountId = Guid.NewGuid();
            var account = new Account
            {
                Id = accountId,
                UserId = userId,
                Name = "Test Bank",
                Currency = "USD",
                Balance = 1000m,
                IsActive = true
            };
            _context.Accounts.Add(account);
            await _context.SaveChangesAsync();

            var dto = new CreateTransactionDto
            {
                AccountId = accountId,
                Amount = 200m,
                Type = "Expense",
                TransactionDate = DateTime.UtcNow,
                Description = "Groceries"
            };

            // Act
            var result = await _service.CreateTransactionAsync(dto, userId);

            // Assert
            Assert.NotNull(result);
            
            var updatedAccount = await _context.Accounts.FindAsync(accountId);
            Assert.Equal(800m, updatedAccount.Balance);
        }
        [Fact]
        public async Task GetTransactionsAsync_ShouldReturnPagedResults_WhenPaginationIsApplied()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var accountId = Guid.NewGuid();
            var account = new Account
            {
                Id = accountId,
                UserId = userId,
                Name = "Test Bank",
                Currency = "USD",
                Balance = 1000m,
                IsActive = true
            };
            _context.Accounts.Add(account);

            // Add 15 transactions
            for (int i = 0; i < 15; i++)
            {
                _context.Transactions.Add(new Transaction
                {
                    Id = Guid.NewGuid(),
                    AccountId = accountId,
                    UserId = userId,
                    Amount = 10 + i,
                    Type = TransactionType.Expense,
                    TransactionDate = DateTime.UtcNow.AddMinutes(-i),
                    Description = $"Transaction {i}",
                    CreatedAt = DateTime.UtcNow
                });
            }
            await _context.SaveChangesAsync();

            var filter = new TransactionFilterDto
            {
                PageNumber = 1,
                PageSize = 10
            };

            // Act
            var result = await _service.GetTransactionsAsync(userId, filter);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(15, result.TotalCount);
            Assert.Equal(10, result.Items.Count);
            Assert.Equal(2, result.TotalPages);
            Assert.True(result.HasNext);
            Assert.False(result.HasPrevious);
        }

        [Fact]
        public async Task GetTransactionsAsync_ShouldFilterByDate_WhenDateRangeProvided()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var accountId = Guid.NewGuid();
            var account = new Account { Id = accountId, UserId = userId, Name = "Test", IsActive = true };
            _context.Accounts.Add(account);

            var today = DateTime.UtcNow;
            
            // Transaction yesterday
            _context.Transactions.Add(new Transaction
            {
                Id = Guid.NewGuid(), AccountId = accountId, UserId = userId, Amount = 50, Type = TransactionType.Expense,
                TransactionDate = today.AddDays(-1), Description = "Yesterday", CreatedAt = today
            });

            // Transaction today
            _context.Transactions.Add(new Transaction
            {
                Id = Guid.NewGuid(), AccountId = accountId, UserId = userId, Amount = 50, Type = TransactionType.Expense,
                TransactionDate = today, Description = "Today", CreatedAt = today
            });

             // Transaction tomorrow
            _context.Transactions.Add(new Transaction
            {
                Id = Guid.NewGuid(), AccountId = accountId, UserId = userId, Amount = 50, Type = TransactionType.Expense,
                TransactionDate = today.AddDays(1), Description = "Tomorrow", CreatedAt = today
            });

            await _context.SaveChangesAsync();

            var filter = new TransactionFilterDto
            {
                StartDate = today.AddHours(-1), // From just before now
                EndDate = today.AddHours(1),   // To just after now
                PageNumber = 1,
                PageSize = 10
            };

            // Act
            var result = await _service.GetTransactionsAsync(userId, filter);

            // Assert
            Assert.Single(result.Items);
            Assert.Equal("Today", result.Items[0].Description);
        }
    }
}
