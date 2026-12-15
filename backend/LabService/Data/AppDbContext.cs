using LabService.Models;
using Microsoft.EntityFrameworkCore;

namespace LabService.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<LabReport> LabReports => Set<LabReport>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<LabReport>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.UserId, e.UploadedAt });
            entity.OwnsMany(e => e.Biomarkers, b => b.ToJson());
        });
    }
}