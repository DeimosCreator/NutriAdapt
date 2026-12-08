namespace NutritionService.Models.Entities.Dtos;

public record MealResponse(
    int Id,
    DateTime ConsumedAt,
    string Source,
    string? RecognizedText,
    double TotalCalories,
    double TotalProtein,
    double TotalFat,
    double TotalCarbs,
    List<MealItemResponse> Items
);