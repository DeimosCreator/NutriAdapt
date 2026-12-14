namespace NutritionService.Models.Entities;

public class MealItem
{
    public int Id { get; set; }
    public int MealId { get; set; }
    public string Name { get; set; } = string.Empty;
    public double WeightGrams { get; set; }
    public double Calories { get; set; }
    public double Protein { get; set; }
    public double Fat { get; set; }
    public double Carbs { get; set; }
}