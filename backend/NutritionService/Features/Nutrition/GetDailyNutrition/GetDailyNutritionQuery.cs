using MediatR;

namespace NutritionService.Features.Nutrition.GetDailyNutrition;

public record GetDailyNutritionQuery(string UserId, DateOnly Date) : IRequest<DailyNutritionResponse>;