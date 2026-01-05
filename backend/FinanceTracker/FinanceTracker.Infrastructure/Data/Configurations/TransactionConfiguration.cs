using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using FinanceTracker.Domain.Entities;
using FinanceTracker.Domain.Enums;

namespace FinanceTracker.Infrastructure.Data.Configurations;

public class TransactionConfiguration : IEntityTypeConfiguration<Transaction>
{
    public void Configure(EntityTypeBuilder<Transaction> builder)
    {
        builder.ToTable("transactions");

        builder.HasKey(t => t.Id);

        builder.Property(t => t.Id)
            .HasColumnName("id");

        builder.Property(t => t.UserId)
            .HasColumnName("user_id")
            .IsRequired();

        builder.Property(t => t.AccountId)
            .HasColumnName("account_id")
            .IsRequired();

        builder.Property(t => t.CategoryId)
            .HasColumnName("category_id");

        builder.Property(t => t.RecipientAccountId)
            .HasColumnName("recipient_account_id");

        builder.Property(t => t.Amount)
            .HasColumnName("amount")
            .HasPrecision(15, 2)
            .IsRequired();

        builder.Property(t => t.Type)
            .HasColumnName("type")
            .HasConversion(
                v => v.ToString().ToLower(),
                v => Enum.Parse<TransactionType>(v, true))
            .HasMaxLength(20)
            .IsRequired();

        builder.Property(t => t.Description)
            .HasColumnName("description");

        builder.Property(t => t.TransactionDate)
            .HasColumnName("transaction_date")
            .IsRequired();

        builder.Property(t => t.Notes)
            .HasColumnName("notes");

        builder.Property(t => t.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();

        builder.Property(t => t.UpdatedAt)
            .HasColumnName("updated_at")
            .IsRequired();

        // Indexes
        builder.HasIndex(t => t.UserId)
            .HasDatabaseName("idx_transactions_user_id");

        builder.HasIndex(t => t.AccountId)
            .HasDatabaseName("idx_transactions_account_id");

        builder.HasIndex(t => t.CategoryId)
            .HasDatabaseName("idx_transactions_category_id");

        builder.HasIndex(t => t.TransactionDate)
            .IsDescending()
            .HasDatabaseName("idx_transactions_date");

        builder.HasIndex(t => t.Type)
            .HasDatabaseName("idx_transactions_type");

        builder.HasIndex(t => t.CreatedAt)
            .IsDescending()
            .HasDatabaseName("idx_transactions_created_at");

        // Relationships
        builder.HasOne(t => t.User)
            .WithMany(u => u.Transactions)
            .HasForeignKey(t => t.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(t => t.Account)
            .WithMany(a => a.Transactions)
            .HasForeignKey(t => t.AccountId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(t => t.Category)
            .WithMany(c => c.Transactions)
            .HasForeignKey(t => t.CategoryId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(t => t.RecipientAccount)
            .WithMany(a => a.RecipientTransactions)
            .HasForeignKey(t => t.RecipientAccountId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
