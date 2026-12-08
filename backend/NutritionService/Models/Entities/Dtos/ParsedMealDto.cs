using System.ComponentModel;

namespace NutritionService.Models.Entities.Dtos;

public record ParsedMealDto(
    [property: Description("Список распознанных блюд или продуктов")] List<ParsedMealItemDto> Items
);