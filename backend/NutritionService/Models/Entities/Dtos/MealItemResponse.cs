namespace NutritionService.Models.Entities.Dtos;

public record MealItemResponse(
    int Id,
    string Name,
    double WeightGrams,
    double Calories,
    double Protein,
    double Fat,
    double Carbs
);