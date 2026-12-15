namespace NutritionService.Models.Entities;

public class UserNutritionGoal
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public float DailyCalories { get; set; }
    public float ProteinGrams { get; set; }
    public float FatGrams { get; set; }
    public float CarbsGrams { get; set; }
}