namespace NutriAtapt.Contracts.Messaging.AiService;

public record AiResponse(
    bool IsSuccess,
    string? Content,
    string? ErrorMessage = null);