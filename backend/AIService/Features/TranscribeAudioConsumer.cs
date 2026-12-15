using MassTransit;
using NutriAtapt.Contracts.Messaging.AiService;
using NutriAtapt.Storage.Abstractions;
using OpenAI.Audio;

namespace AIService.Features;

public class TranscribeAudioConsumer(
    AudioClient audioClient,
    IFileStorage fileStorage,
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
            using var stream = new MemoryStream(audioBytes);
            var fileName = $"audio.{msg.FileExtension.TrimStart('.')}";

            var result = await audioClient.TranscribeAudioAsync(stream, fileName, cancellationToken: ct);

            await context.RespondAsync(new AiResponse(true, result.Value.Text));
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Ошибка в TranscribeAudioConsumer");
            await context.RespondAsync(new AiResponse(false, null, ex.Message));
        }
    }
}