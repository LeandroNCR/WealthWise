using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using FinanceTracker.Domain.Entities;

namespace FinanceTracker.Infrastructure.Data.Configurations;

public class GoalConfiguration : IEntityTypeConfiguration<Goal>
{
    public void Configure(EntityTypeBuilder<Goal> builder)
    {
        builder.ToTable("goals");

        builder.HasKey(g => g.Id);

        builder.Property(g => g.Id)
            .HasColumnName("id");

        builder.Property(g => g.UserId)
            .HasColumnName("user_id")
            .IsRequired();

        builder.Property(g => g.Name)
            .HasColumnName("name")
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(g => g.Description)
            .HasColumnName("description");

        builder.Property(g => g.TargetAmount)
            .HasColumnName("target_amount")
            .HasPrecision(15, 2)
            .IsRequired();

        builder.Property(g => g.CurrentAmount)
            .HasColumnName("current_amount")
            .HasPrecision(15, 2)
            .HasDefaultValue(0);

        builder.Property(g => g.Deadline)
            .HasColumnName("deadline");

        builder.Property(g => g.IsCompleted)
            .HasColumnName("is_completed")
            .HasDefaultValue(false);

        builder.Property(g => g.CompletedAt)
            .HasColumnName("completed_at");

        builder.Property(g => g.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();

        builder.Property(g => g.UpdatedAt)
            .HasColumnName("updated_at")
            .IsRequired();

        // Indexes
        builder.HasIndex(g => g.UserId)
            .HasDatabaseName("idx_goals_user_id");

        builder.HasIndex(g => g.IsCompleted)
            .HasDatabaseName("idx_goals_completed");

        builder.HasIndex(g => g.Deadline)
            .HasDatabaseName("idx_goals_deadline");

        // Relationships
        builder.HasOne(g => g.User)
            .WithMany(u => u.Goals)
            .HasForeignKey(g => g.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
