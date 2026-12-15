using Microsoft.EntityFrameworkCore;
using NutritionService.Models.Entities;

namespace NutritionService.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Meal> Meals => Set<Meal>();
    public DbSet<MealItem> MealItems => Set<MealItem>();
    public DbSet<UserNutritionGoal> UserNutritionGoals => Set<UserNutritionGoal>();
}