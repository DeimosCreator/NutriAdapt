using MediatR;
using NutritionService.Models.Entities.Dtos;

namespace NutritionService.Features.Meal.AnalyzeMealByAudioResponse;

public record AnalyzeMealByAudioQuery(string UserId, IFormFile File) : IRequest<MealResponse?>;