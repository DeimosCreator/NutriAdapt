namespace NutriAtapt.Contracts.Messaging.AiService;

public record GetAiByPdfRequest(
    string SystemPrompt,
    string BucketName,
    string FileKey,
    string? JsonSchema = null);