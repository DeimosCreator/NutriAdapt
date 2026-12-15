using LabService.Features.Tasks.GetTaskStatus;
using LabService.Models.Dtos;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LabService.Controllers;

[ApiController]
[Authorize]
[Route("api/tasks")]
public class TaskController(ISender sender) : BaseController
{
    [HttpGet("{taskId:guid}", Name = "GetTaskStatus")]
    [ProducesResponseType(typeof(LabTaskState), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetTaskStatus(Guid taskId, CancellationToken ct)
    {
        var status = await sender.Send(new GetTaskStatusQuery(taskId, GetUserId()), ct);
        return status is null ? NotFound() : Ok(status);
    }
}