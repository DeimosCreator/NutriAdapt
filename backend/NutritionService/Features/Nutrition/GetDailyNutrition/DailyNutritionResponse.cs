using NutritionService.Models.Entities.Dtos;

namespace NutritionService.Features.Nutrition.GetDailyNutrition;

public record DailyNutritionResponse(
    DateOnly Date,
    double TotalCalories,
    double TotalProtein,
    double TotalFat,
    double TotalCarbs,
    List<MealResponse> Meals);