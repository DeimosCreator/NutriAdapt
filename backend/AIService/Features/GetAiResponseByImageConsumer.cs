using System.Text.Json;
using MassTransit;
using Microsoft.Extensions.AI;
using NutriAtapt.Contracts.Constants;
using NutriAtapt.Contracts.Messaging.AiService;
using NutriAtapt.Storage.Abstractions;

namespace AIService.Features;

public class GetAiResponseByImageConsumer(
    [FromKeyedServices("vision")] IChatClient visionClient,
    IFileStorage fileStorage,
    ILogger<GetAiResponseByImageConsumer> logger)
    : IConsumer<GetAiByImageRequest>
{
    public async Task Consume(ConsumeContext<GetAiByImageRequest> context)
    {
        var msg = context.Message;
        var ct = context.CancellationToken;

        try
        {
            var imageBytes = await fileStorage.DownloadBytesAsync(msg.BucketName, msg.FileKey, ct);

            var userMessage = new ChatMessage(ChatRole.User, [
                new TextContent(msg.UserPrompt ?? AiConstants.DefaultAiImageUserPrompt),
                new DataContent(imageBytes, msg.ContentType)
            ]);

            var messages = new List<ChatMessage>
            {
                new(ChatRole.System, msg.SystemPrompt),
                userMessage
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
        
            var response = await visionClient.GetResponseAsync(messages, options, ct);

            await context.RespondAsync(new AiResponse(true, response.Text));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Ошибка при обращении к LLM в GetAiResponseByImageConsumer");
            await context.RespondAsync(new AiResponse(false, null, ex.Message));
        }
    }
}
