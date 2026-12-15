using System.Text;
using System.Text.Json;
using MassTransit;
using Microsoft.Extensions.AI;
using NutriAtapt.Contracts.Constants;
using NutriAtapt.Contracts.Messaging.AiService;
using NutriAtapt.Storage.Abstractions;
using UglyToad.PdfPig;

namespace AIService.Features;

public class GetAiResponseByPdfConsumer(
    [FromKeyedServices("text-smart")] IChatClient smartClient,
    [FromKeyedServices("vision")] IChatClient visionClient,
    IFileStorage fileStorage,
    ILogger<GetAiResponseByPdfConsumer> logger)
    : IConsumer<GetAiByPdfRequest>
{
    public async Task Consume(ConsumeContext<GetAiByPdfRequest> context)
    {
        var msg = context.Message;
        var ct = context.CancellationToken;

        try
        {
            var pdfBytes = await fileStorage.DownloadBytesAsync(msg.BucketName, msg.FileKey, ct);
            var (extractedText, embeddedImages) = ExtractContentFromPdf(pdfBytes);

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

            ChatResponse response;

            if (!string.IsNullOrWhiteSpace(extractedText) && extractedText.Trim().Length > 30)
            {
                var messages = new List<ChatMessage>
                {
                    new(ChatRole.System, msg.SystemPrompt),
                    new(ChatRole.User, extractedText)
                };
                response = await smartClient.GetResponseAsync(messages, options, ct);
            }
            else if (embeddedImages.Count > 0)
            {
                var contents = new List<AIContent>
                {
                    new TextContent("Извлеки все показатели с отсканированных страниц бланка.")
                };
                contents.AddRange(embeddedImages.Take(5).Select(imgBytes => new DataContent(imgBytes, "image/png")));

                var messages = new List<ChatMessage>
                {
                    new(ChatRole.System, msg.SystemPrompt),
                    new(ChatRole.User, contents)
                };
                response = await visionClient.GetResponseAsync(messages, options, ct);
            }
            else
            {
                await context.RespondAsync(new AiResponse(false, null, "Не удалось извлечь текст или изображения из PDF."));
                return;
            }

            await context.RespondAsync(new AiResponse(true, response.Text));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Ошибка при обработке PDF в GetAiResponseByPdfConsumer");
            await context.RespondAsync(new AiResponse(false, null, ex.Message));
        }
    }

    private static (string Text, List<byte[]> Images) ExtractContentFromPdf(byte[] pdfBytes)
    {
        var sb = new StringBuilder();
        var images = new List<byte[]>();

        using var document = PdfDocument.Open(pdfBytes);
        foreach (var page in document.GetPages())
        {
            if (!string.IsNullOrWhiteSpace(page.Text))
                sb.AppendLine(page.Text);

            if (sb.Length >= 30) continue;
            foreach (var img in page.GetImages())
            {
                if (img.TryGetPng(out var pngBytes))
                    images.Add(pngBytes);
            }
        }

        return (sb.ToString(), images);
    }
}