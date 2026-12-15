using System.Text.Json;
using MassTransit;
using Microsoft.Extensions.AI;
using NutriAtapt.Contracts.Constants;
using NutriAtapt.Contracts.Enums.AiService;
using NutriAtapt.Contracts.Messaging.AiService;

namespace AIService.Features;

public class GetAiResponseByTextConsumer(
    [FromKeyedServices("text-fast")] IChatClient fastClient,
    [FromKeyedServices("text-smart")] IChatClient smartClient,
    ILogger<GetAiResponseByTextConsumer> logger)
    : IConsumer<GetAiResponseByTextRequest>
{
    public async Task Consume(ConsumeContext<GetAiResponseByTextRequest> context)
    {
        var msg = context.Message;
        var ct = context.CancellationToken;

        try
        {
            var client = msg.ModelTier == ModelTierEnum.Smart ? smartClient : fastClient;

            var aiMessages = new List<ChatMessage>
            {
                new(ChatRole.System, msg.SystemPrompt),
                new(ChatRole.User, msg.UserText)
            };

            ChatOptions? options = null;
            if (!string.IsNullOrWhiteSpace(msg.JsonSchema))
            {
                options = new ChatOptions
                {
                    ResponseFormat = ChatResponseFormat.ForJsonSchema(
                        schema: JsonSerializer.Deserialize<JsonElement>(msg.JsonSchema),
                        schemaName: AiConstants.AiSchemaName)
                };
            }

            var response = await client.GetResponseAsync(aiMessages, options, ct);

            await context.RespondAsync(new AiResponse(true, response.Text));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Ошибка при обращении к LLM в GetAiResponseByTextConsumer");
            await context.RespondAsync(new AiResponse(false, null, ex.Message));
        }
    }
}