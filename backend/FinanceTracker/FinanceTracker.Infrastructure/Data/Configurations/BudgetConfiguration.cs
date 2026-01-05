using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using FinanceTracker.Domain.Entities;

namespace FinanceTracker.Infrastructure.Data.Configurations;

public class BudgetConfiguration : IEntityTypeConfiguration<Budget>
{
    public void Configure(EntityTypeBuilder<Budget> builder)
    {
        builder.ToTable("budgets");

        builder.HasKey(b => b.Id);

        builder.Property(b => b.Id)
            .HasColumnName("id");

        builder.Property(b => b.UserId)
            .HasColumnName("user_id")
            .IsRequired();

        builder.Property(b => b.CategoryId)
            .HasColumnName("category_id")
            .IsRequired();

        builder.Property(b => b.Amount)
            .HasColumnName("amount")
            .HasPrecision(15, 2)
            .IsRequired();

        builder.Property(b => b.PeriodStart)
            .HasColumnName("period_start")
            .IsRequired();

        builder.Property(b => b.PeriodEnd)
            .HasColumnName("period_end")
            .IsRequired();

        builder.Property(b => b.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();

        builder.Property(b => b.UpdatedAt)
            .HasColumnName("updated_at")
            .IsRequired();

        // Indexes
        builder.HasIndex(b => b.UserId)
            .HasDatabaseName("idx_budgets_user_id");

        builder.HasIndex(b => b.CategoryId)
            .HasDatabaseName("idx_budgets_category_id");

        builder.HasIndex(b => new { b.PeriodStart, b.PeriodEnd })
            .HasDatabaseName("idx_budgets_period");

        builder.HasIndex(b => new { b.UserId, b.CategoryId, b.PeriodStart, b.PeriodEnd })
            .IsUnique()
            .HasDatabaseName("unique_budget_period");

        // Relationships
        builder.HasOne(b => b.User)
            .WithMany(u => u.Budgets)
            .HasForeignKey(b => b.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(b => b.Category)
            .WithMany(c => c.Budgets)
            .HasForeignKey(b => b.CategoryId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
