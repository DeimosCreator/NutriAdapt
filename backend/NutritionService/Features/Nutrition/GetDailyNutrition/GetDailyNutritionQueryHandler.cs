using System.Text.Json;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using NutritionService.Data;
using NutritionService.Models.Entities.Dtos;

namespace NutritionService.Features.Nutrition.GetDailyNutrition;

public class GetDailyNutritionQueryHandler(
    AppDbContext db,
    IDistributedCache cache)
    : IRequestHandler<GetDailyNutritionQuery, DailyNutritionResponse>
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public async Task<DailyNutritionResponse> Handle(
        GetDailyNutritionQuery request,
        CancellationToken cancellationToken)
    {
        var cacheKey = $"nutrition:{request.UserId}:{request.Date:yyyy-MM-dd}";

        var cachedJson = await cache.GetStringAsync(cacheKey, cancellationToken);
        if (!string.IsNullOrWhiteSpace(cachedJson))
        {
            var cached = JsonSerializer.Deserialize<DailyNutritionResponse>(
                cachedJson,
                JsonOptions);

            if (cached is not null)
                return cached;
        }

        var startUtc = request.Date.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
        var endUtc = startUtc.AddDays(1);

        var meals = await db.Meals
            .AsNoTracking()
            .Include(m => m.MealItems)
            .Where(m => m.UserId == request.UserId
                     && m.ConsumedAt >= startUtc
                     && m.ConsumedAt < endUtc)
            .OrderByDescending(m => m.ConsumedAt)
            .ToListAsync(cancellationToken);

        var mealResponses = meals.Select(meal => new MealResponse(
            meal.Id,
            meal.ConsumedAt,
            meal.Source.ToString(),
            null,
            meal.TotalCalories,
            meal.TotalProtein,
            meal.TotalFat,
            meal.TotalCarbs,
            meal.MealItems.Select(item => new MealItemResponse(
                item.Id,
                item.Name,
                item.WeightGrams,
                item.Calories,
                item.Protein,
                item.Fat,
                item.Carbs)).ToList()
        )).ToList();

        var result = new DailyNutritionResponse(
            Date: request.Date,
            TotalCalories: meals.Sum(m => m.TotalCalories),
            TotalProtein: meals.Sum(m => m.TotalProtein),
            TotalFat: meals.Sum(m => m.TotalFat),
            TotalCarbs: meals.Sum(m => m.TotalCarbs),
            Meals: mealResponses);

        var cacheOptions = new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1)
        };

        await cache.SetStringAsync(
            cacheKey,
            JsonSerializer.Serialize(result, JsonOptions),
            cacheOptions,
            cancellationToken);

        return result;
    }
}