using LabService.Features.Labs.UploadLabReport;
using LabService.Features.Tasks.GetTaskStatus;
using LabService.Models;
using LabService.Models.Dtos;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LabService.Controllers;

[ApiController]
[Authorize]
public class LabsController(ISender sender) : BaseController
{
    [HttpPost("/api/labs/upload")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    [ProducesResponseType(typeof(LabTaskState), StatusCodes.Status202Accepted)]
    public async Task<IActionResult> Upload(IFormFile file, CancellationToken ct)
    {
        var result = await sender.Send(new UploadLabReportCommand(GetUserId(), file), ct);
        return AcceptedAtAction(nameof(GetTaskStatus), new { taskId = result.TaskId }, result);
    }

    [HttpGet("/api/tasks/{taskId:guid}")]
    [ProducesResponseType(typeof(LabTaskState), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetTaskStatus(Guid taskId, CancellationToken ct)
    {
        var status = await sender.Send(new GetTaskStatusQuery(taskId, GetUserId()), ct);
        return status is null ? NotFound() : Ok(status);
    }
}