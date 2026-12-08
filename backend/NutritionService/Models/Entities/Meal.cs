using NutritionService.Models.Enums;

namespace NutritionService.Models.Entities;

public class Meal
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public DateTime ConsumedAt { get; set; } = DateTime.UtcNow;
    public MealSource Source  { get; set; }
    public double TotalCalories { get; set; }
    public double TotalProtein { get; set; }
    public double TotalFat { get; set; }
    public double TotalCarbs { get; set; }

    public List<MealItem> MealItems { get; set; } = [];
}