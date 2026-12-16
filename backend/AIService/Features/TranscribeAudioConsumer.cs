using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using MassTransit;
using NutriAtapt.Contracts.Messaging.AiService;
using NutriAtapt.Storage.Abstractions;

namespace AIService.Features;

public class TranscribeAudioConsumer(
    IHttpClientFactory httpClientFactory,
    IFileStorage fileStorage,
    IConfiguration configuration,
    ILogger<TranscribeAudioConsumer> logger)
    : IConsumer<TranscribeAudioRequest>
{
    public async Task Consume(ConsumeContext<TranscribeAudioRequest> context)
    {
        var msg = context.Message;
        var ct = context.CancellationToken;

        try
        {
            var audioBytes = await fileStorage.DownloadBytesAsync(msg.BucketName, msg.FileKey, ct);
            var base64Audio = Convert.ToBase64String(audioBytes);
            var format = msg.FileExtension.TrimStart('.').ToLowerInvariant();

            var client = httpClientFactory.CreateClient();
            var endpoint = configuration["AI:Endpoint"]!.TrimEnd('/');
            var apiKey = configuration["AI:ApiKey"]!;
            var audioModel = configuration["AI:AudioModel"] ?? "openai/whisper-1";

            using var request = new HttpRequestMessage(HttpMethod.Post, $"{endpoint}/audio/transcriptions");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

            var payload = new
            {
                model = audioModel,
                input_audio = new
                {
                    data = base64Audio,
                    format
                }
            };

            request.Content = new StringContent(
                JsonSerializer.Serialize(payload),
                Encoding.UTF8,
                "application/json");

            using var response = await client.SendAsync(request, ct);
            var responseBody = await response.Content.ReadAsStringAsync(ct);

            if (!response.IsSuccessStatusCode)
            {
                logger.LogError("OpenRouter STT error {StatusCode}: {Body}", response.StatusCode, responseBody);
                await context.RespondAsync(new AiResponse(false, null, $"STT API error ({response.StatusCode}): {responseBody}"));
                return;
            }

            await context.RespondAsync(new AiResponse(true, responseBody));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Ошибка в TranscribeAudioConsumer");
            await context.RespondAsync(new AiResponse(false, null, ex.Message));
        }
    }
}