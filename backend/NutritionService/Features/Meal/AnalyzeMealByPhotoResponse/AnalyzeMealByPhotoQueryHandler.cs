using System.Text.Json;
using MassTransit;
using MediatR;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Caching.Distributed;
using NutriAtapt.Contracts.Constants;
using NutriAtapt.Contracts.Messaging.AiService;
using NutriAtapt.Storage.Abstractions;
using NutritionService.Data;
using NutritionService.Models.Entities;
using NutritionService.Models.Entities.Dtos;
using NutritionService.Models.Enums;

namespace NutritionService.Features.Meal.AnalyzeMealByPhotoResponse;

public class AnalyzeMealByPhotoQueryHandler(AppDbContext db, IFileStorage fileStorage, IRequestClient<GetAiByImageRequest> aiImageClient, IDistributedCache cache) 
    : IRequestHandler<AnalyzeMealByPhotoQuery, MealResponse?>
{
    private static readonly string MealJsonSchema = 
        AIJsonUtilities.CreateJsonSchema(typeof(ParsedMealDto)).GetRawText();
    
    public async Task<MealResponse?> Handle(AnalyzeMealByPhotoQuery request, CancellationToken cancellationToken)
    {
        if (request.File.Length <= 0) return null;

        var ext = Path.GetExtension(request.File.FileName);
        var fileKey = $"{request.UserId}/{Guid.NewGuid()}{ext}";

        await using var stream = request.File.OpenReadStream();
        await fileStorage.UploadAsync(StorageConstants.MealImagesBucketName, fileKey, stream, request.File.ContentType,
            cancellationToken);
        
        var response = await aiImageClient.GetResponse<AiResponse>(new GetAiByImageRequest(
            SystemPrompt: AiConstants.AnalyzeMealByPhotoPrompt,
            UserPrompt: null,
            BucketName: StorageConstants.MealImagesBucketName,
            FileKey: fileKey,
            ContentType: request.File.ContentType,
            JsonSchema: MealJsonSchema), cancellationToken);
        
        if (!response.Message.IsSuccess || string.IsNullOrWhiteSpace(response.Message.Content))
            throw new InvalidOperationException(response.Message.ErrorMessage ?? "Ошибка распознавания ИИ");

        var parsed = JsonSerializer.Deserialize<ParsedMealDto>(
            response.Message.Content,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true })!;

        var meal = new Models.Entities.Meal
        {
            UserId = request.UserId,
            Source = MealSource.Photo,
            TotalCalories = parsed.Items.Sum(item => item.Calories),
            TotalProtein = parsed.Items.Sum(item => item.Protein),
            TotalFat = parsed.Items.Sum(item => item.Fat),
            TotalCarbs = parsed.Items.Sum(item => item.Carbs),
            MealItems = parsed.Items.Select(item => new MealItem
            {
                Name = item.Name,
                WeightGrams = item.WeightGrams,
                Calories = item.Calories,
                Protein = item.Protein,
                Fat = item.Fat,
                Carbs = item.Carbs
            }).ToList()
        };

        db.Meals.Add(meal);
        await db.SaveChangesAsync(cancellationToken);
        
        var todayKey = $"nutrition:{request.UserId}:{DateOnly.FromDateTime(DateTime.UtcNow):yyyy-MM-dd}";
        await cache.RemoveAsync(todayKey, cancellationToken);

        return new MealResponse(meal.Id, meal.ConsumedAt, meal.Source.ToString(), null, meal.TotalCalories,
            meal.TotalProtein, meal.TotalFat, meal.TotalCarbs,
            meal.MealItems.Select(item => new MealItemResponse(item.Id, item.Name, item.WeightGrams, item.Calories,
                item.Protein, item.Fat, item.Carbs)).ToList());
    }
}