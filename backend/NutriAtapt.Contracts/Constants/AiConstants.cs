namespace NutriAtapt.Contracts.Constants;

public static class AiConstants
{
    public const string AiSchemaName = "AiResponseSchema";
    public const string DefaultAiImageUserPrompt = "Проанализируй изображение согласно инструкции";

    public const string AnalyzeMealByPhotoPrompt = "Определи блюда на фото, их вес в граммах и КБЖУ";
    public const string AnalyzeMealByAudioPrompt = "Определи блюда из аудио, их вес в граммах и КБЖУ";
}