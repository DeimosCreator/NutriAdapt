namespace NutriAtapt.Contracts.Messaging.AiService;

public record GetAiByImageRequest(
    string SystemPrompt,
    string? UserPrompt,
    string BucketName,
    string FileKey,
    string ContentType,
    string? JsonSchema = null);