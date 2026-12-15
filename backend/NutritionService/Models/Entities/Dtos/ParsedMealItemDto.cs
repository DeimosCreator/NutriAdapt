using System.ComponentModel;

namespace NutritionService.Models.Entities.Dtos;

public record ParsedMealItemDto(
    [property: Description("Название блюда на русском языке")] string Name,
    [property: Description("Примерный вес порции в граммах")] double WeightGrams,
    [property: Description("Калорийность всей порции в ккал")] double Calories,
    [property: Description("Белки в граммах")] double Protein,
    [property: Description("Жиры в граммах")] double Fat,
    [property: Description("Углеводы в граммах")] double Carbs
);