using LabService.Features.Labs.GetLabReportById;
using LabService.Features.Labs.UploadLabReport;
using LabService.Models.Dtos;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LabService.Controllers;

[ApiController]
[Authorize]
[Route("api/labs")]
public class LabController(ISender sender) : BaseController
{
    [HttpGet("{reportId:int}")]
    [ProducesResponseType(typeof(LabReportResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetReportById(int reportId, CancellationToken ct)
    {
        var report = await sender.Send(new GetLabReportByIdQuery(reportId, GetUserId()), ct);
        return report is null ? NotFound() : Ok(report);
    }
    
    [HttpPost("upload")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    [ProducesResponseType(typeof(LabTaskState), StatusCodes.Status202Accepted)]
    public async Task<IActionResult> Upload(IFormFile file, CancellationToken ct)
    {
        var result = await sender.Send(new UploadLabReportCommand(GetUserId(), file), ct);
        return AcceptedAtRoute("GetTaskStatus", new { taskId = result.TaskId }, result);
    }
}