using NutriAtapt.Contracts.Enums.AiService;

namespace NutriAtapt.Contracts.Messaging.AiService;

public record GetAiResponseByTextRequest(
    string SystemPrompt,
    string UserText,
    string? JsonSchema = null,
    ModelTierEnum ModelTier = ModelTierEnum.Fast);