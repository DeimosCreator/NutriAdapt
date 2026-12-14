using MediatR;
using NutritionService.Models.Entities.Dtos;

namespace NutritionService.Features.Meal.AnalyzeMealByPhotoResponse;

public record AnalyzeMealByPhotoQuery(string UserId, IFormFile File) : IRequest<MealResponse?>;