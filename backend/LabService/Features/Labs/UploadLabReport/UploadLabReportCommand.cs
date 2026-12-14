using System.Text.Json;
using MassTransit;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using NutriAtapt.Contracts.Messaging.LabService;
using NutriAtapt.Storage.Abstractions;
using LabService.Models.Dtos;
using LabService.Models.Enums;

namespace LabService.Features.Labs.UploadLabReport;

public record UploadLabReportCommand(string UserId, IFormFile File) : IRequest<LabTaskState>;

public class UploadLabReportCommandHandler(
    IFileStorage fileStorage,
    IDistributedCache cache,
    IPublishEndpoint publishEndpoint)
    : IRequestHandler<UploadLabReportCommand, LabTaskState>
{
    private static readonly HashSet<string> AllowedTypes =
    [
        "application/pdf", "image/jpeg", "image/png", "image/webp"
    ];

    public async Task<LabTaskState> Handle(UploadLabReportCommand request, CancellationToken ct)
    {
        if (request.File.Length == 0 || !AllowedTypes.Contains(request.File.ContentType.ToLowerInvariant()))
            throw new ArgumentException("Поддерживаются только непустые файлы PDF, JPG, PNG или WEBP.");

        var taskId = Guid.NewGuid();
        var ext = Path.GetExtension(request.File.FileName);
        var fileKey = $"{request.UserId}/{taskId}{ext}";
        const string bucket = "lab-reports";

        await using var stream = request.File.OpenReadStream();
        await fileStorage.UploadAsync(bucket, fileKey, stream, request.File.ContentType, ct);

        var initialState = new LabTaskState(taskId, request.UserId, LabTaskStatus.Pending);
        await cache.SetStringAsync(
            $"lab_task:{taskId}",
            JsonSerializer.Serialize(initialState),
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(24) },
            ct);

        await publishEndpoint.Publish(
            new ProcessLabReportEvent(taskId, request.UserId, bucket, fileKey, request.File.ContentType),
            ct);

        return initialState;
    }
}