using System.Text.Json;
using LabService.Data;
using LabService.Features.Labs.ProcessLabReport;
using LabService.Models;
using LabService.Models.Dtos;
using LabService.Models.Enums;
using MassTransit;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Caching.Distributed;
using NutriAtapt.Contracts.Constants;
using NutriAtapt.Contracts.Messaging.AiService;
using NutriAtapt.Contracts.Messaging.LabService;

namespace LabService.Features.Labs.Consumers;

public class ProcessLabReportConsumer(
    AppDbContext db,
    IDistributedCache cache,
    IRequestClient<GetAiByPdfRequest> aiPdfClient,
    IRequestClient<GetAiByImageRequest> aiImageClient,
    IPublishEndpoint publishEndpoint,
    ILogger<ProcessLabReportConsumer> logger)
    : IConsumer<ProcessLabReportEvent>
{
    private static readonly string LabJsonSchema =
        AIJsonUtilities.CreateJsonSchema(typeof(ParsedLabReportDto)).GetRawText();

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public async Task Consume(ConsumeContext<ProcessLabReportEvent> context)
    {
        var msg = context.Message;
        var ct = context.CancellationToken;
        var cacheKey = $"lab_task:{msg.TaskId}";

        try
        {
            await SaveTaskStateAsync(cacheKey, new LabTaskState(msg.TaskId, msg.UserId, LabTaskStatus.Processing), ct);

            Response<AiResponse> aiResponse = msg.ContentType == "application/pdf"
                ? await aiPdfClient.GetResponse<AiResponse>(
                    new GetAiByPdfRequest(AiConstants.ParseLabReportPrompt, msg.BucketName, msg.FileKey, LabJsonSchema), ct)
                : await aiImageClient.GetResponse<AiResponse>(
                    new GetAiByImageRequest(AiConstants.ParseLabReportPrompt, null, msg.BucketName, msg.FileKey, msg.ContentType, LabJsonSchema), ct);

            if (!aiResponse.Message.IsSuccess || string.IsNullOrWhiteSpace(aiResponse.Message.Content))
                throw new InvalidOperationException(aiResponse.Message.ErrorMessage ?? "Ошибка распознавания бланка ИИ.");

            var parsed = JsonSerializer.Deserialize<ParsedLabReportDto>(aiResponse.Message.Content, JsonOptions)!;

            // 2. Детерминированная матрица правил (строго C#, не LLM)
            var (targetsEvent, recommendations) = BiomarkerRulesEngine.Evaluate(msg.UserId, parsed.Biomarkers);

            // 3. Сохраняем все показатели в Postgres (jsonb)
            var report = new LabReport
            {
                UserId = msg.UserId,
                FileKey = msg.FileKey,
                Biomarkers = parsed.Biomarkers,
                Recommendations = recommendations
            };
            db.LabReports.Add(report);
            await db.SaveChangesAsync(ct);

            await publishEndpoint.Publish(targetsEvent, ct);
            await SaveTaskStateAsync(cacheKey, new LabTaskState(msg.TaskId, msg.UserId, LabTaskStatus.Completed, report.Id), ct);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Ошибка обработки анализа {TaskId}", msg.TaskId);
            await SaveTaskStateAsync(cacheKey, new LabTaskState(msg.TaskId, msg.UserId, LabTaskStatus.Failed, null, ex.Message), ct);
        }
    }

    private Task SaveTaskStateAsync(string key, LabTaskState state, CancellationToken ct) =>
        cache.SetStringAsync(
            key,
            JsonSerializer.Serialize(state, JsonOptions),
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(24) },
            ct);
}