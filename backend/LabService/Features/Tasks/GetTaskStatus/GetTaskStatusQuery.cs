using System.Text.Json;
using LabService.Models.Dtos;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;

namespace LabService.Features.Tasks.GetTaskStatus;

public record GetTaskStatusQuery(Guid TaskId, string UserId) : IRequest<LabTaskState?>;

public class GetTaskStatusQueryHandler(IDistributedCache cache)
    : IRequestHandler<GetTaskStatusQuery, LabTaskState?>
{
    private static readonly JsonSerializerOptions JsonOptions = new() { PropertyNameCaseInsensitive = true };

    public async Task<LabTaskState?> Handle(GetTaskStatusQuery request, CancellationToken ct)
    {
        var json = await cache.GetStringAsync($"lab_task:{request.TaskId}", ct);
        if (string.IsNullOrWhiteSpace(json))
            return null;

        var state = JsonSerializer.Deserialize<LabTaskState>(json, JsonOptions);
        
        return state is not null && state.UserId == request.UserId ? state : null;
    }
}